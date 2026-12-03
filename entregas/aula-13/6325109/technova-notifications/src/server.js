const express = require('express');
const cors = require('cors');
const notificationRoutes = require('./routes/notifications');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'technova-notifications',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Rotas de notificações
app.use('/notifications', notificationRoutes);

// Só inicia o servidor se não estiver em modo de teste
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`[technova-notifications] Rodando na porta ${PORT}`);
  });
}

module.exports = app;
