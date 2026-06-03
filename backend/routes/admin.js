const express = require('express');
const router = express.Router();
const db = require('../database');

// Status válidos para atualização
const VALID_STATUSES = ['pending', 'paid', 'preparing', 'delivered'];

/**
 * GET /api/admin/orders
 * Retorna todos os pedidos ordenados do mais recente para o mais antigo
 */
router.get('/orders', async (req, res) => {
  try {
    const orders = await db.getOrders();
    res.json(orders);
  } catch (error) {
    console.error('Erro ao buscar pedidos:', error);
    res.status(500).json({ error: 'Erro ao buscar pedidos' });
  }
});

/**
 * PUT /api/admin/orders/:id/status
 * Atualiza o status de um pedido (preparando, entregue, etc.)
 */
router.put('/orders/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        error: `Status inválido. Use um dos: ${VALID_STATUSES.join(', ')}`,
      });
    }

    // Verifica se o pedido existe
    const existing = await db.getOrder(id);
    if (!existing) {
      return res.status(404).json({ error: 'Pedido não encontrado' });
    }

    await db.updateOrderStatus(id, status);
    const order = await db.getOrder(id);

    // Notifica via Socket.IO
    const io = req.app.get('io');
    if (io) {
      io.emit('order-update', order);
    }

    console.log(`📋 Pedido #${id} atualizado para: ${status}`);
    res.json(order);
  } catch (error) {
    console.error('Erro ao atualizar pedido:', error);
    res.status(500).json({ error: 'Erro ao atualizar pedido' });
  }
});

module.exports = router;
