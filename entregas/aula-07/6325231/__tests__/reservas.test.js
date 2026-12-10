const request = require('supertest');
const app = require('../src/app');
const { reset } = require('../src/store');

const h = (hora) => `2026-12-15T${hora}:00-03:00`;

function reservar(salaId, inicio, fim, funcionario = 'Ana') {
  return request(app).post('/reservas').send({ salaId, funcionario, inicio: h(inicio), fim: h(fim) });
}

beforeEach(async () => {
  reset();
  await request(app).post('/salas').send({ nome: 'Sala Atlas' });
  await request(app).post('/salas').send({ nome: 'Sala Boreal' });
});

describe('Criar reserva', () => {
  test('cria reserva válida (201) normalizando para UTC', async () => {
    const res = await reservar(1, '10:00', '11:00');
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ id: 1, salaId: 1, inicio: '2026-12-15T13:00:00.000Z' });
  });

  test.each([
    ['campo faltando', { salaId: 1, funcionario: 'Ana', inicio: h('10:00') }],
    ['funcionário vazio', { salaId: 1, funcionario: ' ', inicio: h('10:00'), fim: h('11:00') }],
    ['data sem hora', { salaId: 1, funcionario: 'Ana', inicio: '2026-12-15', fim: '2026-12-16' }],
    ['data sem fuso', { salaId: 1, funcionario: 'Ana', inicio: '2026-12-15T10:00:00', fim: '2026-12-15T11:00:00' }],
    ['30 de fevereiro', { salaId: 1, funcionario: 'Ana', inicio: '2026-02-30T10:00:00Z', fim: '2026-02-30T11:00:00Z' }],
    ['inicio igual a fim', { salaId: 1, funcionario: 'Ana', inicio: h('10:00'), fim: h('10:00') }],
    ['inicio depois do fim', { salaId: 1, funcionario: 'Ana', inicio: h('11:00'), fim: h('10:00') }],
  ])('recusa %s com 400', async (_caso, corpo) => {
    const res = await request(app).post('/reservas').send(corpo);
    expect(res.status).toBe(400);
  });

  test('sala inexistente gera 404', async () => {
    const res = await reservar(99, '10:00', '11:00');
    expect(res.status).toBe(404);
  });
});

describe('Conflito de horário', () => {
  beforeEach(async () => {
    await reservar(1, '10:00', '12:00');
  });

  test.each([
    ['igual', '10:00', '12:00'],
    ['parcial', '11:00', '13:00'],
    ['contida', '10:30', '11:00'],
    ['envolve', '09:00', '13:00'],
  ])('bloqueia sobreposição %s com 409', async (_caso, inicio, fim) => {
    const res = await reservar(1, inicio, fim, 'Bruno');
    expect(res.status).toBe(409);
    expect(res.body.conflitoCom).toMatchObject({ id: 1, salaId: 1 });
  });

  test('bloqueia o mesmo instante escrito em outro fuso', async () => {
    const res = await request(app).post('/reservas')
      .send({ salaId: 1, funcionario: 'Bruno', inicio: '2026-12-15T13:30:00Z', fim: '2026-12-15T14:00:00Z' });
    expect(res.status).toBe(409);
  });

  test.each([
    ['encosta depois', 1, '12:00', '13:00'],
    ['encosta antes', 1, '09:00', '10:00'],
    ['outra sala', 2, '10:00', '12:00'],
  ])('permite reserva que %s (201)', async (_caso, sala, inicio, fim) => {
    const res = await reservar(sala, inicio, fim, 'Bruno');
    expect(res.status).toBe(201);
  });
});

describe('Cancelar reserva', () => {
  test('cancela (204), recusa repetição (404) e libera o horário', async () => {
    await reservar(1, '10:00', '11:00');
    expect((await request(app).delete('/reservas/1')).status).toBe(204);
    expect((await request(app).delete('/reservas/1')).status).toBe(404);
    expect((await reservar(1, '10:00', '11:00', 'Bruno')).status).toBe(201);
  });
});

describe('Reservas de um funcionário', () => {
  test('lista ordenado por início, sem diferenciar maiúsculas', async () => {
    await reservar(1, '15:00', '16:00', 'Ana');
    await reservar(1, '10:00', '11:00', 'Bruno');
    await reservar(2, '09:00', '10:00', ' ana ');
    const res = await request(app).get('/reservas').query({ funcionario: 'ANA' });
    expect(res.status).toBe(200);
    expect(res.body.map((r) => r.inicio)).toEqual([
      '2026-12-15T12:00:00.000Z',
      '2026-12-15T18:00:00.000Z',
    ]);
  });

  test('sem parâmetro funcionario gera 400', async () => {
    expect((await request(app).get('/reservas')).status).toBe(400);
  });
});

describe('Salas disponíveis', () => {
  test('filtra salas ocupadas no intervalo', async () => {
    await reservar(1, '10:00', '11:00');
    const ocupado = await request(app).get('/salas').query({ inicio: h('10:30'), fim: h('11:30') });
    expect(ocupado.body.map((s) => s.nome)).toEqual(['Sala Boreal']);
    const livre = await request(app).get('/salas').query({ inicio: h('11:00'), fim: h('12:00') });
    expect(livre.body).toHaveLength(2);
  });

  test('só um dos parâmetros gera 400', async () => {
    const res = await request(app).get('/salas').query({ inicio: h('10:00') });
    expect(res.status).toBe(400);
  });
});
