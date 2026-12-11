# Trabalho em Aula — Aula 11: Blue/Green e Canary

**Aluno:** Matheus Maciel de Paula
**RA:** 6325065
**Data:** 22/10/2026

## Parte 1 — Escolhendo a Estratégia Certa

| Cenário | Estratégia | Argumento Principal |
|---------|:----------:|-------------------|
| A - API Pedidos | **Canary** | Mudança de alto risco no pagamento: o canary limita o raio de impacto a uma pequena % dos pedidos e permite comparar métricas da versão nova com a estável antes de expor todo mundo. |
| B - Dashboard | **Recreate** (ou Blue/Green simples) | Sem SLA, 5 usuários internos e janela fora do horário comercial: alguns segundos de downtime não afetam ninguém e não vale pagar infra extra nem montar canary. |
| C - Hotfix | **Blue/Green** (com canary curto opcional) | Urgência máxima e alta confiança no fix: cada minuto com a versão atual perde dados de 2% dos pedidos. O Blue/Green troca 100% do tráfego de uma vez, com rollback instantâneo para o ambiente antigo se algo der errado. |

**Cenário A — 3 argumentos para Canary:**
1. **Raio de impacto limitado:** com 5% do tráfego no canary, um bug no pagamento afeta ~25 req/min em vez de 500. No Blue/Green, um bug que só aparece com tráfego real afeta 100% dos clientes no momento da troca.
2. **Validação com tráfego real e comparação direta:** erros de pagamento costumam aparecer só em casos específicos (cartões, bandeiras, valores). O canary mede taxa de erro, latência e pedidos concluídos da versão nova contra a estável, ao mesmo tempo e com o mesmo tipo de tráfego.
3. **Rollback automático por métrica sem violar o SLA:** se o erro do canary passar do threshold, o peso volta para 0% em segundos, e apenas uma fração mínima de requisições foi afetada, preservando o orçamento de 8,76 h/ano. Também não exige duplicar 100% da infra como o Blue/Green.

**Cenário B:** Recreate fora do horário comercial é a opção mais barata e simples. O risco é baixo (erro não afeta clientes) e um rollback em Recreate leva poucos minutos, o que é aceitável. Se a infra já tiver Blue/Green pronto pelo pipeline, também serve, mas não justifica criar.

**Cenário C — quanto tempo esperar em cada etapa:** aqui a demora custa mais do que o risco do fix. Eu faria Blue/Green: subir o *green* com o fix, rodar o smoke test/health check (~1–2 min) e trocar **100% do tráfego**, mantendo o *blue* ligado por ~30 min para rollback instantâneo. Se o pipeline só tiver canary, faria um canary **acelerado**: 10% por ~2–3 min (confirmar que o erro de perda de dados some e que não há 5xx novo) e depois 100%. As etapas longas de 15–30 min de um canary normal deixariam o bug ativo por mais de uma hora, perdendo pedidos o tempo todo.

## Parte 2 — Planejando o Rollout Canary

Release v2.0 da API de Pedidos: cupons + refatoração do frete + Node 18 → 20. São mudanças diferentes juntas, então o rollout começa bem pequeno.

| Etapa | % Canary | Duração de monitoramento | Métricas observadas | Threshold de rollback |
|:-----:|:--------:|:------------------------:|--------------------:|:--------------------:|
| 1 | 5% | 30 min | Taxa de erro 5xx, latência p95/p99, crashes/restarts do container (Node 20), memória e CPU | 5xx > 1% **ou** acima de 2x a versão estável; p99 > 1000 ms; qualquer restart/crash |
| 2 | 25% | 30 min | As anteriores + pedidos criados/min, taxa de sucesso do pagamento, valor médio de frete calculado vs estável | 5xx > 1%; p95 > 20% acima do estável; queda > 5% em pedidos concluídos; diferença no frete médio > 5% |
| 3 | 50% | 1 h (pegando horário de mais movimento) | Todas as anteriores + uso de cupons (erros em `/coupons`), conexões com o banco, latência do gateway de pagamento | 5xx > 0,5%; p95 > 20% acima do estável; erro em cupons > 2%; esgotamento do pool de conexões |
| 4 | 100% | 24 h com a versão antiga pronta para voltar | Todas, comparadas com a baseline da semana anterior no mesmo horário | Qualquer violação dos thresholds acima ou do SLO → voltar para a v1 (imagem anterior mantida) |

**Perguntas adicionais:**

1. **Stickiness:** sim, habilitaria. A release tem cupons e novo cálculo de frete: se o mesmo cliente cair na v2 ao aplicar o cupom e na v1 ao finalizar, ele vê preços diferentes no mesmo carrinho. A stickiness (cookie de sessão no ALB) mantém a experiência consistente e facilita investigar um erro ("o cliente X estava no canary"). Mas a % e a escolha dos usuários precisam ser **aleatórias**, para o canary representar todos os perfis.
2. **Horário do rollout:** começar em dia útil, **no início da manhã ou depois do pico** (ex.: terça a quinta, 10h), com o time todo disponível e tráfego suficiente para gerar métricas significativas. Nunca sexta à tarde, de madrugada sem plantão ou em período de promoção.
3. **Quem monitora:** **os dois**. O pipeline avalia as métricas automaticamente e faz **rollback automático** se um threshold for violado, porque é mais rápido que um humano. Já o **avanço** entre etapas, nas primeiras releases e em mudanças de pagamento, precisa de aprovação humana (environment com revisor). Com o tempo e a confiança, os avanços também podem ser automatizados.
4. **Rollback com 50%:** o LB tira o peso do target group do canary (volta 100% para a v1), mas com **connection draining / deregistration delay** (ex.: 30–60 s): as requisições já em andamento na v2 terminam normalmente e só as novas vão para a v1. Pedidos no meio do fluxo podem precisar de retry. Por isso as operações de pedido devem ser **idempotentes**, e o banco precisa continuar compatível com as duas versões (migração *expand/contract*), senão a v1 não consegue ler o que a v2 gravou.

### Discussão
- **Stickiness (habilitar? por quê):** habilitar, pela consistência do carrinho/cupom/frete descrita acima. Mas ela **pode mascarar problemas**: os usuários fixos na v1 nunca veem o bug e, se o problema acontece só com um perfil (por exemplo, quem usa cupom de um tipo específico) e por acaso poucos desses caíram no canary, a métrica geral parece boa. Para compensar: distribuição aleatória, métricas segmentadas por endpoint e funcionalidade (não só a média geral) e tempo suficiente em cada etapa. Canary com 1% faz sentido quando o tráfego é muito alto (1% de 2000 req/min ainda gera dados) e o risco é alto, ou como "canary de fumaça" para pegar crash imediato.
- **Monitoramento humano vs automático:** o automático é melhor para sinais claros e rápidos (5xx, latência, crash), porque reage em segundos, 24 h por dia e sem cansaço. O humano é melhor para sinais de negócio e para ambiguidades (o frete ficou 3% mais caro: é bug ou é a regra nova?). Na prática: rollback automático para métricas técnicas e aprovação humana para promover a próxima etapa.
- **Cenário em que eu NÃO automatizaria o rollback:** quando a versão nova roda uma **migração de banco que não é reversível** (coluna removida ou formato de dados alterado): voltar automaticamente para a v1 pode quebrar tudo ou corromper dados, então um humano precisa decidir. Também não automatizaria quando a causa provável é **externa** (gateway de pagamento fora, como no cenário da aula 12): o rollback não resolve e ainda adiciona risco. E quando há poucos dados (madrugada, 1%), um pico pontual de erro pode disparar falsos rollbacks.
