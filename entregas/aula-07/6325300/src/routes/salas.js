// Rotas de salas (Tarefas 3, 4 e 5).
const express = require('express');
const store = require('../store');

const router = express.Router();

// RF1: cadastrar sala
router.post('/', (req, res) => {
  const { nome, capacidade } = req.body || {};

  if (typeof nome !== 'string' || nome.trim() === '') {
    return res.status(400).json({ erro: "O campo 'nome' é obrigatório" });
  }
  if (capacidade !== undefined && (!Number.isInteger(capacidade) || capacidade <= 0)) {
    return res.status(400).json({ erro: "O campo 'capacidade' deve ser um número inteiro positivo" });
  }
  if (store.buscarSalaPorNome(nome)) {
    return res.status(409).json({ erro: `Já existe uma sala com o nome '${nome.trim()}'` });
  }

  const sala = store.criarSala({ nome, capacidade });
  return res.status(201).json(sala);
});

// RF2: listar salas
router.get('/', (req, res) => {
  res.json(store.listarSalas());
});

module.exports = router;
