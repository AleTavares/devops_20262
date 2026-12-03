#!/bin/bash
# Coleta as saídas reais de lint, testes e health check em evidencias/
cd "$(dirname "$0")/.." || exit 1
mkdir -p evidencias

{ echo "# npm run lint"; npm run lint 2>&1; echo "exit=$?"; } > evidencias/lint.txt
{ echo "# npm test"; npm test 2>&1; echo "exit=$?"; } > evidencias/test.txt

{
  echo "# npm start + curl"
  PORT=3001 node src/server.js &
  PID=$!
  sleep 2
  echo "\$ curl http://localhost:3001/health"
  curl -s http://localhost:3001/health; echo
  echo "\$ curl -X POST http://localhost:3001/notifications/send"
  curl -s -X POST http://localhost:3001/notifications/send \
    -H "Content-Type: application/json" \
    -d '{"orderId":"order-001","customerEmail":"teste@email.com","type":"order_created","message":"Pedido criado"}'; echo
  echo "\$ curl http://localhost:3001/notifications"
  curl -s http://localhost:3001/notifications; echo
  kill $PID
} > evidencias/npm-start-health.txt 2>&1

cat evidencias/npm-start-health.txt
