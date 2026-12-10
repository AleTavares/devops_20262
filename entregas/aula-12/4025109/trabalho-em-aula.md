# Trabalho em Aula — Aula 12: Rollback Strategies e AIOps

**Aluno:** FERNANDA TAVARES
**RA:** 4025109
**Data:** 17/11/2026

## Parte 1 — Análise de Cenário de Incidente

1. **Severidade: P1 (crítico).**
   - Os pedidos quase pararam: `OrdersCreated` caiu de 42 para 2 por minuto, uma queda de cerca de 95%.
   - Os erros 5xx sobem sem parar (0 para 30) e o tempo de resposta está 5 a 8 vezes acima da banda esperada (1200 ms contra 100-250 ms).
   - A fila de retry estourou e o sistema já rejeita pedidos novos, o que significa perda de receita e dados. O incidente continua piorando, em horário comercial.

2. **Causa raiz provável:** indisponibilidade ou lentidão do `payment-gateway` (dependência externa de pagamento). As chamadas dão timeout de 5000 ms, o circuit breaker abre e os pedidos se acumulam na fila até transbordar. O aumento de CPU e de latência é efeito dessa cascata, não a origem do problema.

3. **Evidências:**
   - **Logs:** timeouts repetidos para o `payment-gateway` (14:02:15 e 14:03:01), seguidos de "Circuit breaker OPEN after 5 failures" (14:04:22). O problema começa na chamada ao gateway.
   - **Sequência temporal:** o `ResponseTime` sobe primeiro (150 para 350) e o `Error5xx` e a queda de `OrdersCreated` o acompanham. O fallback enche a fila (45 itens) e depois vem o "Queue overflow - rejecting new orders" (14:06:30).
   - **Memória estável (60% para 63%):** descarta vazamento de memória ou problema interno de aplicação. A CPU sobe de 35% para 88% por causa de threads presas esperando timeout e de retries, e acompanha a degradação em vez de a causar.

4. **Ação imediata (agora):**
   - Abrir o incidente P1, avisar o time e checar o status page do provedor do gateway.
   - Confirmar com um teste direto (`curl` ao endpoint de saúde do gateway) que o problema está do lado dele.
   - Mitigar: desativar a integração problemática por feature flag e/ou ativar o gateway alternativo, se existir.
   - Evitar a perda de pedidos: aumentar a capacidade da fila ou persisti-la (SQS/DLQ), para os pedidos serem processados quando o gateway voltar.
   - Reduzir o impacto: aumentar o timeout com cuidado ou diminuí-lo para falhar rápido (fail fast), e escalar horizontalmente se a CPU continuar subindo.
   - Comunicar clientes e áreas internas.

5. **Rollback necessário? Não, a princípio.** Nada indica que um deploy recente tenha causado o problema: os logs apontam para um serviço externo, e memória e CPU não mostram falha interna. Um rollback do código não resolveria um gateway fora do ar e seria uma mudança desnecessária, em pleno incidente. Só passaria a ser opção se a investigação mostrar que um deploy recente alterou a integração (versão do cliente, timeout, credenciais). Nesse caso, a correção seria reverter o deploy e não a feature flag.

6. **Feature flag:** com `FF_PAYMENT_GATEWAY_V2=true`, bastaria mudar para `false` (ou direcionar o tráfego para o gateway antigo/alternativo). A mitigação leva segundos, sem novo deploy, sem rollback de código e sem reiniciar o serviço. Isso reduz o tempo de recuperação e o risco, e permite reativar a flag depois, quando o gateway estabilizar. Também permite liberar a nova integração para uma parte dos usuários antes de ligá-la para todos.

7. **Prevenção:**
   - **Circuit breaker, timeout e retry com backoff e jitter** bem calibrados (timeout menor que 5 s para falhar rápido).
   - **Fallback robusto:** fila durável (SQS com DLQ) em vez de uma fila em memória que transborda, e gateway de pagamento secundário.
   - **Alarmes por anomalia** (CloudWatch Anomaly Detection) no tempo de resposta, no 5xx e em `OrdersCreated`, com alerta antes do estouro da fila.
   - **Alarme composto** que correlaciona latência, erros e queda de pedidos para reduzir falsos positivos.
   - **Feature flags** para toda integração crítica e **deploy gradual (canary)** com rollback automático.
   - **Runbooks** testados e **game days** para treinar o time, mais monitoramento sintético do gateway.

## Parte 2 — Runbook

# Runbook: Degradação do gateway de pagamento (timeout e queda de pedidos)

## Trigger
- Alarme `TechNova-ResponseTime-Anomaly` (ResponseTime fora da banda esperada por mais de 5 minutos), ou
- `Error5xx` > 1% por 3 minutos, ou
- `OrdersCreated` abaixo de 50% do esperado para o horário, ou
- Log com `Circuit breaker OPEN for payment-gateway`.

## Severidade: P1

## Diagnóstico (< 2 min)
1. Ver o alarme e as métricas correlacionadas (ResponseTime, Error5xx, OrdersCreated, CPU, memória):
   ```bash
   aws cloudwatch describe-alarms --alarm-names TechNova-ResponseTime-Anomaly --query "MetricAlarms[].{Estado:StateValue,Motivo:StateReason}"
   ```
2. Procurar timeouts e circuit breaker nos logs da aplicação:
   ```bash
   aws logs filter-log-events --log-group-name /technova/api --start-time $(date -d '-15 minutes' +%s000) --filter-pattern '"payment-gateway" ?Timeout ?"Circuit breaker"'
   ```
3. Confirmar a causa raiz testando o gateway direto, fora da aplicação:
   ```bash
   curl -s -o /dev/null -w "HTTP %{http_code} - %{time_total}s\n" --max-time 6 https://<URL-DO-GATEWAY>/health
   ```
   Se der timeout ou 5xx, o problema está no gateway. Se responder rápido, investigar a aplicação, a rede e um deploy recente (`git log -5` / histórico do pipeline).
4. Verificar o tamanho da fila de retry e a saúde das instâncias:
   ```bash
   aws sqs get-queue-attributes --queue-url <URL-DA-FILA> --attribute-names ApproximateNumberOfMessages
   docker ps && docker stats --no-stream
   ```

## Ação Imediata
1. Declarar o incidente P1 no canal de incidentes e avisar o time de plantão e o CTO.
2. Se o gateway estiver fora do ar, acionar a mitigação (feature flag, abaixo) ou trocar para o gateway alternativo.
3. Evitar a perda de pedidos: manter os pedidos em fila durável (SQS) e aumentar o limite da fila para não rejeitar pedidos novos.
4. Se a CPU continuar subindo, escalar horizontalmente:
   ```bash
   aws autoscaling set-desired-capacity --auto-scaling-group-name <ASG> --desired-capacity <N+1>
   ```
5. Não fazer rollback de código se não houve deploy recente. Só reverter o deploy se o diagnóstico ligar o problema a uma release:
   ```bash
   docker compose pull && docker compose up -d   # com a tag da versão anterior
   ```
6. Registrar a linha do tempo, com horários e ações, para o post-mortem.

## Ação via Feature Flag (se aplicável)
- Desligar a nova integração: `FF_PAYMENT_GATEWAY_V2=false`, voltando para o gateway antigo ou alternativo.
  ```bash
  aws ssm put-parameter --name /technova/flags/FF_PAYMENT_GATEWAY_V2 --value false --type String --overwrite
  ```
- Aplicar sem novo deploy (a aplicação lê a flag em runtime ou é recarregada: `docker compose restart api`).
- Quando o gateway estabilizar, reativar a flag de forma gradual (por exemplo 10%, depois 50% e 100%), observando as métricas.

## Verificação
- [ ] `ResponseTime` voltou à banda esperada (100-250 ms)
- [ ] `Error5xx` voltou a 0 (ou próximo)
- [ ] `OrdersCreated` voltou ao volume normal para o horário
- [ ] Circuit breaker voltou a `CLOSED` e a fila de retry foi esvaziada
- [ ] CPU abaixo de 60% e sem novos timeouts nos logs
- [ ] Pedidos que ficaram na fila foram processados, sem perda
- [ ] Comunicado de resolução enviado e post-mortem agendado

## Escalação
- **0-5 min sem melhora:** acionar o engenheiro de plantão sênior / líder técnico.
- **15 min sem resolver:** escalar ao CTO (Carlos Mendes) e abrir chamado de suporte com o provedor do gateway.
- **30 min ou perda de pedidos confirmada:** comunicar clientes (status page) e envolver o time de negócio.
