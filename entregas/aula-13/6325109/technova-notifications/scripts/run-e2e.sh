#!/bin/bash
# Roda o E2E. Modo padrão: sobe os dois serviços com docker compose.
# Modo local (sem Docker): MODE=node bash scripts/run-e2e.sh
cd "$(dirname "$0")/.." || exit 1
COMPOSE=../docker-compose.integracao.yml

cleanup() {
  if [ "$MODE" = "node" ]; then
    kill "$API_PID" "$NOTIF_PID" 2>/dev/null
  else
    docker compose -f "$COMPOSE" down
  fi
}

echo "=== Iniciando serviços ==="
if [ "$MODE" = "node" ]; then
  (cd ../technova-api && NODE_ENV=production PORT=3000 NOTIFICATIONS_URL=http://localhost:3001 node server.js) &
  API_PID=$!
  (NODE_ENV=production PORT=3001 node src/server.js) &
  NOTIF_PID=$!
else
  docker compose -f "$COMPOSE" up -d --build
fi
sleep 10

echo "=== Verificando health checks ==="
curl -f http://localhost:3000/health || { cleanup; exit 1; }
echo
curl -f http://localhost:3001/health || { cleanup; exit 1; }
echo

echo "=== Rodando testes E2E ==="
API_URL=http://localhost:3000 \
NOTIFICATIONS_URL=http://localhost:3001 \
npm run test:e2e
EXIT_CODE=$?

echo "=== Parando serviços ==="
cleanup
exit $EXIT_CODE
