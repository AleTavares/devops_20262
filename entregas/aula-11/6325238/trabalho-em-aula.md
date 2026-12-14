# Trabalho em Aula — Aula 11: Blue/Green e Canary

**Aluno:** Yuri Sanches  
**RA:** 6325238  
**Data:** 10/12/2026

## Parte 1 — Escolhendo a Estratégia Certa

### 1. Estratégia para cada cenário

| Cenário | Estratégia | Argumento Principal |
|---------|:----------:|-------------------|
| A - API Pedidos | Canary | Permite liberar a nova versão gradualmente, começando com uma pequena porcentagem do tráfego. Como a mudança envolve o módulo de pagamento e possui alto risco, é importante observar os resultados antes de liberar para todos os clientes. |
| B - Dashboard | Recreate | Como é utilizado por apenas cinco funcionários, não existe SLA formal e há uma janela de manutenção fora do horário comercial, uma pequena indisponibilidade é aceitável. É uma opção mais simples e econômica. |
| C - Hotfix | Blue-Green | Permite preparar a versão corrigida em um ambiente separado e redirecionar o tráfego rapidamente após validar seu funcionamento. Como existe perda de dados em produção, a prioridade é interromper o problema com segurança. |

### 2. Justificativas técnicas

**Cenário A — API de Pedidos**

A estratégia Canary é a mais adequada por três motivos:

1. **Redução de riscos:** a nova versão começa atendendo uma pequena parte dos usuários, limitando o impacto caso exista algum erro.
2. **Monitoramento gradual:** permite acompanhar erros, latência e falhas no processamento de pagamentos antes de aumentar o tráfego.
3. **Rollback controlado:** se as métricas ultrapassarem os limites definidos, é possível interromper o rollout e direcionar o tráfego novamente para a versão anterior.

**Cenário B — Dashboard Administrativo**

A estratégia Recreate é suficiente porque a aplicação possui poucos usuários e pode ser atualizada fora do horário comercial. Manter duas versões simultaneamente com Blue-Green ou controlar porcentagens de tráfego com Canary aumentaria a complexidade sem trazer um benefício proporcional ao risco.

**Cenário C — Hotfix crítico**

A estratégia Blue-Green permite preparar a correção em outro ambiente e realizar a troca de tráfego assim que os testes forem aprovados. Como cada minuto de espera pode causar perda de dados, o processo deve ser rápido.

Antes da troca, é necessário validar a correção e garantir que a versão nova seja compatível com o banco de dados. O ambiente antigo deve permanecer disponível para facilitar o retorno caso apareça algum problema.

---

## Parte 2 — Planejando o Rollout Canary

### 1. Plano de rollout da API de Pedidos v2.0

| Etapa | % Canary | Duração de monitoramento | Métricas observadas | Threshold de rollback |
|:-----:|:--------:|:------------------------:|--------------------:|:--------------------:|
| 1 | 1% | 15 minutos | Taxa de erros HTTP 5xx, latência, erros no cálculo de frete e falhas nos cupons. | Rollback se erros 5xx ultrapassarem 1% ou houver falha crítica de pagamento. |
| 2 | 10% | 30 minutos | Taxa de erros, latência P95, sucesso dos pedidos, cálculo de frete e funcionamento dos cupons. | Rollback se erros 5xx ultrapassarem 1% ou a taxa de sucesso dos pedidos cair mais de 2 pontos percentuais em relação à versão anterior. |
| 3 | 50% | 60 minutos | Latência P95 e P99, erros HTTP 5xx, pedidos concluídos, falhas de pagamento e consumo de CPU e memória. | Rollback se erros 5xx ultrapassarem 1%, a latência P95 aumentar mais de 20% ou houver falhas críticas nos pedidos. |
| 4 | 100% | 120 minutos | Taxa de sucesso dos pedidos, erros, latência, cupons, frete e estabilidade dos servidores. | Reverter a versão se os indicadores ultrapassarem os limites definidos ou ocorrer perda de pedidos. |

Os limites devem ser comparados com a versão estável anterior e com os indicadores normais da aplicação. A promoção para a próxima etapa só acontece quando as métricas estiverem dentro dos limites estabelecidos.

### 2. Stickiness: devemos habilitar?

Sim, inicialmente podemos habilitar stickiness para manter o mesmo usuário associado à mesma versão durante sua sessão.

Isso ajuda a evitar que um usuário comece uma operação em uma versão e continue em outra, o que poderia causar inconsistências.

Porém, a stickiness pode mascarar problemas, pois determinados usuários podem permanecer sempre na versão Canary. Por isso, é importante monitorar os resultados por versão e também realizar testes com diferentes usuários e cenários.

### 3. Qual o melhor horário para iniciar o Canary?

O melhor horário é durante um período de menor tráfego, mas em que a equipe técnica esteja disponível para acompanhar o rollout.

Assim, caso aconteça algum problema, a equipe poderá investigar e executar o rollback rapidamente. Não é recomendado iniciar uma mudança crítica durante a madrugada se não houver alguém responsável pelo monitoramento.

### 4. Quem monitora: pipeline ou pessoa?

O ideal é utilizar os dois.

O pipeline deve monitorar automaticamente as métricas e interromper o rollout ou executar rollback quando os limites críticos forem ultrapassados.

Uma pessoa da equipe deve acompanhar as etapas e aprovar manualmente o avanço para porcentagens maiores, principalmente nas mudanças críticas, como pagamentos e banco de dados.

### 5. O que acontece com os requests em andamento durante o rollback?

Quando o Canary está em 50% e acontece um rollback, o tráfego de novas requisições deve voltar para a versão estável anterior.

As requisições que já estão em andamento na versão nova podem terminar normalmente, se for seguro, ou falhar caso o ambiente seja encerrado imediatamente.

Por isso, é importante utilizar um período de encerramento gradual (*graceful shutdown*), permitindo que as requisições em andamento sejam concluídas antes de desligar a versão com problema.

Também é necessário garantir que as operações sejam seguras contra duplicidade, principalmente nos pedidos e pagamentos.

---

## Discussão com a Turma

### 1. Canary com 1% é útil?

Sim. Uma primeira etapa de 1% é útil quando a mudança apresenta risco elevado, como alterações no pagamento ou em funcionalidades utilizadas por muitos clientes.

Mesmo que seja uma porcentagem pequena, ela permite identificar erros antes de expor uma quantidade maior de usuários à nova versão. Porém, é necessário ter volume suficiente de requisições para que as métricas sejam representativas.

### 2. Stickiness pode mascarar problemas?

Sim. Se os usuários permanecerem sempre associados à mesma versão, alguns problemas podem atingir apenas determinados grupos e não aparecer nas métricas gerais.

Por isso, é importante analisar os indicadores separadamente para a versão antiga e a versão Canary, além de testar diferentes perfis de usuários.

### 3. Monitoramento humano vs automático

O monitoramento automático é importante para identificar problemas rapidamente e reagir sem depender de uma pessoa perceber o erro.

Entretanto, o acompanhamento humano continua necessário para analisar situações mais complexas e evitar decisões incorretas do sistema.

**Eu não automatizaria completamente o rollback** em situações que envolvam alterações irreversíveis no banco de dados, migrações de estrutura ou operações financeiras que precisem de análise humana. Nesses casos, o sistema pode interromper o rollout e solicitar uma aprovação técnica antes de executar uma ação mais crítica.

---

## Conclusão

A escolha entre Blue-Green e Canary depende do risco da mudança, da quantidade de usuários e da disponibilidade exigida pela aplicação.

Para a API de Pedidos, Canary oferece maior controle por permitir uma liberação gradual e monitorada. Para o Dashboard, Recreate é suficiente devido ao baixo risco e à possibilidade de manutenção programada. Já para um hotfix crítico, Blue-Green permite uma troca rápida entre versões após a validação da correção.

Na TechNova, o ideal é combinar automação, monitoramento e aprovação humana nas mudanças mais importantes, garantindo segurança sem aumentar desnecessariamente os custos de infraestrutura.