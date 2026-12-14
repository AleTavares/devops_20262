const express = require('express');
const { store } = require('../store');
const { textoPreenchido, parseDataHora, normalizarNome } = require('../validacao');
const { encontrarConflito } = require('../conflito');

const router = express.Router();

router.post('/', (req, res) => {
  const { salaId, funcionario, inicio, fim } = req.body || {};

  if (salaId === undefined || funcionario === undefined || inicio === undefined || fim === undefined) {
    return res.status(400).json({ erro: 'Campos obrigatórios: salaId, funcionario, inicio, fim' });
  }
  if (!Number.isInteger(salaId)) {
    return res.status(400).json({ erro: 'O campo "salaId" deve ser um número inteiro' });
  }
  if (!textoPreenchido(funcionario)) {
    return res.status(400).json({ erro: 'O campo "funcionario" não pode ser vazio' });
  }
  const dataInicio = parseDataHora(inicio);
  const dataFim = parseDataHora(fim);
  if (!dataInicio || !dataFim) {
    return res.status(400).json({
      erro: 'inicio e fim devem ter data, hora e fuso (ex.: 2026-12-15T10:00:00-03:00)',
    });
  }
  if (dataInicio >= dataFim) {
    return res.status(400).json({ erro: 'inicio deve ser anterior a fim' });
  }
  if (!store.salas.some((s) => s.id === salaId)) {
    return res.status(404).json({ erro: `Sala ${salaId} não encontrada` });
  }

  const candidata = {
    salaId,
    funcionario: funcionario.trim(),
    inicio: dataInicio.toISOString(),
    fim: dataFim.toISOString(),
  };
  const conflito = encontrarConflito(store.reservas, candidata);
  if (conflito) {
    return res.status(409).json({
      erro: `A sala ${salaId} já está reservada de ${conflito.inicio} a ${conflito.fim}`,
      conflitoCom: conflito,
    });
  }

  const reserva = { id: store.proximoIdReserva++, ...candidata };
  store.reservas.push(reserva);
  return res.status(201).json(reserva);
});

router.get('/', (req, res) => {
  const { funcionario } = req.query;
  if (!textoPreenchido(funcionario)) {
    return res.status(400).json({ erro: 'Informe o funcionário: GET /reservas?funcionario=NOME' });
  }
  const alvo = normalizarNome(funcionario);
  const doFuncionario = store.reservas
    .filter((r) => normalizarNome(r.funcionario) === alvo)
    .sort((a, b) => new Date(a.inicio) - new Date(b.inicio));
  return res.json(doFuncionario);
});

router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  const indice = store.reservas.findIndex((r) => r.id === id);
  if (indice === -1) {
    return res.status(404).json({ erro: `Reserva ${req.params.id} não encontrada` });
  }
  store.reservas.splice(indice, 1);
  return res.status(204).end();
});

module.exports = router;
