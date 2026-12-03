const request = require('supertest');
const app = require('../src/server');
const notificationService = require('../src/services/notificationService');

describe('API de Notificações', () => {
  beforeEach(() => {
    notificationService.clear();
  });

  describe('GET /health', () => {
    it('deve retornar status healthy', async () => {
      const res = await request(app).get('/health');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('healthy');
      expect(res.body.service).toBe('technova-notifications');
    });
  });

  describe('POST /notifications/send', () => {
    it('deve criar notificação com dados válidos', async () => {
      const payload = {
        orderId: 'order-001',
        customerEmail: 'teste@email.com',
        type: 'order_created',
        message: 'Seu pedido foi criado'
      };

      const res = await request(app)
        .post('/notifications/send')
        .send(payload);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.notification.orderId).toBe('order-001');
      expect(res.body.notification.status).toBe('sent');
    });

    it('deve retornar 400 sem campos obrigatórios', async () => {
      const res = await request(app)
        .post('/notifications/send')
        .send({ orderId: 'order-001' });

      expect(res.status).toBe(400);
      expect(res.body.error).toContain('Campos obrigatórios');
    });
  });

  describe('GET /notifications', () => {
    it('deve listar notificações enviadas', async () => {
      await request(app)
        .post('/notifications/send')
        .send({
          orderId: 'order-002',
          customerEmail: 'teste@email.com',
          type: 'order_created',
          message: 'Pedido criado'
        });

      const res = await request(app).get('/notifications');

      expect(res.status).toBe(200);
      expect(res.body.total).toBe(1);
      expect(res.body.notifications[0].orderId).toBe('order-002');
    });
  });

  describe('GET /notifications/:orderId', () => {
    it('deve retornar apenas as notificações do pedido informado', async () => {
      const base = { customerEmail: 'a@b.com', type: 'order_created', message: 'm' };
      await request(app).post('/notifications/send').send({ ...base, orderId: 'order-A' });
      await request(app).post('/notifications/send').send({ ...base, orderId: 'order-B' });

      const res = await request(app).get('/notifications/order-A');

      expect(res.status).toBe(200);
      expect(res.body.orderId).toBe('order-A');
      expect(res.body.total).toBe(1);
    });
  });
});
