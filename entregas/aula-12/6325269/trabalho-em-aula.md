# Trabalho em Aula — Aula 12: Rollback Strategies e AIOps

**Aluno:** Sirlande Martins  
**RA:** 6325269  
**Data:** 10/12/2026

## Parte 1 — Análise de Cenário de Incidente

1. **Severidade:** P1. O fluxo principal do negócio está caindo: os pedidos criados por minuto foram de 42 para 2 em dez minutos (uma queda de 95%), os erros 5xx foram de 0 para 30 e, desde 14:06, a fila de fallback estourou e a API está rejeitando pedidos novos. Isso acontece numa quarta-feira às 14h, em horário comercial, e não há sinal de que vá melhorar sozinho, porque todas as curvas continuam piorando a cada minuto. Não é uma lentidão que incomoda (P2 ou P3): é perda de venda acontecendo agora, para praticamente todos os clientes, o que exige resposta imediata e comunicação do incidente.

2. **Causa raiz provável:** o problema está numa dependência externa, o `payment-gateway`, e não no código da TechNova. O gateway parou de responder dentro do timeout de 5 segundos a partir de 14:02. Cada pedido passou a ficar preso esperando esses 5 segundos, o que explica o tempo de resposta subindo até 1200 ms de média e a CPU subindo junto, porque cada requisição presa ocupa conexão e processamento enquanto as novas continuam chegando. Depois de 5 falhas o circuit breaker abriu e os pedidos foram para uma fila de retry, mas essa fila tem limite, e quando ele chegou (45 itens e depois overflow) a API começou a recusar pedido. A memória praticamente parada (60% para 63%) descarta vazamento de memória ou uma versão nova com problema de consumo, e reforça que o serviço está esperando, não quebrando.

3. **Evidências:**
   - A sequência dos logs conta a história na ordem certa: primeiro os timeouts do `payment-gateway` (14:02:15 e 14:03:01), depois o circuit breaker aberto (14:04:22), o fallback para a fila (14:05:00) e, por fim, o overflow com rejeição de pedidos (14:06:30). O primeiro erro é da dependência, e tudo o que vem depois é consequência.
   - As métricas acompanham os logs: o tempo de resposta começa a subir (180 → 350 ms) no mesmo minuto em que aparecem os primeiros 5xx, e os pedidos criados caem na mesma proporção em que os erros sobem. As três curvas são o mesmo problema visto de lados diferentes.
   - A memória fica estável (60% → 63%) enquanto a CPU vai de 35% para 88%. Um vazamento ou um bug de uma versão nova costuma aparecer na memória. CPU subindo com memória parada é o padrão de muitas requisições paradas esperando e sendo refeitas, que é o que acontece quando uma dependência fica lenta.

4. **Ação imediata:** declarar o incidente P1 e avisar o canal de incidentes. Em seguida, confirmar a hipótese em dois minutos: testar o gateway diretamente (health check e status page do fornecedor) e conferir se houve algum deploy ou mudança de flag na última hora. Confirmado que o gateway está fora, o objetivo é parar de perder pedido: aumentar a capacidade da fila de retry ou desviar os pedidos para uma fila durável (SQS), para que sejam aceitos como "pagamento pendente" e processados quando o gateway voltar, em vez de rejeitados. Junto disso, reduzir o timeout da chamada (de 5 s para 2 s) para que o circuit breaker devolva o erro rápido e a CPU pare de subir, e abrir chamado com o fornecedor do gateway. Se existir um gateway secundário, mudar o tráfego para ele. Restart da aplicação não resolve, porque o serviço não está travado, ele está esperando uma dependência que não responde.

5. **Rollback necessário?** Não. As evidências apontam para uma falha externa, e voltar a versão da TechNova não faz o gateway responder. Um rollback desnecessário ainda gasta tempo no meio do incidente, adiciona o risco de um deploy em produção sob pressão e pode desfazer mudanças que nada têm a ver com o problema. A exceção seria encontrar, na verificação do item 4, um deploy ou uma mudança de configuração na integração com o gateway pouco antes de 14:00 (por exemplo, a ativação do gateway v2). Aí a mudança passa a ser a principal suspeita, e voltar atrás é a ação certa, de preferência pela feature flag, que é mais rápida que um rollback de versão.

6. **Feature flag:** a `FF_PAYMENT_GATEWAY_V2=true` funciona como um kill switch. Se o v2 for a integração nova e o problema estiver nele (no código novo ou no endpoint novo do fornecedor), basta mudar a flag para `false` e o tráfego volta para a integração v1 em segundos, sem build, sem deploy e sem rollback de imagem. O contrário também vale: se o problema estiver no endpoint antigo e o v2 apontar para outro caminho, a flag permite trocar de integração sem mexer no código. Em qualquer caso, a flag separa "colocar o código em produção" de "ligar o comportamento", e isso transforma uma decisão de rollback de minutos em uma mudança de configuração de segundos, que também pode ser desfeita na hora se não ajudar.

7. **Prevenção:**
   - Timeout menor (2 s) e um circuit breaker que de fato devolva o erro na hora quando aberto, para que uma dependência lenta não segure as requisições nem consuma CPU.
   - Fila durável (SQS com dead-letter queue) no lugar da fila de retry em memória com limite, para que o pedido seja aceito como "pagamento pendente" e nunca rejeitado por causa do gateway.
   - Alarme na taxa de erro e na latência do próprio `payment-gateway`, e não só no tempo de resposta da API. Nesse cenário, o primeiro timeout apareceu em 14:02, e um alarme na dependência teria avisado antes do usuário sentir.
   - Monitoramento sintético do gateway (uma chamada de teste por minuto) e um gateway secundário para failover, ligado por feature flag.
   - Um experimento de chaos que simula o gateway fora do ar, para validar o circuit breaker e a fila antes que isso aconteça em produção, e este runbook revisado depois do postmortem.

## Parte 2 — Runbook

```markdown
# Runbook: Degradação do payment-gateway (timeouts e pedidos rejeitados)

## Trigger
- Alarme `TechNova-ResponseTime-Anomaly` fora da banda esperada por mais de 5 minutos, **e**
- logs com `Timeout waiting for response from payment-gateway` ou `Circuit breaker OPEN for payment-gateway`, **ou**
- queda de `OrdersCreated` acima de 50% em relação à mesma hora da semana anterior.

## Severidade: P1
(P2 se `OrdersCreated` cair menos de 20% e não houver `Queue overflow` nos logs)

## Diagnóstico (< 2 min)
1. Confirmar que o erro vem do gateway:
   `aws logs filter-log-events --log-group-name /technova/api --start-time $(date -d '-15 min' +%s000) --filter-pattern '"payment-gateway"' --query 'events[].message' --output text | tail -20`
   (em EC2 com Docker: `docker logs --since 15m technova-api 2>&1 | grep -E 'payment-gateway|Circuit breaker|Queue overflow'`)
2. Testar o gateway direto, fora da aplicação:
   `curl -s -o /dev/null -w '%{http_code} %{time_total}s\n' --max-time 5 "$PAYMENT_GATEWAY_URL/health"`
   e conferir a status page do fornecedor.
3. Descartar mudança nossa como causa:
   `git log --since='2 hours ago' --oneline origin/main` e `gh run list --workflow cd.yml --limit 5`
   `aws ssm get-parameter --name /technova/prod/FF_PAYMENT_GATEWAY_V2 --query 'Parameter.[Value,LastModifiedDate]'`
   **Causa raiz confirmada** quando o passo 2 dá timeout ou 5xx **e** o passo 3 não mostra deploy nem flag alterada desde 1 h antes do primeiro timeout.

## Ação Imediata
1. Declarar o incidente P1 no canal `#incidentes` e abrir chamado com o fornecedor do gateway.
2. Parar de rejeitar pedidos: ativar o modo "pagamento pendente" (pedido aceito e enviado para a fila durável):
   `aws ssm put-parameter --name /technova/prod/FF_PAYMENT_DEFERRED --value true --overwrite`
3. Reduzir o timeout da chamada para o circuit breaker responder rápido e aliviar a CPU:
   `aws ssm put-parameter --name /technova/prod/PAYMENT_TIMEOUT_MS --value 2000 --overwrite`
4. Acompanhar a fila: `aws sqs get-queue-attributes --queue-url "$PAYMENT_QUEUE_URL" --attribute-names ApproximateNumberOfMessages`
5. **Não** fazer rollback de versão, a não ser que o passo 3 do diagnóstico mostre um deploy ou mudança de flag logo antes do primeiro timeout.

## Ação via Feature Flag (se aplicável)
- Se `FF_PAYMENT_GATEWAY_V2` mudou para `true` pouco antes do incidente, voltar para a integração v1:
  `aws ssm put-parameter --name /technova/prod/FF_PAYMENT_GATEWAY_V2 --value false --overwrite`
- Se o problema for do endpoint usado hoje e o outro estiver saudável (passo 2 do diagnóstico contra a outra URL), inverter a flag para trocar de integração.
- Confirmar em até 2 minutos se os timeouts pararam (passo 1 do diagnóstico). Se não pararem, desfazer a mudança da flag.

## Verificação
- [ ] Nenhum `Timeout waiting for response from payment-gateway` nos últimos 5 minutos
- [ ] Erros 5xx de volta a 0 e `ResponseTime` dentro da banda (100–250 ms)
- [ ] `OrdersCreated` de volta ao patamar esperado para o horário
- [ ] Fila de pagamentos pendentes sendo consumida (número de mensagens caindo) depois que o gateway voltar
- [ ] `FF_PAYMENT_DEFERRED` e `PAYMENT_TIMEOUT_MS` voltaram aos valores normais

## Escalação
- 0 min: on-call de plantão executa este runbook.
- 15 min sem melhora: tech lead do time de pedidos e responsável pelo contrato do gateway.
- 30 min sem melhora ou fila durável perto do limite: gerente de engenharia (decisão de failover para o gateway secundário e comunicação aos clientes).
- Depois de resolver: postmortem em até 48 h, revisando este runbook.
```
