#!/bin/bash
# Coleta lint/testes da technova-api e executa o E2E local (modo node).
BASE="$(cd "$(dirname "$0")/../.." && pwd)"
EV="$BASE/technova-notifications/evidencias"
mkdir -p "$EV"

cd "$BASE/technova-api" || exit 1
npm install --no-audit --no-fund > /dev/null 2>&1
{
  echo "# technova-api: npm run lint"
  npm run lint 2>&1
  echo "exit=$?"
  echo
  echo "# technova-api: npm test"
  npm test 2>&1
  echo "exit=${PIPESTATUS[0]}"
} > "$EV/api-lint-test.txt"

cd "$BASE/technova-notifications" || exit 1
npm install --no-audit --no-fund > /dev/null 2>&1
MODE=node bash scripts/run-e2e.sh > "$EV/e2e.txt" 2>&1
echo "e2e_exit=$?" | tee -a "$EV/e2e.txt"
