const express = require('express');
const { store } = require('../store');
const {
  textoPreenchido, inteiroPositivo, normalizarNome, parseDataHora,
} = require('../validacao');
const { sobrepoe } = require('../conflito');

const router = express.Router();

router.post('/', (req, res) => {
  const { nome, capacidade } = req.body || {};

  if (!textoPreenchido(nome)) {
    return res.status(400).json({ erro: 'O campo "nome" é obrigatório' });
  }
  if (capacidade !== undefined && !inteiroPositivo(capacidade)) {
    return res.status(400).json({ erro: 'O campo "capacidade" deve ser um inteiro maior que zero' });
  }
  const repetida = store.salas.find((s) => normalizarNome(s.nome) === normalizarNome(nome));
  if (repetida) {
    return res.status(409).json({ erro: `Já existe uma sala chamada "${repetida.nome}"` });
  }

  const sala = { id: store.proximoIdSala++, nome: nome.trim(), capacidade: capacidade ?? null };
  store.salas.push(sala);
  return res.status(201).json(sala);
});

// GET /salas lista todas; GET /salas?inicio=&fim= lista só as livres no intervalo.
router.get('/', (req, res) => {
  const { inicio, fim } = req.query;
  if (inicio === undefined && fim === undefined) {
    return res.json(store.salas);
  }
  const dataInicio = parseDataHora(inicio);
  const dataFim = parseDataHora(fim);
  if (!dataInicio || !dataFim || dataInicio >= dataFim) {
    return res.status(400).json({
      erro: 'Para ver salas disponíveis envie inicio e fim válidos, com inicio < fim',
    });
  }
  const intervalo = { inicio: dataInicio.toISOString(), fim: dataFim.toISOString() };
  const livres = store.salas.filter(
    (sala) => !store.reservas.some((r) => r.salaId === sala.id && sobrepoe(r, intervalo)),
  );
  return res.json(livres);
});

module.exports = router;
