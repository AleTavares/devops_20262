const axios = require('axios');

const API_URL = process.env.API_URL || 'http://localhost:3000';
const NOTIFICATIONS_URL = process.env.NOTIFICATIONS_URL || 'http://localhost:3001';

describe('E2E: Fluxo Pedido → Notificação', () => {
  it('deve disparar notificação ao criar pedido', async () => {
    // 1. Criar pedido no technova-api
    const orderResponse = await axios.post(`${API_URL}/orders`, {
      product: 'Monitor 4K',
      quantity: 2,
      customerEmail: 'e2e-test@technova.com'
    });

    expect(orderResponse.status).toBe(201);
    expect(orderResponse.data.notificationSent).toBe(true);

    const orderId = String(orderResponse.data.id);

    // 2. Verificar notificação no technova-notifications
    const notifResponse = await axios.get(
      `${NOTIFICATIONS_URL}/notifications/${orderId}`
    );

    expect(notifResponse.status).toBe(200);
    expect(notifResponse.data.total).toBeGreaterThan(0);
    expect(notifResponse.data.notifications[0].orderId).toBe(orderId);
    expect(notifResponse.data.notifications[0].type).toBe('order_created');
    expect(notifResponse.data.notifications[0].customerEmail).toBe('e2e-test@technova.com');
  });

  it('deve registrar múltiplas notificações para pedidos diferentes', async () => {
    const orders = [];
    for (let i = 0; i < 3; i++) {
      const res = await axios.post(`${API_URL}/orders`, {
        product: `Produto E2E ${i}`,
        quantity: i + 1,
        customerEmail: `e2e-${i}@technova.com`
      });
      orders.push(res.data);
    }

    const allNotifs = await axios.get(`${NOTIFICATIONS_URL}/notifications`);
    expect(allNotifs.data.total).toBeGreaterThanOrEqual(3);

    for (const order of orders) {
      const notif = await axios.get(
        `${NOTIFICATIONS_URL}/notifications/${order.id}`
      );
      expect(notif.data.total).toBe(1);
    }
  });

  it('health checks de ambos os serviços devem responder', async () => {
    const apiHealth = await axios.get(`${API_URL}/health`);
    const notifHealth = await axios.get(`${NOTIFICATIONS_URL}/health`);

    expect(apiHealth.status).toBe(200);
    expect(notifHealth.status).toBe(200);
    expect(notifHealth.data.service).toBe('technova-notifications');
  });
});
