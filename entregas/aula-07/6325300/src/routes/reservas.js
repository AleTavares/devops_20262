// Rotas de reservas (Tarefas 6, 8, 9 e 10).
const express = require('express');
const store = require('../store');

const router = express.Router();

function dataValida(valor) {
  return typeof valor === 'string' && !Number.isNaN(Date.parse(valor));
}

// RF3 + RF4: criar reserva bloqueando conflito de horário
router.post('/', (req, res) => {
  const { salaId, funcionario, inicio, fim } = req.body || {};

  if (!Number.isInteger(salaId)) {
    return res.status(400).json({ erro: "O campo 'salaId' é obrigatório e deve ser um número inteiro" });
  }
  if (typeof funcionario !== 'string' || funcionario.trim() === '') {
    return res.status(400).json({ erro: "O campo 'funcionario' é obrigatório" });
  }
  if (!dataValida(inicio)) {
    return res.status(400).json({ erro: "O campo 'inicio' é obrigatório e deve ser uma data ISO 8601 (ex.: 2026-12-15T14:00:00Z)" });
  }
  if (!dataValida(fim)) {
    return res.status(400).json({ erro: "O campo 'fim' é obrigatório e deve ser uma data ISO 8601 (ex.: 2026-12-15T15:00:00Z)" });
  }
  if (Date.parse(fim) <= Date.parse(inicio)) {
    return res.status(400).json({ erro: "O 'fim' da reserva deve ser depois do 'inicio'" });
  }
  if (!store.buscarSala(salaId)) {
    return res.status(404).json({ erro: `Sala ${salaId} não encontrada` });
  }

  const conflito = store.encontrarConflito({ salaId, inicio, fim });
  if (conflito) {
    return res.status(409).json({
      erro: `Conflito de horário: a sala ${salaId} já está reservada entre ${conflito.inicio} e ${conflito.fim}`,
      reservaConflitante: conflito,
    });
  }

  const reserva = store.criarReserva({ salaId, funcionario, inicio, fim });
  return res.status(201).json(reserva);
});

// RF6: listar reservas (opcionalmente filtrando por funcionário)
router.get('/', (req, res) => {
  res.json(store.listarReservas(req.query.funcionario));
});

// RF5: cancelar reserva
router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!store.cancelarReserva(id)) {
    return res.status(404).json({ erro: `Reserva ${req.params.id} não encontrada` });
  }
  return res.status(204).send();
});

module.exports = router;
