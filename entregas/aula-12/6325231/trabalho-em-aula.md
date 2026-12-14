# Trabalho em Aula — Aula 12: Rollback Strategies e AIOps

**Aluno:** Andreyh Rodrigues de Souza
**RA:** 6325231
**Data:** Aula 12 (entregue em 10/12/2026)

## Parte 1 — Análise de Cenário de Incidente

1. **Severidade: P1 (crítico).**
   - O fluxo principal de receita parou: pedidos criados caíram de 42 para 2 por minuto (−95%).
   - Os erros 5xx sobem sem parar (0 → 30).
   - A fila de retry estourou e **novos pedidos estão sendo rejeitados** (perda de negócio e de dados de clientes).
   - É horário comercial e a tendência é piorar.
   - Não há contorno para o usuário.
2. **Causa raiz provável:** **degradação/indisponibilidade do `payment-gateway` (dependência externa)**, não um defeito do nosso deploy. As chamadas ao gateway expiram (timeout de 5000 ms) e prendem conexões e workers da API. Isso eleva a latência e a CPU, e o mecanismo de proteção (circuit breaker + fila de retry) acaba saturando.
3. **Evidências:**
   - **Logs:** `Timeout waiting for response from payment-gateway (5000ms)` repetido desde 14:02, seguido de `Circuit breaker OPEN for payment-gateway after 5 failures`. A falha está **na chamada ao gateway**.
   - **Correlação temporal:** o ResponseTime (150 → 1200 ms), os 5xx (0 → 30) e a queda de OrdersCreated (42 → 2) começam juntos, no 3º minuto. O padrão é de dependência lenta, que acumula requisições esperando timeout.
   - **Memória estável (60% → 63%):** descarta vazamento de memória, um padrão típico de versão nova defeituosa. A CPU sobe por causa das requisições acumuladas, retries e fila, e não por causa do código.
   - **Fila:** `orders queued for retry (45)` → `Queue overflow - rejecting new orders`. O fallback funcionou, mas foi dimensionado para uma falha curta.
   - Para confirmar: verificar se houve deploy recente (se não houve, o rollback fica descartado) e a página de status do provedor.
4. **Ação imediata:**
   - abrir o incidente P1, com um responsável (incident commander) e um canal;
   - confirmar a saúde do gateway (status page, `curl` direto ao endpoint de health dele);
   - **mitigar em vez de "consertar"**:
     - aumentar temporariamente a capacidade da fila de retry, ou passar a gravar os pedidos como `PENDENTE_PAGAMENTO` no banco, para não rejeitar o pedido do cliente;
     - reduzir o timeout do gateway de 5 s para ~2 s, para liberar workers;
     - se existir um gateway secundário ou a versão anterior do gateway (via flag), desviar o tráfego para ele;
   - comunicar o suporte e os clientes ("pagamentos em processamento");
   - acionar o suporte do provedor.

   **Não** reiniciar nem fazer rollback às cegas.
5. **Rollback necessário? Não**, a menos que seja confirmado um deploy recente relacionado ao gateway. As evidências apontam para uma dependência **externa**: voltar a versão da API não faz o gateway responder. Além de não resolver, o rollback causaria uma troca de versão no meio de um incidente (mais risco e mais tempo), e o rollback de uma versão com migrações pode ser perigoso. Rollback é a resposta para "nosso código mudou e quebrou", não para "o terceiro caiu".
6. **Feature flag `FF_PAYMENT_GATEWAY_V2=true`:**
   - Se a integração **v2** do gateway foi ligada recentemente e é ela que falha (endpoint, cliente HTTP ou timeout novos), basta virar a flag para `false`, e a API volta para a integração v1 **em segundos, sem deploy e sem rollback**.
   - Se o problema for o provedor como um todo, uma flag semelhante pode desviar para um **gateway secundário** ou ativar um modo degradado (aceitar o pedido e cobrar depois).
   - É um "kill switch": desliga só a parte problemática e mantém o resto da release no ar.
7. **Prevenção:**
   - **Timeouts e retry adequados:** timeout de ~2 s em vez de 5 s, retry com backoff exponencial e jitter, e circuit breaker com *half-open* para testar a recuperação.
   - **Desacoplar o pagamento da criação do pedido:** fila durável (SQS) com DLQ, pedido gravado como `PENDENTE_PAGAMENTO` e pagamento processado de forma assíncrona. O pedido nunca é rejeitado por causa do gateway.
   - **Gateway secundário** (multi-provider) com feature flag para failover.
   - **Observabilidade da dependência:**
     - métricas de latência e erro **por dependência**;
     - synthetic check contínuo no gateway;
     - alarme de anomalia (CloudWatch Anomaly Detection) na latência do gateway, que dispara **antes** do impacto em pedidos;
     - alarme de tamanho da fila.
   - **Bulkhead:** pool de conexões separado para o gateway, para ele não consumir todos os workers da API.
   - **Testes de caos e de carga** simulando gateway lento, mais o runbook abaixo treinado com a equipe.

## Parte 2 — Runbook

```markdown
# Runbook: Degradação do Payment Gateway (timeouts / circuit breaker aberto)

## Trigger
- Alarme `TechNova-ResponseTime-Anomaly` fora da banda esperada por > 5 min, **e**
- logs com `Timeout waiting for response from payment-gateway` ou `Circuit breaker OPEN for payment-gateway`, **ou**
- queda de `OrdersCreated` > 50% em relação à banda esperada, ou `Queue overflow - rejecting new orders`.

## Severidade: P1
(P2 se `OrdersCreated` cair < 20% e a fila não estiver rejeitando pedidos.)

## Diagnóstico (< 2 min)
1. Confirmar que o erro é do gateway e não nosso:
   `aws logs filter-log-events --log-group-name /technova/api --start-time $(date -d '-15 min' +%s000) --filter-pattern '"payment-gateway"' --query 'events[].message' --output text | tail -20`
2. Houve deploy recente? (se sim, este runbook pode não ser o certo → ver runbook de rollback)
   `aws ecr describe-images --repository-name technova-api --query 'sort_by(imageDetails,&imagePushedAt)[-1].[imageTags,imagePushedAt]'`
   `gh run list --workflow cd.yml -L 3`
3. Saúde do gateway (de fora da nossa API):
   `curl -s -o /dev/null -w '%{http_code} %{time_total}s\n' --max-time 5 https://<payment-gateway>/health`
   e status page do provedor.
4. Estado da nossa API e da fila:
   `curl -s http://<api>/health` (circuit breaker, tamanho da fila)
   `aws cloudwatch get-metric-statistics --namespace TechNova --metric-name Error5xx --start-time $(date -u -d '-15 min' +%FT%TZ) --end-time $(date -u +%FT%TZ) --period 60 --statistics Sum`
5. Causa raiz confirmada se: gateway lento ou fora do ar **e** nenhum deploy nosso nos últimos 60 min **e** memória estável.

## Ação Imediata
1. Declarar o incidente P1 no canal `#incidentes`, com um Incident Commander e comunicação para o suporte.
2. Parar de rejeitar pedidos: ativar o modo "pagamento pendente" (o pedido é gravado e cobrado depois):
   `aws ssm put-parameter --name /technova/prod/FF_PAYMENT_ASYNC --value true --type String --overwrite`
3. Reduzir o timeout do gateway para liberar workers (sem deploy, via parâmetro):
   `aws ssm put-parameter --name /technova/prod/PAYMENT_TIMEOUT_MS --value 2000 --type String --overwrite`
4. Abrir um chamado com o provedor do gateway.
5. **Não** fazer rollback nem restart da API, a menos que o passo 2 do diagnóstico aponte deploy recente.

## Ação via Feature Flag (se aplicável)
- Se `FF_PAYMENT_GATEWAY_V2=true` foi ligada recentemente, desligá-la (volta para a integração v1):
  `aws ssm put-parameter --name /technova/prod/FF_PAYMENT_GATEWAY_V2 --value false --type String --overwrite`
- Se houver gateway secundário: `FF_PAYMENT_PROVIDER=secondary`.
- As flags são lidas a cada 30 s pela API; confirmar no `/health` que o novo valor foi carregado.

## Verificação
- [ ] `OrdersCreated` voltou para a banda esperada (ou pedidos entrando como `PENDENTE_PAGAMENTO`)
- [ ] `Error5xx` = 0 por 10 min consecutivos
- [ ] `ResponseTime` p95 < 300 ms
- [ ] Logs sem `Queue overflow`; fila de retry diminuindo
- [ ] Circuit breaker voltou a `CLOSED` depois da recuperação do gateway
- [ ] Pedidos pendentes reprocessados e cobrados (conferir contagem antes/depois)

## Escalação
- 15 min sem melhora → Tech Lead de Pagamentos (Marina) + Platform (Rafael)
- 30 min sem melhora ou suspeita de perda de dados → CTO (Carlos Mendes) + gerente de conta do provedor
- Depois do incidente: post-mortem sem culpados em até 48 h, com ações de prevenção (timeouts, fila assíncrona, gateway secundário)
```
