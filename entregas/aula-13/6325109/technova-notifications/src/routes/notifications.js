const express = require('express');
const router = express.Router();
const notificationService = require('../services/notificationService');

// POST /notifications/send — Recebe e registra notificação
router.post('/send', (req, res) => {
  const { orderId, customerEmail, type, message } = req.body;

  // Validação
  if (!orderId || !customerEmail || !type || !message) {
    return res.status(400).json({
      error: 'Campos obrigatórios: orderId, customerEmail, type, message'
    });
  }

  const notification = notificationService.create({
    orderId, customerEmail, type, message
  });

  console.log(`[NOTIFICATION] Enviada: ${type} para ${customerEmail} (pedido: ${orderId})`);

  res.status(201).json({
    success: true,
    notification
  });
});

// GET /notifications — Lista todas as notificações
router.get('/', (req, res) => {
  const notifications = notificationService.getAll();
  res.json({
    total: notifications.length,
    notifications
  });
});

// GET /notifications/:orderId — Notificações de um pedido específico
router.get('/:orderId', (req, res) => {
  const notifications = notificationService.getByOrderId(req.params.orderId);
  res.json({
    orderId: req.params.orderId,
    total: notifications.length,
    notifications
  });
});

module.exports = router;
