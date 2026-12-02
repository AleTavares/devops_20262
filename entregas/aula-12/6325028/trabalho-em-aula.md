# Trabalho em Aula — Aula 12: Rollback Strategies e AIOps

**Aluno:** Denise Maider Batista de Macedo
**RA:** 6325028
**Data da aula:** A confirmar

## Parte 1 — Análise de Cenário de Incidente

1. Severidade: P1, pois a criação de pedidos está praticamente interrompida e há rejeição de novos pedidos.
2. Causa raiz provável: indisponibilidade ou lentidão do payment-gateway, causando timeouts, abertura do circuit breaker e saturação da fila. A causa externa ainda precisa ser confirmada.
3. Evidências: logs de timeout de 5000 ms; circuit breaker OPEN e queue overflow; latência de 1200 ms acima da banda de 100–250 ms, 5xx subindo para 30 e pedidos caindo de 42 para 2. CPU chega a 88%, enquanto memória permanece relativamente estável.
4. Ação imediata: declarar incidente, acionar equipe de pagamentos, manter circuit breaker, limitar novas tentativas, preservar pedidos enfileirados e verificar alternativa de pagamento segura.
5. Rollback: não inicialmente, pois não há evidência de deploy defeituoso. Se uma alteração recente for confirmada como causa, avaliar rollback compatível com dados.
6. Feature flag: desativar FF_PAYMENT_GATEWAY_V2 se a versão anterior estiver saudável e compatível; confirmar que não haverá cobranças duplicadas.
7. Prevenção: timeout adequado, retry com backoff e jitter, fila durável limitada, idempotência, alertas de saturação e testes de falha de dependências.

## Parte 2 — Runbook: Falha no gateway de pagamento

### Trigger
Alerta de latência fora da banda esperada com aumento de 5xx, queda de pedidos e saturação de fila.

### Severidade: P1

### Diagnóstico (< 2 min)
Comandos exemplificam um ambiente Docker/CloudWatch; ajustar nomes e URLs reais antes de executar.

1. `docker ps` — verificar containers ativos.
2. `docker logs --since 10m technova-api 2>&1 | grep -Ei 'timeout|circuit breaker|queue overflow'` — correlacionar erros.
3. `docker stats --no-stream technova-api` — verificar saturação.
4. `aws cloudwatch describe-alarms --state-value ALARM --region us-east-1` — verificar alarmes correlacionados.
5. `curl -fsS --max-time 5 "$PAYMENT_HEALTH_URL"` — consultar endpoint autorizado de saúde, se disponível. Confirmar com equipe do gateway e histórico de deploy.

### Ação imediata
1. Abrir incidente e congelar deploys.
2. Manter circuit breaker e limitar admissão de novos pedidos quando a fila atingir capacidade.
3. Preservar fila durável; não limpar pedidos nem reiniciar indiscriminadamente.
4. Acionar responsável pelo gateway e avaliar fallback autorizado.
5. Após recuperação, drenar fila gradualmente com idempotência e reconciliar pagamentos.

### Ação via Feature Flag
No gerenciador de flags autorizado, mudar FF_PAYMENT_GATEWAY_V2 para false somente após validar a alternativa. Registrar alteração, monitorar e reverter a flag se a mitigação piorar o cenário.

### Verificação
- [ ] Latência retorna à banda esperada e 5xx diminuem.
- [ ] Pedidos voltam a ser criados e fila reduz sem perda.
- [ ] Circuit breaker retorna ao estado normal após recuperação.
- [ ] Pagamentos reconciliados, sem duplicações.

### Escalação
Acionar plantonista e responsável por pagamentos imediatamente; se não houver mitigação em 5 minutos, escalar ao líder de incidentes e CTO. Comunicar status periodicamente e realizar post-mortem após estabilização.
