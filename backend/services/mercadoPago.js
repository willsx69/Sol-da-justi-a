const axios = require('axios');

const ACCESS_TOKEN = process.env.MERCADO_PAGO_ACCESS_TOKEN;
const API_URL = 'https://api.mercadopago.com';

// Se o token não foi configurado, entra em modo demo
const isDemo = !ACCESS_TOKEN || ACCESS_TOKEN === 'SEU_TOKEN_AQUI';

/**
 * Cria uma preferência de pagamento no Mercado Pago (Checkout Pro)
 * Se estiver em modo demo, retorna um link simulado
 */
async function createPreference({ id, size, flavor, price, customerEmail, customerName }) {
  const sizeLabel = size === 'medium' ? 'Média' : 'Grande';

  if (isDemo) {
    // Modo DEMO — simula o retorno sem chamar a API do Mercado Pago
    const baseUrl = process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 3001}`;
    console.log('🧪 Modo DEMO ativo — simulando pagamento');
    return {
      id: `demo-pref-${id}`,
      initPoint: `${baseUrl}/api/payment/demo-approve/${id}`,
      sandboxInitPoint: `${baseUrl}/api/payment/demo-approve/${id}`,
    };
  }

  const preferenceData = {
    items: [
      {
        id: `order-${id}`,
        title: `Pizza Sol da Justiça - ${sizeLabel} - ${flavor}`,
        description: `Pizza Sol da Justiça tamanho ${sizeLabel} sabor ${flavor}`,
        quantity: 1,
        currency_id: 'BRL',
        unit_price: price,
      },
    ],
    payer: {
      name: customerName,
      email: customerEmail,
    },
    back_urls: {
      success: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/?status=success`,
      failure: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/?status=failure`,
      pending: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/?status=pending`,
    },
    auto_return: 'approved',
    external_reference: String(id),
    notification_url: `${process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 3001}`}/api/payment/webhook`,
  };

  const response = await axios.post(`${API_URL}/checkout/preferences`, preferenceData, {
    headers: {
      'Authorization': `Bearer ${ACCESS_TOKEN}`,
      'Content-Type': 'application/json',
    },
  });

  return {
    id: response.data.id,
    initPoint: response.data.init_point,
    sandboxInitPoint: response.data.sandbox_init_point,
  };
}

/**
 * Consulta os detalhes de um pagamento pelo ID
 */
async function getPayment(paymentId) {
  if (isDemo) {
    // Modo DEMO — retorna um pagamento aprovado fictício
    return {
      id: paymentId,
      status: 'approved',
      external_reference: paymentId.replace('demo-payment-', ''),
    };
  }

  const response = await axios.get(`${API_URL}/v1/payments/${paymentId}`, {
    headers: {
      'Authorization': `Bearer ${ACCESS_TOKEN}`,
    },
  });
  return response.data;
}

module.exports = { createPreference, getPayment, isDemo };
