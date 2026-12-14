const request = require('supertest');
const app = require('../src/app');
const { reset } = require('../src/store');

beforeEach(reset);

describe('Salas', () => {
  test('cadastra sala com nome (201) e lista (200)', async () => {
    const criada = await request(app).post('/salas').send({ nome: 'Sala Atlas', capacidade: 8 });
    expect(criada.status).toBe(201);
    expect(criada.body).toEqual({ id: 1, nome: 'Sala Atlas', capacidade: 8 });

    const lista = await request(app).get('/salas');
    expect(lista.status).toBe(200);
    expect(lista.body).toHaveLength(1);
  });

  test.each([
    [{}],
    [{ nome: '   ' }],
    [{ nome: 42 }],
    [{ nome: 'Sala X', capacidade: 0 }],
    [{ nome: 'Sala X', capacidade: '10' }],
  ])('recusa sala inválida %j com 400', async (corpo) => {
    const res = await request(app).post('/salas').send(corpo);
    expect(res.status).toBe(400);
    expect(res.body.erro).toBeDefined();
  });

  test('recusa nome repetido ignorando caixa e espaços (409)', async () => {
    await request(app).post('/salas').send({ nome: 'Sala Atlas' });
    const res = await request(app).post('/salas').send({ nome: '  sala ATLAS ' });
    expect(res.status).toBe(409);
  });

  test('JSON malformado gera 400', async () => {
    const res = await request(app)
      .post('/salas')
      .set('Content-Type', 'application/json')
      .send('{nome:');
    expect(res.status).toBe(400);
  });

  test('health check responde 200', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
  });
});
