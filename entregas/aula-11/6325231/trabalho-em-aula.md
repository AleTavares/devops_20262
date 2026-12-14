# Trabalho em Aula — Aula 11: Blue/Green e Canary

**Aluno:** Andreyh Rodrigues de Souza
**RA:** 6325231
**Data:** Aula 11 (entregue em 10/12/2026)

## Parte 1 — Escolhendo a Estratégia Certa

| Cenário | Estratégia | Argumento Principal |
|---------|:----------:|-------------------|
| A - API Pedidos | **Canary** | Mudança de **alto risco** (pagamento) sem janela de manutenção: o Canary limita o impacto de um bug a uma pequena % de pedidos enquanto mede erros reais, em vez de expor 100% dos clientes de uma vez |
| B - Dashboard | **Recreate** | Risco baixo, 5 usuários internos, sem SLA e com janela fora do horário comercial: o downtime de segundos não afeta ninguém, e Blue/Green ou Canary seriam custo e complexidade sem benefício |
| C - Hotfix | **Blue/Green** (com etapas curtas) | Bug **ativo** perdendo dados em 2% dos pedidos: cada minuto de Canary lento significa mais pedidos perdidos. O Blue/Green troca 100% do tráfego de uma vez, depois de um smoke test no ambiente green, e mantém o blue pronto para rollback instantâneo |

**Argumentos do Cenário A (Canary):**
1. **Raio de impacto limitado:** com 5% do tráfego no canary, um erro no pagamento atinge ~25 req/min, e não 500. No Blue/Green, o bug vai para 100% no momento da troca.
2. **Validação com tráfego real:** a refatoração de pagamento depende de combinações (cartões, cupons, gateways) que testes não cobrem por completo; só a produção revela.
3. **Rollback automático por métrica:** alarmes de taxa de erro e de pedidos com falha retiram o canary sozinhos, em segundos, sem esperar alguém perceber.
4. **SLA de 99,9% sem downtime e sem janela:** a troca é gradual, pelo peso do load balancer, sem interrupção.
5. **Custo menor que o Blue/Green:** não precisa dobrar toda a frota, só algumas instâncias canary.

**Cenário B:** Recreate fora do horário comercial (ou Rolling, se já houver 2 instâncias). Se a nova feature de relatórios quebrar, o impacto é só interno e o rollback é redeployar a tag anterior.

**Cenário C — tempo em cada etapa:**
- **Blue/Green:** subir o green com o fix (~2–3 min); smoke test automatizado e um pedido de teste (~2 min); trocar 100% do tráfego; observar 10–15 min com o blue ainda de pé para rollback instantâneo; desligar o blue depois de ~1 h estável.
- **Canary (se a equipe preferir):** usar etapas **comprimidas**, como 10% por 2–3 min → 50% por 3 min → 100%. Isso é aceitável porque a confiança no fix é alta, e o "risco de não fazer" (perda de dados contínua) é maior que o risco da mudança.
- Depois do deploy, reprocessar ou recuperar os 2% de pedidos afetados.

## Parte 2 — Planejando o Rollout Canary

Release **v2.0** da API de Pedidos (cupons + refatoração de frete + Node 18 → 20). Linha de base = métricas da versão estável (v1) no mesmo período.

| Etapa | % Canary | Duração de monitoramento | Métricas observadas | Threshold de rollback |
|:-----:|:--------:|:------------------------:|--------------------:|:--------------------:|
| 1 | 5% | 30 min | Taxa de 5xx, latência p95/p99, erros de inicialização do Node 20 (crash/restart), uso de memória/CPU | 5xx > 1% **ou** p99 > 2× a linha de base **ou** qualquer crash loop |
| 2 | 25% | 1 h | As anteriores + taxa de pedidos concluídos, erros no endpoint `/cupons`, divergência do valor de frete entre v1 e v2 (amostragem) | 5xx > 0,5% **ou** pedidos concluídos −5% vs. v1 **ou** divergência de frete > 0,1% |
| 3 | 50% | 2 h (cobrindo um pico de tráfego) | As anteriores + latência sob pico (2000 req/min), conexões com o banco, saturação | p95 > linha de base + 20% **ou** 5xx > 0,5% **ou** pool do banco > 80% |
| 4 | 100% | 24 h (v1 mantida desligada, mas pronta para rollback) | Todas, mais métricas de negócio do dia: receita, uso de cupons, reclamações no suporte | Qualquer alarme crítico → voltar para v1; depois de 24 h estável, descomissionar a v1 |

### Discussão
- **Stickiness (habilitar? por quê):** **sim**, com duração limitada (ex.: 1 h). O fluxo de pedido tem vários passos (carrinho → cupom → frete → pagamento): se requisições do mesmo cliente alternarem entre v1 e v2, ele pode ver um cupom aplicado e depois não, ou um frete calculado diferente no meio da compra. Além disso, a sessão fica consistente para análise.
  - **Risco:** a stickiness pode **mascarar** problemas. Se o bug só aparece para um perfil de cliente (região, tipo de cupom) que caiu inteiro na v1, os 5% do canary nunca o encontram. Mitigação: distribuir o canary de forma aleatória e representativa, monitorar métricas **segmentadas** (região, tipo de cupom) e não depender só do agregado.
- **Horário do rollout:** iniciar em **horário comercial de baixo/médio tráfego**, por exemplo terça a quinta, às 10h. Há tráfego suficiente para as métricas serem significativas e a equipe inteira está disponível para reagir. Evitar sextas, véspera de feriado e madrugada (pouco tráfego para validar e ninguém de plantão), e evitar começar no pico. A etapa 3 deve cobrir um pico de propósito.
- **Monitoramento humano vs automático:**
  - o **rollback deve ser automático**: alarmes de métricas técnicas (5xx, latência, crash) removem o canary sem esperar ninguém, porque a máquina reage em segundos;
  - o **avanço** entre etapas pode ser automático nas etapas iniciais, mas a passagem para 50% e 100% de uma release grande (com pagamento e frete) deve ter **aprovação humana**, olhando também métricas de negócio que não têm threshold simples.
- **Rollback com o canary a 50%:** o load balancer zera o peso do target group canary, e as **novas** requisições vão todas para a v1. As requisições **em andamento** na v2 terminam graças ao *connection draining* (deregistration delay, ex.: 30 s), em vez de serem cortadas. Pedidos que a v2 já gravou continuam no banco, por isso as migrações precisam ser retrocompatíveis, para a v1 conseguir ler o que a v2 escreveu.
- **Canary com 1% é útil?** Sim, quando o tráfego é alto (1% de 2000 req/min = 20 req/min, o suficiente para detectar crash ou erro grosseiro) e a mudança é arriscada em infraestrutura (como a troca do Node 18 → 20). Pega falhas "óbvias" com impacto mínimo. Com tráfego baixo, 1% não gera amostra estatística e só atrasa.
- **Cenário em que eu NÃO automatizaria o rollback:**
  - quando a nova versão já fez **migração de dados irreversível** ou escreveu num formato que a v1 não entende: voltar automaticamente corromperia dados, e é melhor corrigir para frente;
  - quando a métrica é ruidosa ou sazonal (Black Friday, campanha de marketing), e o "anômalo" pode ser o tráfego, não o código;
  - quando o rollback também traria de volta o bug grave que o deploy corrigiu (o hotfix do Cenário C).

  Nesses casos, o alarme **avisa e pausa** o rollout, e um humano decide.
