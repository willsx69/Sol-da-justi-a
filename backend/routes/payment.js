const express = require('express');
const router = express.Router();
const db = require('../database');
const mercadoPago = require('../services/mercadoPago');
const emailService = require('../services/email');

// Tabela de preços
const PRICES = {
  medium: 37,
  large: 50,
};

// Tamanhos válidos
const VALID_SIZES = ['medium', 'large'];

// Sabores válidos
const VALID_FLAVORS = ['Mussarela', 'Calabresa'];

/**
 * POST /api/payment/create
 * Cria um pedido e uma preferência de pagamento no Mercado Pago
 * Retorna o link do checkout para redirecionar o cliente
 */
router.post('/create', async (req, res) => {
  try {
    const { size, flavor, customerName, customerEmail } = req.body;

    // Valida campos obrigatórios
    if (!size || !flavor || !customerName || !customerEmail) {
      return res.status(400).json({
        error: 'Todos os campos são obrigatórios: size, flavor, customerName, customerEmail',
      });
    }

    // Valida tamanho
    if (!VALID_SIZES.includes(size)) {
      return res.status(400).json({ error: 'Tamanho inválido. Use: medium ou large' });
    }

    // Valida sabor
    if (!VALID_FLAVORS.includes(flavor)) {
      return res.status(400).json({
        error: 'Sabor inválido. Use: Mussarela ou Calabresa',
      });
    }

    // Calcula o valor automaticamente
    const price = PRICES[size];

    // Cria o pedido no banco com status "pending"
    const order = await db.createOrder({
      size,
      flavor,
      price,
      customerName,
      customerEmail,
      status: 'pending',
    });

    console.log(`📝 Pedido #${order.id} criado - ${size} ${flavor} - R$ ${price}`);

    // Cria preferência no Mercado Pago
    const preference = await mercadoPago.createPreference({
      id: order.id,
      size,
      flavor,
      price,
      customerEmail,
      customerName,
    });

    // Salva o ID da preferência no pedido
    await db.updateOrderPreference(order.id, preference.id);

    console.log(`💳 Preferência MP criada: ${preference.id}`);

    // Retorna o link do checkout (init_point)
    res.json({
      initPoint: preference.initPoint,
      orderId: order.id,
    });
  } catch (error) {
    console.error('❌ Erro ao criar pagamento:', error.response?.data || error.message);
    res.status(500).json({ error: 'Erro ao processar pagamento. Tente novamente.' });
  }
});

/**
 * POST /api/payment/webhook
 * Recebe notificações do Mercado Pago (IPN)
 * Quando o pagamento é aprovado, atualiza o pedido e envia email
 */
router.post('/webhook', async (req, res) => {
  try {
    // Mercado Pago pode enviar o ID por query ou body
    const topic = req.query.topic;
    const queryId = req.query.id;
    const dataId = req.body?.data?.id;

    const paymentId = queryId || dataId;

    console.log('🔔 Webhook recebido - topic:', topic, 'paymentId:', paymentId);

    // Só processa notificações de pagamento
    if (topic === 'payment' || (!topic && paymentId)) {
      if (!paymentId) {
        return res.status(400).send('Missing payment ID');
      }

      // Consulta os detalhes do pagamento na API do Mercado Pago
      const payment = await mercadoPago.getPayment(paymentId);
      console.log(`   Status do pagamento ${paymentId}: ${payment.status}`);

      // Se o pagamento foi aprovado
      if (payment.status === 'approved') {
        const orderId = payment.external_reference;

        if (orderId) {
          // Atualiza o pedido para "paid"
          await db.updateOrderPayment(orderId, paymentId, 'paid');

          // Busca o pedido completo
          const order = await db.getOrder(orderId);

          if (order) {
            console.log(`✅ Pedido #${orderId} pago e confirmado!`);

            // Envia email de confirmação para o cliente
            await emailService.sendOrderConfirmation(order);

            // Notifica o dono via Socket.IO
            const io = req.app.get('io');
            if (io) {
              io.emit('new-order', order);
              console.log(`🔔 Dono notificado via Socket.IO`);
            }
          }
        }
      }
    }

    // Sempre retorna 200 para o Mercado Pago confirmar recebimento
    res.status(200).send('OK');
  } catch (error) {
    console.error('❌ Erro no webhook:', error.response?.data || error.message);
    res.status(200).send('OK'); // Sempre 200 para não reenviar
  }
});

/**
 * GET /api/payment/demo-approve/:orderId
 * Rota de demonstração — simula a aprovação do pagamento
 * (usada quando não há token do Mercado Pago configurado)
 */
router.get('/demo-approve/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;

    console.log(`🧪 Demo: aprovando pedido #${orderId}...`);

    // Atualiza o pedido para "paid"
    await db.updateOrderPayment(orderId, `demo-payment-${orderId}`, 'paid');

    // Busca o pedido completo
    const order = await db.getOrder(orderId);

    if (order) {
      console.log(`✅ Pedido #${orderId} pago e confirmado (demo)!`);

      // Envia email de confirmação (ou loga no console)
      await emailService.sendOrderConfirmation(order);

      // Notifica o dono via Socket.IO
      const io = req.app.get('io');
      if (io) {
        io.emit('new-order', order);
      }
    }

    // Redireciona para o frontend com status de sucesso
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    res.redirect(`${frontendUrl}/?status=success`);
  } catch (error) {
    console.error('❌ Erro no demo-approve:', error.message);
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    res.redirect(`${frontendUrl}/?status=failure`);
  }
});

module.exports = router;
