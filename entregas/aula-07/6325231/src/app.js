const express = require('express');
const salasRouter = require('./routes/salas');
const reservasRouter = require('./routes/reservas');

const app = express();
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/salas', salasRouter);
app.use('/reservas', reservasRouter);

// Rota inexistente: responde JSON em vez do HTML padrão do Express.
app.use((req, res) => {
  res.status(404).json({ erro: `Rota ${req.method} ${req.path} não encontrada` });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'Corpo da requisição não é um JSON válido' });
  }
  console.error(err);
  return res.status(500).json({ erro: 'Erro interno' });
});

module.exports = app;
