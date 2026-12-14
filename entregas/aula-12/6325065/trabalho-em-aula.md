# Trabalho em Aula — Aula 12: Rollback Strategies e AIOps

**Aluno:** Matheus Maciel de Paula
**RA:** 6325065
**Data:** 29/10/2026

## Parte 1 — Análise de Cenário de Incidente

1. **Severidade: P1.** A funcionalidade principal do negócio (criar pedidos) está praticamente parada: `OrdersCreated` caiu de 42 para 2 por minuto (−95%), os erros 5xx subiram de 0 para 30 e a fila de fallback estourou e passou a **rejeitar pedidos novos**, ou seja, perda direta de receita e de dados de clientes. A situação piora a cada minuto (8 minutos e crescendo). Não é P2 porque não é só degradação: o fluxo de compra está efetivamente fora do ar.

2. **Causa raiz provável:** **falha ou lentidão na dependência externa `payment-gateway`**, e não no código da TechNova nem em um deploy recente. As chamadas ao gateway levam 5000 ms até o timeout, o circuit breaker abre, os pedidos vão para a fila de retry e, como o gateway não volta, a fila (tamanho pequeno, em memória) enche e começa a rejeitar. O aumento de CPU é **consequência** (threads e conexões esperando timeout, retries e processamento da fila), não causa.

3. **Evidências:**
   - **Logs:** vários `Timeout waiting for response from payment-gateway (5000ms)` a partir de 14:02, seguidos de `Circuit breaker OPEN for payment-gateway after 5 failures`. O erro aponta explicitamente para o gateway.
   - **Correlação temporal das métricas:** ResponseTime (150 → 1200 ms), Error5xx (0 → 30) e a queda de OrdersCreated (42 → 2) começam juntos e acompanham os timeouts. Os pedidos caem porque não conseguem ser pagos.
   - **Memória estável (60% → 63%):** descarta vazamento de memória ou bug de recurso no nosso processo. A CPU sobe gradualmente com a carga de retries e filas, padrão típico de dependência lenta, não de código quebrado.
   - (extra) `Queue overflow - rejecting new orders`: o fallback funcionou como previsto, mas a fila é pequena (45) para uma indisponibilidade que dura minutos.

4. **Ação imediata:**
   - Confirmar o problema no gateway: testar o health/status dele, olhar a status page do provedor e checar se houve deploy nosso recente (`docker ps` / histórico do pipeline). Se não houve, a hipótese de dependência externa se fortalece.
   - **Mitigar o impacto para o cliente:** ativar a feature flag para trocar para o gateway alternativo ou para o fluxo v1 (se existir). Se não houver alternativa, ativar o modo "pedido aceito, pagamento pendente", que grava o pedido no banco com status `PENDING_PAYMENT` e processa depois, em vez de rejeitar.
   - Aumentar a capacidade da fila ou movê-la para uma fila persistente (SQS), para parar de perder pedidos.
   - Reduzir o timeout de 5000 ms para algo como 2000 ms, liberando threads e baixando a CPU e a latência das outras rotas.
   - Abrir incidente, avisar o time e o suporte e acionar o suporte do provedor do gateway.
   - **Não** reiniciar a API nem fazer rollback às cegas: isso só derrubaria as conexões e a fila em memória.

5. **Rollback necessário? Não.** O rollback volta o **nosso** código para a versão anterior, mas o problema está no **gateway externo**: a versão anterior chamaria o mesmo gateway e teria os mesmos timeouts. Além de não resolver, o rollback gasta tempo do incidente, reinicia a aplicação (perdendo a fila em memória com 45 pedidos) e adiciona o risco de um deploy no meio da crise. Só consideraria rollback se fosse confirmado um deploy recente que alterou a integração com o gateway (endpoint, credencial ou timeout) e o problema tivesse começado logo depois dele.

6. **Feature flag:** com `FF_PAYMENT_GATEWAY_V2=true`, a hipótese mais provável é que a integração v2 (ou o gateway novo) seja a que está falhando. Basta **mudar a flag para `false`** (por exemplo, `aws ssm put-parameter --name /technova/ff/payment-gateway-v2 --value false --overwrite`) para voltar ao gateway ou fluxo v1 **em segundos, sem deploy, sem restart e sem rollback de imagem**. Se o problema for do provedor como um todo, a flag pode apontar para um gateway secundário ou ativar o modo de pagamento assíncrono. A flag isola a funcionalidade problemática e mantém o resto da versão atual no ar; é a "ação cirúrgica" no lugar do rollback completo.

7. **Prevenção:**
   - **Resiliência na integração:** timeout menor e configurável, retry com *exponential backoff* + jitter e circuit breaker com *half-open* para testar a volta do gateway.
   - **Fila persistente e maior** (SQS/Redis com persistência) e processamento assíncrono do pagamento: o pedido nunca é rejeitado por causa do gateway, só fica pendente.
   - **Gateway secundário** com failover automático via feature flag.
   - **Monitoramento da dependência:** métrica e alarme de latência/erro do payment-gateway (CloudWatch), estado do circuit breaker e tamanho da fila, para alertar **antes** de os pedidos caírem. Alarme de anomalia em `OrdersCreated` (métrica de negócio).
   - **Chaos engineering:** simular o gateway lento ou fora do ar em staging para validar o fallback.
   - Monitorar a status page do provedor e ter um SLA com ele.

## Parte 2 — Runbook

```markdown
# Runbook: Degradação da API por falha no Payment Gateway

## Trigger
- Alarme CloudWatch `TechNova-ResponseTime-Anomaly` (ResponseTime fora da banda de anomalia
  por > 5 min) E/OU
- Alarme `TechNova-OrdersCreated-Drop` (queda > 50% vs banda esperada) E/OU
- Logs com `Timeout waiting for response from payment-gateway` ou `Circuit breaker OPEN for payment-gateway`

## Severidade: P1
Criação de pedidos parada ou rejeitando pedidos = impacto direto em receita e clientes.
Tempo de resposta: imediato (< 5 min). Se pedidos ainda são aceitos (fila não estourou): P2.

## Diagnóstico (< 2 min)
1. Confirmar que a API está de pé e ver a saúde das dependências:
   curl -s -w "\n%{http_code} %{time_total}s\n" http://<IP_API>:3000/health
2. Procurar erros do gateway e do circuit breaker nos logs:
   docker logs technova-api --since 15m 2>&1 | grep -Ei "payment-gateway|circuit|queue" | tail -30
3. Testar o gateway diretamente (de dentro da EC2):
   curl -s -o /dev/null -w "%{http_code} %{time_total}s\n" --max-time 5 https://<payment-gateway>/health
   + verificar a status page do provedor
4. Descartar deploy recente como causa:
   docker ps --format "{{.Image}} {{.Status}}"   (imagem/SHA atual e há quanto tempo está rodando)
   + histórico do GitHub Actions (último deploy foi antes do início do incidente?)
5. Ver as métricas no CloudWatch (erros e pedidos):
   aws cloudwatch get-metric-statistics --namespace TechNova --metric-name Error5xx \
     --start-time $(date -u -d '-30 min' +%FT%TZ) --end-time $(date -u +%FT%TZ) \
     --period 60 --statistics Sum
   (repetir com --metric-name OrdersCreated)

**Causa raiz confirmada se:** gateway com timeout/erro (passo 3) + logs de timeout/circuit
breaker (passo 2) + nenhum deploy coincidente (passo 4) + memória estável.
Se houve deploy no início do incidente e o gateway responde OK → seguir o runbook "Deploy Falhou" (rollback).

## Ação Imediata
1. NÃO fazer rollback nem restart da API (não resolve e perde a fila em memória).
2. Abrir incidente no canal #incidentes com horário de início e evidências.
3. Ativar o fallback por feature flag (seção abaixo).
4. Se não houver gateway alternativo: ativar modo assíncrono (pedido salvo como PENDING_PAYMENT)
   e aumentar o limite da fila de retry.
5. Abrir chamado no suporte do provedor do payment-gateway.
6. Avisar o Suporte/Atendimento: pedidos podem ficar "pagamento pendente".

## Ação via Feature Flag (se aplicável)
- Desligar a integração v2 do gateway (volta para o fluxo v1, sem deploy):
  aws ssm put-parameter --name /technova/ff/payment-gateway-v2 --value false --type String --overwrite
- (Se existir) ativar pagamento assíncrono:
  aws ssm put-parameter --name /technova/ff/async-payment --value true --type String --overwrite
- Confirmar que a aplicação leu a flag (log `Feature flag payment-gateway-v2=false`).
- Quando o gateway normalizar por 30 min: reativar a flag v2 e reprocessar a fila de PENDING_PAYMENT.

## Verificação
- [ ] `curl http://<IP_API>:3000/health` retorna 200 em < 300 ms
- [ ] ResponseTime voltou para a banda esperada (100–250 ms) no CloudWatch
- [ ] Error5xx de volta a ~0 por pelo menos 10 min
- [ ] OrdersCreated/min de volta ao normal para o horário (~40/min)
- [ ] Nenhum `Queue overflow` ou `rejecting new orders` novo nos logs
- [ ] Circuit breaker do gateway em CLOSED (ou fallback ativo e estável)
- [ ] Pedidos que ficaram na fila ou pendentes foram reprocessados com sucesso

## Escalação
- 0–15 min: engenheiro de plantão (este runbook).
- Sem melhora em 15 min: Tech Lead (Rafael) + dev responsável pelo módulo de pagamentos.
- Sem melhora em 30 min ou provedor sem previsão: CTO (Carlos Mendes) + gerente de contas do provedor;
  decidir sobre o gateway secundário e a comunicação com os clientes enterprise (SLA 99,9%).
- Após resolver: post-mortem sem culpados em até 48 h (timeline, causa raiz, ações de prevenção).
```
