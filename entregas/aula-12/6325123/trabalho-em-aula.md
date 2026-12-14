# Trabalho em Aula — Aula 12: Rollback Strategies e AIOps

**Aluno:** Lucas José Campos da Rocha
**RA:** 6325123
**Data:** 10/12/2026

## Parte 1 — Análise de Cenário de Incidente

1. **Severidade:** P1. A criação de pedidos caiu de 42 para 2 por intervalo, há erros 5xx crescentes e a fila já rejeita pedidos; a função principal do sistema está degradada e há risco de perda de transações.
2. **Causa raiz provável:** falha ou latência elevada no `payment-gateway`, possivelmente após a ativação do V2. Os dados indicam correlação, mas não provam que o último deploy seja a causa.
3. **Evidências:** timeouts repetidos de 5 segundos; circuit breaker abriu após cinco falhas; fila chegou a 45 e depois transbordou; resposta subiu a 1200 ms enquanto pedidos caíram.
4. **Ação imediata:** interromper a promoção de releases, ativar o fallback/desativar `FF_PAYMENT_GATEWAY_V2`, limitar retries com backoff e manter pedidos em estado pendente/idempotente numa fila durável. Acionar o responsável de plantão e preservar logs.
5. **Rollback necessário?** Não automaticamente. Primeiro mitigaria a dependência via feature flag e confirmaria se o incidente começou com o deploy. Faria rollback de código se houver correlação temporal e a mitigação não recuperar o serviço.
6. **Feature flag:** desativar V2 imediatamente e voltar ao fluxo estável sem aguardar build/deploy; a mudança deve ser auditada e a saúde monitorada.
7. **Prevenção:** timeouts menores que o limite operacional, circuit breaker, retries limitados com backoff/jitter, fila durável/DLQ, idempotência, canary, alertas por latência/5xx/pedidos e teste de falha do gateway.

## Parte 2 — Runbook

# Runbook: Degradação do payment-gateway e fila de pedidos

## Trigger

Ativar quando a latência sair da banda esperada por mais de cinco minutos, houver aumento sustentado de 5xx ou a fila começar a rejeitar pedidos.

## Severidade: P1

## Diagnóstico (< 2 min)

1. `docker compose -f docker-compose.chaos.yml ps` — confirmar saúde e reinícios dos serviços.
2. `docker compose -f docker-compose.chaos.yml logs --since=10m technova-api | grep -Ei 'payment-gateway|timeout|circuit|queue|error'` — localizar timeouts e abertura do circuit breaker.
3. `curl -sS -o /dev/null -w 'HTTP %{http_code} em %{time_total}s\n' "$API_URL/health"` — confirmar resposta da API. Definir `API_URL=http://localhost:3000` no ambiente local.

## Ação Imediata

1. Pausar promoções e novos deploys.
2. Desativar a flag `FF_PAYMENT_GATEWAY_V2` e direcionar novas chamadas ao caminho estável.
3. Suspender retries agressivos; manter transações pendentes com chave idempotente, sem confirmar pagamentos não processados.
4. Confirmar que a fila aceita mensagens e que o consumidor retoma sem duplicar pedidos.
5. Se o erro permanecer após a mitigação ou o deploy for a causa, reverter a aplicação para a última imagem estável.

## Ação via Feature Flag (se aplicável)

Atualizar a flag no mecanismo de configuração da aplicação, registrar autor/horário e confirmar a versão do fluxo efetivo. Se a flag for apenas variável de ambiente, aplicar a alteração com o procedimento operacional aprovado e reiniciar gradualmente; não editar containers manualmente.

## Verificação

- [ ] Health check retorna HTTP 200 e latência volta à banda normal.
- [ ] Taxa de 5xx cai e a fila para de crescer/rejeitar pedidos.
- [ ] Pedidos pendentes são reconciliados sem duplicidade nem perda de estado.
- [ ] A versão estável recebe o tráfego e as métricas são acompanhadas por pelo menos 10 minutos.

## Escalação

Acionar imediatamente o on-call de pagamentos e o líder de incidentes. Se a fila continuar rejeitando pedidos após cinco minutos, escalar para o CTO e suspender novas tentativas de pagamento até confirmar integridade.

## Autoavaliação do TA

1. Health checks reduzem TTD: **b**.
2. Expand-Contract mantém a coluna antiga para permitir rollback seguro: **b**.
3. Blue/Green permite rollback sem downtime porque o ambiente anterior continua ativo: **b**.
4. Ops flag é um kill switch operacional duradouro: **c**.
5. Thresholds dinâmicos aprendem padrões temporais e reduzem falsos positivos: **c**.
6. A Lambda fornece contexto de métricas/logs ao Bedrock antes da análise: **b**.

Esta análise é individual; o cenário não foi executado contra um serviço AWS real.
