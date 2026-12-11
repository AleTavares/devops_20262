const app = require('./app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`API de Reserva de Salas rodando em http://localhost:${PORT}`);
});
