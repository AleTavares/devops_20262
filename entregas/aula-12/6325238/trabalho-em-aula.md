# Trabalho em Aula — Aula 12: Rollback Strategies e AIOps

**Aluno:** Yuri Sanches  
**RA:** 6325238  
**Data:** 10/12/2026

## Parte 1 — Análise de Cenário de Incidente

### 1. Severidade

**Classificação: P1 — Crítico.**

O incidente deve ser classificado como P1 porque está afetando diretamente uma funcionalidade essencial do sistema: a criação de pedidos e o processamento de pagamentos.

A latência chegou a 1200 ms, os erros 5xx estão aumentando e a quantidade de pedidos criados caiu drasticamente. Além disso, a fila de pedidos atingiu seu limite e começou a rejeitar novas operações.

Isso representa impacto direto nos clientes e pode causar perda de vendas.

### 2. Causa raiz provável

A causa mais provável é uma falha ou instabilidade no serviço externo `payment-gateway`, que está demorando para responder às solicitações da TechNova.

Os timeouts estão acionando o circuit breaker, que interrompe temporariamente as chamadas ao serviço. Como consequência, os pedidos são enviados para uma fila de novas tentativas, que acaba ficando sobrecarregada e começa a rejeitar novos pedidos.

Ainda é necessário investigar se o problema está no próprio gateway, na comunicação de rede ou em alguma alteração recente na integração.

### 3. Evidências

**Evidência 1 — Aumento do tempo de resposta:**

O ResponseTime aumentou progressivamente de 150 ms para 1200 ms, ultrapassando muito a banda esperada de 100 a 250 ms.

**Evidência 2 — Falhas no gateway de pagamento:**

Os logs apresentam mensagens de timeout aguardando respostas do `payment-gateway`, seguidas pela abertura do circuit breaker após cinco falhas.

**Evidência 3 — Sobrecarga da fila e queda nos pedidos:**

A fila chegou a 45 pedidos aguardando novas tentativas e depois apresentou overflow. Ao mesmo tempo, a quantidade de pedidos criados caiu de 42 para apenas 2.

### 4. Ação imediata

Minha primeira ação seria interromper o crescimento do incidente e reduzir o impacto nos clientes.

1. Acionar a equipe responsável pela aplicação e pelo serviço de pagamentos.
2. Verificar a saúde e a disponibilidade do `payment-gateway`.
3. Consultar os logs para identificar se houve alguma alteração recente na integração.
4. Se a versão V2 estiver relacionada ao problema, desativar a feature flag e retornar para a integração anterior.
5. Verificar a fila de pedidos, evitando novas tentativas excessivas e protegendo os pedidos que já estão aguardando processamento.
6. Monitorar o tempo de resposta, os erros 5xx e a quantidade de pedidos criados.

Não faria restart dos servidores como primeira medida, pois os logs apontam para falhas de comunicação com um serviço externo. Reiniciar a aplicação provavelmente não resolveria a causa.

### 5. Rollback necessário?

**Não necessariamente.**

Os dados apresentados indicam uma falha no serviço de pagamento, mas não comprovam que uma nova versão da aplicação provocou o incidente.

Antes de realizar rollback, verificaria se houve um deploy recente e se existe relação entre a alteração e o início dos erros.

Se for confirmado que uma nova versão causou o problema, faria rollback para a versão estável anterior. Caso contrário, priorizaria a mitigação da integração com o gateway, sem reverter alterações que não tenham relação com a falha.

### 6. Feature flag

Se a TechNova tivesse a flag `FF_PAYMENT_GATEWAY_V2=true`, seria possível desativar rapidamente a nova integração sem precisar realizar um novo deploy.

Ao alterar a flag para `false`, a aplicação poderia voltar a utilizar a integração anterior, desde que ela ainda estivesse disponível e funcionando corretamente.

Isso reduziria o tempo de resposta para mitigar o incidente e permitiria investigar a nova integração com mais segurança.

### 7. Prevenção

Para evitar que esse cenário aconteça novamente, a TechNova deveria implementar:

- **Timeouts adequados:** limitar o tempo de espera por respostas do gateway.
- **Circuit Breaker:** interromper temporariamente chamadas para serviços que apresentam falhas frequentes.
- **Retry com backoff exponencial:** realizar novas tentativas com intervalos progressivos e jitter, evitando sobrecarregar o serviço.
- **Fila com controle de capacidade:** configurar limites, monitoramento e mecanismos de backpressure para evitar overflow.
- **Feature Flags:** permitir desativar funcionalidades problemáticas sem precisar fazer um novo deploy.
- **Monitoramento e alertas:** acompanhar latência, erros 5xx, tamanho da fila e taxa de sucesso dos pedidos.
- **Canary Deploy:** liberar novas versões gradualmente antes de disponibilizá-las para todos os clientes.
- **Testes de resiliência:** simular indisponibilidade e lentidão do gateway para verificar como a aplicação reage.

---

## Parte 2 — Runbook

# Runbook: Indisponibilidade ou Lentidão no Gateway de Pagamento

## Trigger

Este runbook deve ser ativado quando ocorrerem as seguintes condições:

- ResponseTime acima de 1000 ms por mais de 5 minutos.
- Aumento anormal de erros HTTP 5xx.
- Timeouts frequentes nas chamadas ao `payment-gateway`.
- Circuit breaker aberto após falhas consecutivas.
- Crescimento excessivo da fila de pedidos ou rejeição de novas operações.

## Severidade: P1

O incidente afeta diretamente a criação de pedidos e o processamento de pagamentos, podendo causar perda de vendas e indisponibilidade de uma funcionalidade essencial.

## Diagnóstico (< 2 min)

**1. Verificar a saúde da aplicação:**

```bash
curl -s http://localhost:3000/health
```

O objetivo é verificar se a aplicação continua respondendo normalmente.

**2. Consultar os logs relacionados ao gateway:**

```bash
docker logs --since 10m technova-api 2>&1 | grep -Ei "payment-gateway|timeout|circuit breaker|queue overflow"
```

O objetivo é identificar timeouts, abertura do circuit breaker e problemas na fila.

**3. Verificar o consumo de recursos dos containers:**

```bash
docker stats --no-stream
```

O objetivo é identificar se existe algum problema de CPU ou memória que também possa estar contribuindo para a lentidão.

**4. Confirmar a causa provável:**

Verificar o status do serviço de pagamento, os registros de deploy recentes e as métricas de latência e erros.

Se a aplicação estiver saudável, mas as chamadas ao gateway apresentarem timeouts, a hipótese de falha externa ou na comunicação ganha força.

## Ação Imediata

1. Acionar o responsável pela aplicação e pela integração de pagamentos.
2. Verificar se o gateway está indisponível ou apresentando lentidão.
3. Interromper novas tentativas excessivas para evitar aumentar a sobrecarga.
4. Preservar os pedidos que já estão na fila, sem descartá-los.
5. Se uma nova versão estiver causando a falha, retornar para a versão estável anterior.
6. Acompanhar as métricas até que o serviço volte ao funcionamento normal.

Não executar restart ou rollback sem antes verificar a origem do problema.

## Ação via Feature Flag (se aplicável)

Se a integração V2 estiver relacionada ao incidente:

1. Acessar o sistema de gerenciamento de feature flags.
2. Localizar a flag `FF_PAYMENT_GATEWAY_V2`.
3. Alterar seu valor de `true` para `false`.
4. Confirmar que a aplicação voltou a utilizar a integração anterior.
5. Verificar se os erros e os tempos de resposta diminuíram.

Essa ação depende de a integração anterior estar disponível e de a aplicação permitir a alteração da flag em tempo de execução.

## Verificação

- [ ] A aplicação responde normalmente ao endpoint de saúde.
- [ ] O tempo de resposta voltou para a faixa esperada de 100 a 250 ms.
- [ ] A quantidade de erros HTTP 5xx diminuiu.
- [ ] O circuit breaker voltou a funcionar normalmente.
- [ ] A fila de pedidos parou de crescer e está sendo processada.
- [ ] A criação de pedidos voltou a apresentar números normais.
- [ ] Os pedidos pendentes foram preservados e não estão sendo processados em duplicidade.

## Escalação

Se o problema não for resolvido em até 10 minutos:

1. Acionar o líder técnico e o responsável pela infraestrutura.
2. Contatar a equipe responsável pelo `payment-gateway` ou o suporte do fornecedor.
3. Informar o impacto nos pedidos e apresentar os logs e métricas coletados.
4. Manter a equipe de negócio informada sobre a indisponibilidade.
5. Se necessário, manter a integração problemática desativada até que exista uma correção validada.

Após a resolução, registrar o incidente, documentar a causa raiz e definir ações para evitar que o problema aconteça novamente.

---

## Conclusão

O incidente demonstra a importância de monitorar não apenas a aplicação, mas também os serviços externos dos quais ela depende.

A utilização de AIOps permite identificar anomalias por meio da análise de métricas e logs, ajudando a equipe a agir antes que o impacto aumente.

Já as estratégias de rollback e feature flags permitem reduzir os riscos de mudanças em produção. Porém, é fundamental identificar a causa do problema antes de reverter uma versão, evitando ações desnecessárias que podem agravar o incidente.