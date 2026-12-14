# **Trabalho em Aula — Aula 11: Blue/Green e Canary**

**Aluno:** Luiza Carneiro Rolfsen  
**RA:** 6325257  
**Data:** 10/12/2026

## **Parte 1 — Escolhendo a Estratégia Certa**

### **Decisões por cenário**

| Cenário | Estratégia | Argumento Principal |
| ----- | ----- | ----- |
| A \- API de Pedidos | Canary | A refatoração do módulo de pagamento apresenta alto risco e a API precisa permanecer disponível 24/7. O Canary permite liberar a mudança gradualmente, observar o comportamento com uma parcela pequena do tráfego e interromper o rollout caso sejam identificados erros. |
| B \- Dashboard | Recreate | O painel é utilizado por apenas cinco funcionários, não possui SLA formal e pode ser atualizado fora do horário comercial. Uma pequena indisponibilidade é aceitável, tornando o Recreate uma opção simples e de menor custo. |
| C \- Hotfix | Blue/Green | O bug está causando perda de dados e exige correção urgente. O Blue/Green permite preparar e validar a versão corrigida em paralelo e, após os testes, direcionar o tráfego para ela rapidamente. Se houver falha, é possível retornar o tráfego para a versão anterior. |

### **Justificativas detalhadas**

**Cenário A — API de Pedidos: Canary**

1. **Reduz o risco:** a nova versão começa recebendo apenas uma pequena porcentagem das requisições, limitando o impacto de possíveis erros no módulo de pagamento.  
2. **Permite validar em produção:** é possível observar erros, latência e indicadores relacionados aos pedidos antes de liberar a versão para todos os clientes.  
3. **Facilita a interrupção do rollout:** se os indicadores piorarem, o tráfego pode ser direcionado novamente para a versão estável, sem concluir a implantação.

O Canary é adequado porque a mudança é crítica e não existe janela de manutenção. É importante monitorar também a integridade das transações e a compatibilidade entre as versões e o banco de dados.

**Cenário B — Dashboard Administrativo: Recreate**

O Recreate é suficiente porque o sistema tem poucos usuários, baixo risco e pode ficar indisponível fora do horário comercial. Essa estratégia também evita o custo de manter duas versões simultaneamente, como seria necessário no Blue/Green. Antes da atualização, é importante validar a nova versão e garantir que exista uma forma de retornar à versão anterior.

**Cenário C — Hotfix crítico: Blue/Green**

O problema está causando perda de dados, portanto é importante interromper o impacto o mais rápido possível. Com Blue/Green, a versão corrigida pode ser preparada e testada em paralelo, permitindo uma troca rápida do tráfego após a validação. O ambiente anterior permanece disponível para retorno caso a correção apresente problemas.

Como a correção é pequena e já foi identificada, a troca pode ser feita rapidamente após testes essenciais. Não seria adequado manter um rollout gradual por muito tempo enquanto o bug continua afetando os pedidos.

## **Parte 2 — Planejando o Rollout Canary**

### **Plano de rollout da API de Pedidos v2.0**

| Etapa | % Canary | Duração de monitoramento | Métricas observadas | Threshold de rollback |
| ----- | ----- | ----- | ----- | ----- |
| 1 | 1% | 10 minutos | Taxa de erros HTTP 5xx, latência p95, erros no cálculo de frete e cupons. | Reverter se a taxa de erros superar 1% ou se ocorrer qualquer erro crítico de cálculo ou processamento de pedido. |
| 2 | 10% | 15 minutos | Taxa de erros, latência p95/p99, uso de CPU e memória, falhas de aplicação e métricas de pedidos. | Reverter se os erros ficarem acima de 1% por 5 minutos ou se a latência p95 aumentar mais de 20% em relação à versão estável. |
| 3 | 50% | 30 minutos | Todas as métricas anteriores, além de sucesso no pagamento, cálculo de frete, aplicação de cupons e integridade dos pedidos. | Reverter diante de aumento sustentado de erros, degradação superior a 20% na latência p95 ou qualquer evidência de pedido ou cobrança incorreta. |
| 4 | 100% | 30 minutos | Taxa de erros, latência, disponibilidade, consumo de recursos e indicadores de negócio, comparados à linha de base. | Interromper a promoção ou iniciar rollback se os limites anteriores forem ultrapassados ou houver falha crítica. |

Os limites são valores iniciais sugeridos e devem ser ajustados com base na linha de base da API e nos objetivos de serviço. Erros que possam causar cobrança incorreta, perda de pedidos ou inconsistência de dados devem provocar interrupção imediata, independentemente da porcentagem de tráfego.

### **Perguntas adicionais**

**1\. Stickiness: devem habilitar stickiness? Por quê?**

A princípio, não habilitaria stickiness. O objetivo do Canary é distribuir uma porcentagem controlada das requisições para a nova versão e comparar seu comportamento com a versão estável. A afinidade de sessão pode fazer com que determinados usuários permaneçam sempre na mesma versão, reduzindo a distribuição representativa do tráfego e dificultando a comparação.

A stickiness só deve ser habilitada se a aplicação depender de sessões armazenadas localmente em cada instância. O ideal é manter as sessões em um armazenamento compartilhado, permitindo que as requisições sejam direcionadas entre versões sem perda de estado.

**2\. Horário do rollout: qual o melhor horário para iniciar o Canary? Por quê?**

O ideal é iniciar em um período de menor tráfego, mas com a equipe responsável disponível para acompanhar a implantação. Assim, há menos usuários potencialmente afetados e tempo para analisar métricas, corrigir problemas ou executar rollback.

Como a API atende clientes 24/7, não existe uma janela sem usuários. Portanto, o horário deve ser escolhido com base no histórico de menor volume de requisições, sem deixar de considerar a disponibilidade da equipe de plantão.

**3\. Quem monitora: o pipeline decide sozinho ou alguém humano aprova cada etapa?**

A melhor opção é combinar monitoramento automático com aprovação humana.

O pipeline deve acompanhar métricas e interromper automaticamente o rollout ou executar rollback quando limites críticos forem ultrapassados. A promoção para etapas maiores, principalmente de 50% para 100%, deve exigir aprovação de uma pessoa responsável durante as primeiras implantações dessa versão.

Dessa forma, a automação permite reagir rapidamente a falhas, enquanto a revisão humana ajuda a avaliar situações que dependem de contexto de negócio.

**4\. Se o Canary estiver com 50% e precisar de rollback, o que acontece com os requests em andamento?**

As novas requisições devem ser direcionadas para a versão estável, interrompendo o envio de tráfego para o Canary. As requisições que já estão em andamento podem receber um período para terminar, por meio de um encerramento gradual (*connection draining*), evitando interrupções desnecessárias.

Se a instância Canary for encerrada imediatamente, algumas requisições em andamento poderão falhar. Por isso, a aplicação deve tratar erros, utilizar timeouts adequados e, quando possível, garantir operações idempotentes para evitar duplicidade em tentativas de reenvio.

Também é importante garantir que as duas versões sejam compatíveis com o banco de dados durante o período de convivência, pois o rollback da aplicação não desfaz automaticamente alterações já realizadas nos dados.

## **Discussão com a turma**

**1\. Canary com 1% é útil? Quando faz sentido?**

Sim. Uma primeira etapa de 1% é útil quando a mudança apresenta risco elevado, quando a aplicação possui grande volume de tráfego ou quando é importante observar o comportamento inicial com impacto limitado. Mesmo uma pequena porcentagem pode gerar uma quantidade suficiente de requisições para identificar falhas.

**2\. Stickiness pode mascarar problemas?**

Sim. Se os usuários permanecerem fixos em uma versão, determinados comportamentos ou problemas podem ficar restritos a um grupo de usuários. Isso pode dificultar a identificação de falhas que dependem de sessões ou perfis específicos. Por isso, é importante analisar métricas segmentadas e garantir que a amostra de tráfego seja representativa.

**3\. Monitoramento humano vs. automático: em que situações você NÃO automatizaria o rollback?**

Eu não deixaria o rollback totalmente automático quando os indicadores forem ambíguos, quando houver suspeita de corrupção de dados ou quando a reversão puder causar um problema ainda maior, como incompatibilidade de banco de dados. Nesses casos, a equipe responsável deve avaliar o impacto e decidir a ação adequada.

Isso não impede que o pipeline pause automaticamente a promoção da versão ao detectar uma anomalia. A decisão de reverter pode exigir avaliação humana quando houver risco de efeitos irreversíveis.

## **Conclusão**

A escolha entre Blue/Green e Canary depende do risco da mudança, da criticidade da aplicação e da necessidade de disponibilidade. O Canary é adequado para liberar alterações gradualmente e observar seu impacto. O Blue/Green permite uma troca rápida entre versões e facilita o retorno à versão anterior. Em qualquer estratégia, monitoramento, testes, compatibilidade de dados e planejamento de rollback são fundamentais.

