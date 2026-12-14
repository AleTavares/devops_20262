const notifications = [];

const notificationService = {
  create({ orderId, customerEmail, type, message }) {
    const notification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`,
      orderId,
      customerEmail,
      type,
      message,
      status: 'sent',
      createdAt: new Date().toISOString()
    };
    notifications.push(notification);
    return notification;
  },

  getAll() {
    return [...notifications];
  },

  getByOrderId(orderId) {
    return notifications.filter(n => n.orderId === orderId);
  },

  // Para testes — limpa o estado
  clear() {
    notifications.length = 0;
  }
};

module.exports = notificationService;
