jest.mock('axios');
const axios = require('axios');
const request = require('supertest');
const app = require('../server');

describe('Integração com technova-notifications', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('POST /orders cria o pedido e marca notificationSent=true', async () => {
    axios.post.mockResolvedValue({ status: 201 });

    const res = await request(app)
      .post('/orders')
      .send({ product: 'Monitor', quantity: 2, customerEmail: 'a@b.com' });

    expect(res.statusCode).toBe(201);
    expect(res.body.notificationSent).toBe(true);
    expect(axios.post).toHaveBeenCalledTimes(1);
    expect(axios.post.mock.calls[0][0]).toMatch(/\/notifications\/send$/);
    expect(axios.post.mock.calls[0][1].customerEmail).toBe('a@b.com');
  });

  it('POST /api/orders continua criando o pedido se notifications estiver fora', async () => {
    axios.post.mockRejectedValue(new Error('connect ECONNREFUSED'));

    const res = await request(app)
      .post('/api/orders')
      .send({ product: 'Teste Resilience', quantity: 1 });

    expect(res.statusCode).toBe(201);
    expect(res.body.notificationSent).toBe(false);
    expect(res.body.product).toBe('Teste Resilience');
  });

  it('POST /orders sem campos obrigatórios retorna 400 e não notifica', async () => {
    const res = await request(app).post('/orders').send({ product: 'x' });

    expect(res.statusCode).toBe(400);
    expect(axios.post).not.toHaveBeenCalled();
  });
});
