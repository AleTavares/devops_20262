# Trabalho em Aula — Aula 11: Blue/Green e Canary

**Aluno:** FERNANDA TAVARES
**RA:** 4025109
**Data:** 01/12/2026

## Parte 1 — Escolhendo a Estratégia Certa

| Cenário | Estratégia | Argumento Principal |
|---------|:----------:|-------------------|
| A - API Pedidos | Canary | Mudança de alto risco no módulo de pagamento e SLA de 99.9%. Expor só uma fração do tráfego limita o estrago de um erro, e as métricas reais (erros, latência, pedidos concluídos) mostram o problema antes de atingir todos os clientes. |
| B - Dashboard | Recreate | Só 5 usuários internos, sem SLA e com janela fora do horário comercial. Recreate é o mais simples e barato, sem infraestrutura duplicada nem roteamento de tráfego. |
| C - Hotfix | Blue/Green | Bug que perde dados em 2% dos pedidos, fix pequeno e confiável. O Blue/Green troca 100% do tráfego de uma vez, corrige tudo rápido e mantém o ambiente antigo pronto para voltar com um clique. |

### Justificativas detalhadas

**Cenário A — Canary (3 argumentos)**
1. **Raio de impacto pequeno:** com refatoração de pagamento, um erro significa pedido perdido. No Canary, só 1% a 5% dos pedidos passa pela versão nova no começo.
2. **Validação com tráfego real:** o pico de 2000 req/min e os casos de borda de pagamento só aparecem em produção. Staging não reproduz isso.
3. **Rollback barato e sem janela:** os clientes são 24/7 e não há janela de manutenção. O Canary permite promover aos poucos e voltar sem derrubar o serviço, ajudando a cumprir o SLA (máximo de 8,76 h de downtime por ano).

**Cenário B — Recreate**
- O risco é baixo e o impacto de uma falha é pequeno. Há janela fora do horário comercial, então o downtime não afeta ninguém.
- Blue/Green e Canary custariam infraestrutura extra e complexidade sem benefício real para 10 req/min.

**Cenário C — Blue/Green**
- A confiança no fix é alta e a urgência é máxima. Esperar etapas de Canary prolongaria a perda de dados em 2% dos pedidos.
- Antes da troca, valida-se o ambiente "green" com smoke tests. Depois da troca, mantém-se o "blue" por alguns minutos para rollback instantâneo.
- Tempo de espera: validar o green em 2 a 5 minutos, trocar o tráfego e observar 10 a 15 minutos antes de desligar o blue.
- Alternativa aceitável: Canary acelerado (10% por 5 min, depois 50% por 5 min e 100%). Só vale se o fix mexer em algo sensível, e leva mais tempo.

## Parte 2 — Planejando o Rollout Canary

Release v2.0 da API de Pedidos: endpoint de cupons, refatoração do frete e Node.js 18 para 20.

| Etapa | % Canary | Duração de monitoramento | Métricas observadas | Threshold de rollback |
|:-----:|:--------:|:------------------------:|--------------------:|:--------------------:|
| 1 | 1% | 15 min | Taxa de erro 5xx, erros de inicialização, logs, uso de memória/CPU (Node 20) | 5xx > 1% ou qualquer crash/restart em loop |
| 2 | 10% | 30 min | Taxa de erro, latência p95/p99, erros no cálculo de frete, uso do endpoint de cupons | 5xx > 0,5%, p95 > 20% acima da versão atual |
| 3 | 50% | 1 h | Todas as anteriores, pedidos concluídos, falhas de pagamento, saturação de recursos e do banco | 5xx > 0,5%, queda de pedidos concluídos > 2%, p99 > 30% acima da linha de base |
| 4 | 100% | 2 h (pós-promoção) | Erros, latência, conversão de pedidos, alertas | Qualquer alerta crítico; manter a versão antiga disponível durante esse período |

### Discussão
- **Stickiness (habilitar? por quê):** sim. A mudança no cálculo de frete e o novo endpoint de cupons podem dar resultados diferentes entre versões. Sem stickiness, o mesmo usuário alternaria entre v1 e v2 durante uma compra e veria preços inconsistentes. Com stickiness, cada usuário tem uma experiência coerente na sessão.
- **Horário do rollout:** em horário de menor tráfego, mas com a equipe presente (por exemplo, manhã de terça a quinta). Menos usuários são afetados em caso de problema, e quem pode agir está disponível. Evitar sexta à tarde, madrugada e véspera de feriado ou data de pico de vendas.
- **Monitoramento humano vs automático:** o pipeline avalia as métricas e faz o rollback automático ao ultrapassar os limites. A promoção para a etapa seguinte (principalmente 10% para 50%) passa por aprovação humana, com revisão do painel de métricas.
- **Cenário em que eu NÃO automatizaria o rollback:** quando houver migração de banco que não volta atrás (alteração de schema ou dados já gravados no formato novo). Reverter sozinho pode corromper dados ou quebrar a versão antiga, então um humano decide. Também quando a métrica for ambígua ou ruidosa (queda de tráfego por causa de feriado, falso positivo) e quando o rollback automático causar mais dano que o problema.

### Outras perguntas
- **Requests em andamento com 50% de canary e rollback:** o balanceador deixa de enviar novas requisições ao canary (connection draining). As requisições em andamento terminam dentro de um tempo limite, e as novas vão para a versão estável. Sem esse cuidado, pedidos no meio do pagamento podem falhar, por isso o rollback deve ser gradual e esperar o drain.
- **Canary com 1% é útil?** Sim, como teste de fumaça com tráfego real: pega erros de inicialização, incompatibilidade do Node 20 e falhas graves sem expor muita gente. Em tráfego muito baixo, 1% gera poucas amostras e não é estatisticamente confiável.
- **Stickiness pode mascarar problemas?** Pode. Se um grupo fixo de usuários cair sempre no canary, os problemas ficam concentrados neles, e os demais não veem o bug. Isso também distorce as métricas, se esses usuários não forem representativos. Convém combinar com a análise da amostra e variar a seleção entre etapas.
