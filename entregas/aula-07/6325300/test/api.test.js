// Testes da API (Tarefa 11) — node:test + fetch nativo, sem dependências extras.
const { test, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../src/app');
const store = require('../src/store');

let server;
let base;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

beforeEach(() => store.limpar());

async function req(method, path, body) {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}

async function criarSala(nome = 'Sala Azul') {
  return (await req('POST', '/salas', { nome, capacidade: 8 })).body;
}

const reserva = (salaId, funcionario, inicio, fim) => ({ salaId, funcionario, inicio, fim });

// ---------------------------------------------------------------- Salas

test('POST /salas cria sala (201)', async () => {
  const r = await req('POST', '/salas', { nome: 'Sala Azul', capacidade: 8 });
  assert.equal(r.status, 201);
  assert.deepEqual(r.body, { id: 1, nome: 'Sala Azul', capacidade: 8 });
});

test('POST /salas sem nome retorna 400', async () => {
  const r = await req('POST', '/salas', { nome: '   ' });
  assert.equal(r.status, 400);
  assert.match(r.body.erro, /nome/);
});

test('POST /salas com nome duplicado retorna 409', async () => {
  await criarSala('Sala Azul');
  const r = await req('POST', '/salas', { nome: 'sala azul' });
  assert.equal(r.status, 409);
});

test('GET /salas lista as salas', async () => {
  await criarSala('Sala Azul');
  await criarSala('Sala Verde');
  const r = await req('GET', '/salas');
  assert.equal(r.status, 200);
  assert.equal(r.body.length, 2);
});

// ------------------------------------------------------------- Reservas

test('POST /reservas cria reserva (201)', async () => {
  const sala = await criarSala();
  const r = await req('POST', '/reservas',
    reserva(sala.id, 'Ana', '2026-12-15T14:00:00Z', '2026-12-15T15:00:00Z'));
  assert.equal(r.status, 201);
  assert.equal(r.body.funcionario, 'Ana');
});

test('POST /reservas com fim antes do inicio retorna 400', async () => {
  const sala = await criarSala();
  const r = await req('POST', '/reservas',
    reserva(sala.id, 'Ana', '2026-12-15T15:00:00Z', '2026-12-15T14:00:00Z'));
  assert.equal(r.status, 400);
});

test('POST /reservas em sala inexistente retorna 404', async () => {
  const r = await req('POST', '/reservas',
    reserva(99, 'Ana', '2026-12-15T14:00:00Z', '2026-12-15T15:00:00Z'));
  assert.equal(r.status, 404);
});

test('conflito: mesmo horário na mesma sala retorna 409', async () => {
  const sala = await criarSala();
  await req('POST', '/reservas', reserva(sala.id, 'Ana', '2026-12-15T14:00:00Z', '2026-12-15T15:00:00Z'));
  const r = await req('POST', '/reservas', reserva(sala.id, 'Bruno', '2026-12-15T14:00:00Z', '2026-12-15T15:00:00Z'));
  assert.equal(r.status, 409);
  assert.match(r.body.erro, /Conflito/);
  assert.equal(r.body.reservaConflitante.funcionario, 'Ana');
});

test('conflito: sobreposição parcial retorna 409', async () => {
  const sala = await criarSala();
  await req('POST', '/reservas', reserva(sala.id, 'Ana', '2026-12-15T14:00:00Z', '2026-12-15T15:00:00Z'));
  const r = await req('POST', '/reservas', reserva(sala.id, 'Bruno', '2026-12-15T14:30:00Z', '2026-12-15T15:30:00Z'));
  assert.equal(r.status, 409);
});

test('conflito: reserva dentro de outra retorna 409', async () => {
  const sala = await criarSala();
  await req('POST', '/reservas', reserva(sala.id, 'Ana', '2026-12-15T13:00:00Z', '2026-12-15T17:00:00Z'));
  const r = await req('POST', '/reservas', reserva(sala.id, 'Bruno', '2026-12-15T14:00:00Z', '2026-12-15T15:00:00Z'));
  assert.equal(r.status, 409);
});

test('sem conflito: reservas encostadas (fim == inicio) são permitidas', async () => {
  const sala = await criarSala();
  await req('POST', '/reservas', reserva(sala.id, 'Ana', '2026-12-15T14:00:00Z', '2026-12-15T15:00:00Z'));
  const r = await req('POST', '/reservas', reserva(sala.id, 'Bruno', '2026-12-15T15:00:00Z', '2026-12-15T16:00:00Z'));
  assert.equal(r.status, 201);
});

test('sem conflito: mesmo horário em salas diferentes', async () => {
  const azul = await criarSala('Sala Azul');
  const verde = await criarSala('Sala Verde');
  await req('POST', '/reservas', reserva(azul.id, 'Ana', '2026-12-15T14:00:00Z', '2026-12-15T15:00:00Z'));
  const r = await req('POST', '/reservas', reserva(verde.id, 'Bruno', '2026-12-15T14:00:00Z', '2026-12-15T15:00:00Z'));
  assert.equal(r.status, 201);
});

test('DELETE /reservas/:id cancela e libera o horário', async () => {
  const sala = await criarSala();
  const criada = await req('POST', '/reservas', reserva(sala.id, 'Ana', '2026-12-15T14:00:00Z', '2026-12-15T15:00:00Z'));
  const del = await req('DELETE', `/reservas/${criada.body.id}`);
  assert.equal(del.status, 204);
  const nova = await req('POST', '/reservas', reserva(sala.id, 'Bruno', '2026-12-15T14:00:00Z', '2026-12-15T15:00:00Z'));
  assert.equal(nova.status, 201);
});

test('DELETE /reservas/:id inexistente retorna 404', async () => {
  const r = await req('DELETE', '/reservas/42');
  assert.equal(r.status, 404);
});

test('GET /reservas?funcionario= filtra (sem diferenciar maiúsculas) e ordena por início', async () => {
  const sala = await criarSala();
  await req('POST', '/reservas', reserva(sala.id, 'Ana', '2026-12-16T09:00:00Z', '2026-12-16T10:00:00Z'));
  await req('POST', '/reservas', reserva(sala.id, 'Bruno', '2026-12-15T09:00:00Z', '2026-12-15T10:00:00Z'));
  await req('POST', '/reservas', reserva(sala.id, 'Ana', '2026-12-15T11:00:00Z', '2026-12-15T12:00:00Z'));
  const r = await req('GET', '/reservas?funcionario=ana');
  assert.equal(r.status, 200);
  assert.equal(r.body.length, 2);
  assert.equal(r.body[0].inicio, '2026-12-15T11:00:00.000Z');
  assert.equal(r.body[1].inicio, '2026-12-16T09:00:00.000Z');
});

// --------------------------------------------------- Regra pura (Tarefa 7)

test('temConflito: casos da regra de sobreposição', () => {
  const base = { salaId: 1, inicio: '2026-12-15T14:00:00Z', fim: '2026-12-15T15:00:00Z' };
  assert.equal(store.temConflito({ ...base }, base), true);
  assert.equal(store.temConflito({ salaId: 1, inicio: '2026-12-15T14:59:00Z', fim: '2026-12-15T16:00:00Z' }, base), true);
  assert.equal(store.temConflito({ salaId: 1, inicio: '2026-12-15T15:00:00Z', fim: '2026-12-15T16:00:00Z' }, base), false);
  assert.equal(store.temConflito({ salaId: 1, inicio: '2026-12-15T13:00:00Z', fim: '2026-12-15T14:00:00Z' }, base), false);
  assert.equal(store.temConflito({ salaId: 2, inicio: '2026-12-15T14:00:00Z', fim: '2026-12-15T15:00:00Z' }, base), false);
});
