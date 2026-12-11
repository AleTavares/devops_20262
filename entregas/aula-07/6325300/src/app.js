// Monta o app Express (Tarefa 1). Separado do server.js para poder ser testado.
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

// JSON malformado no corpo da requisição
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'JSON inválido no corpo da requisição' });
  }
  return next(err);
});

app.use((req, res) => {
  res.status(404).json({ erro: `Rota ${req.method} ${req.path} não encontrada` });
});

module.exports = app;
