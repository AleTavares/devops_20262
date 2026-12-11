# **Trabalho em Aula — Aula 12: Rollback Strategies e AIOps**

**Aluno:** Luiza Carneiro Rolfsen  
**RA:** 6325257  
**Data:** 10/12/2026

## **Parte 1 — Análise de Cenário de Incidente**

### **1\. Severidade**

**P1 — Incidente crítico.**

A API apresenta degradação grave, com aumento contínuo do tempo de resposta e dos erros HTTP 5xx. A criação de pedidos caiu drasticamente e a fila de novas tentativas atingiu o limite, fazendo com que novos pedidos fossem rejeitados. Como a aplicação está afetando diretamente uma operação essencial do negócio, o incidente exige resposta imediata da equipe.

### **2\. Causa raiz provável**

A causa mais provável é uma falha ou degradação de comunicação com o serviço externo `payment-gateway`, que está demorando para responder e causando timeouts. As tentativas de comunicação aumentam a pressão sobre a aplicação, o circuit breaker é aberto e os pedidos passam a ser enfileirados para nova tentativa. Com o crescimento da fila até o limite, a aplicação começa a rejeitar novos pedidos.

O cenário pode estar relacionado a uma indisponibilidade do gateway, a uma alteração recente na integração ou a um problema de rede. Os dados apresentados apontam para o gateway como principal suspeito, mas não permitem afirmar qual desses fatores originou a falha.

### **3\. Evidências**

1. **Timeouts no payment-gateway:** os logs registram repetidamente `Timeout waiting for response from payment-gateway (5000ms)`, indicando que o serviço externo não responde dentro do limite esperado.  
2. **Circuit breaker aberto e fila crescendo:** o log informa que o circuit breaker foi aberto após cinco falhas e que os pedidos passaram a ser enfileirados. Depois, a fila atingiu o limite e começou a rejeitar novos pedidos.  
3. **Degradação das métricas da aplicação:** o tempo de resposta aumentou de aproximadamente 150 ms para 1200 ms, os erros 5xx chegaram a 30 e os pedidos criados caíram de 42 para 2\. A CPU subiu de 35% para 88%, enquanto a memória permaneceu praticamente estável, reforçando a hipótese de espera e sobrecarga associadas às chamadas externas.

### **4\. Ação imediata**

Eu seguiria esta ordem:

1. Declarar o incidente P1, acionar a equipe responsável pela API e comunicar as áreas envolvidas.  
2. Verificar se houve deploy ou alteração de configuração pouco antes do início da degradação.  
3. Conferir a saúde e a latência do `payment-gateway`, além do estado do circuit breaker e do tamanho da fila.  
4. Se a versão V2 do gateway estiver ativa e houver relação temporal com o incidente, desabilitar a feature flag `FF_PAYMENT_GATEWAY_V2` para retornar ao caminho estável.  
5. Controlar as tentativas automáticas para evitar uma tempestade de retries. Preservar os pedidos enfileirados e impedir novas tentativas agressivas enquanto o gateway estiver indisponível.  
6. Acompanhar o tempo de resposta, erros 5xx, taxa de pedidos criados e tamanho da fila após a mitigação.

Não reiniciaria a aplicação como primeira medida, pois os logs apontam para falha nas chamadas ao serviço externo. Um restart não corrige a indisponibilidade do gateway e pode aumentar a instabilidade ou prejudicar o processamento da fila.

### **5\. Rollback necessário?**

**Não necessariamente como primeira ação.**

As evidências apontam para problemas de comunicação com o `payment-gateway`, mas não comprovam que a última versão da aplicação seja a causa. Primeiro, tentaria mitigar o problema desabilitando a V2 pela feature flag, caso ela esteja relacionada ao incidente.

Se for confirmado que um deploy recente introduziu a falha e a desativação da flag não resolver o problema, faria rollback da aplicação para a última versão estável. O rollback deve ser acompanhado de um plano para preservar e reprocessar os pedidos pendentes sem duplicar cobranças ou pedidos.

### **6\. Feature flag**

Se a TechNova tivesse a flag `FF_PAYMENT_GATEWAY_V2=true`, seria possível desabilitar rapidamente a nova integração sem precisar realizar um novo deploy.

Ao alterar a flag para `false`, a aplicação poderia voltar a utilizar a integração anterior, desde que esse caminho ainda estivesse disponível e compatível. Isso reduziria o tempo de resposta ao incidente e permitiria testar se a V2 é a origem do problema.

A flag funciona como um mecanismo de mitigação rápida, mas não substitui o diagnóstico da causa raiz.

### **7\. Prevenção**

* Implementar monitoramento e alertas para latência do gateway, erros 5xx, tamanho da fila e taxa de pedidos criados.  
* Configurar timeouts adequados, circuit breaker e políticas de retry com limite e backoff exponencial, incluindo jitter.  
* Garantir que a fila tenha capacidade, alertas e política de tratamento de mensagens que não podem ser processadas.  
* Manter uma integração anterior ou caminho alternativo disponível quando possível.  
* Utilizar feature flags para liberar mudanças críticas gradualmente e permitir desativação rápida.  
* Executar testes de integração e testes de resiliência com simulação de lentidão e indisponibilidade do gateway.  
* Realizar deploys graduais e acompanhar as métricas após cada release.  
* Definir procedimentos de idempotência para evitar pedidos ou cobranças duplicadas durante novas tentativas.

## **Parte 2 — Runbook**

# **Runbook: Degradação da API por timeout no Payment Gateway**

## **Trigger**

Ativar este runbook quando ocorrer uma ou mais das seguintes condições:

* `ResponseTime` acima de 250 ms de forma sustentada ou com tendência de crescimento.  
* Aumento anormal de erros HTTP 5xx.  
* Queda significativa na quantidade de pedidos criados.  
* Logs de timeout no `payment-gateway`.  
* Circuit breaker aberto ou fila de pedidos próxima do limite.

No cenário apresentado, o tempo de resposta chegou a 1200 ms durante oito minutos, acompanhado pelo aumento de erros e rejeição de novos pedidos.

## **Severidade: P1**

O incidente afeta a criação de pedidos e pode causar perda de vendas. A fila atingiu o limite e a aplicação já está rejeitando novas solicitações.

## **Diagnóstico (\< 2 min)**

Os comandos abaixo são exemplos para um ambiente que utiliza AWS CloudWatch Logs. É necessário substituir os nomes de log group e serviços pelos valores reais do ambiente da TechNova.

1. **Consultar os logs recentes da aplicação:**

```
aws logs tail "/aws/technova/api" --since 10m --format short
```

3.   
   Procurar por mensagens de timeout do `payment-gateway`, abertura do circuit breaker, crescimento da fila e rejeição de pedidos.  
4. **Filtrar eventos relacionados ao gateway:**

```
aws logs filter-log-events \
  --log-group-name "/aws/technova/api" \
  --filter-pattern '"payment-gateway"'
```

6.   
   Verificar a frequência dos timeouts e se as falhas começaram após alguma alteração ou deploy.  
7. **Confirmar a causa provável:**  
   Consultar o dashboard de monitoramento e comparar `ResponseTime`, `Error5xx`, `OrdersCreated`, `CPU` e `MemoryUsage`. Verificar também a saúde do gateway externo e o estado da fila e do circuit breaker.  
   Se os timeouts do gateway coincidirem com o aumento da latência, dos erros e da queda de pedidos, a hipótese de falha na integração ganha força. Verificar o histórico de deploys para identificar possível relação com uma versão recente.

## **Ação Imediata**

1. Declarar o incidente P1 e acionar os responsáveis pela API e pela integração de pagamentos.  
2. Interromper a promoção de novas versões enquanto o incidente estiver ativo.  
3. Verificar a saúde do `payment-gateway` e confirmar se a falha é externa ou foi introduzida por uma alteração na aplicação.  
4. Se a V2 estiver ativa e houver indícios de relação com o incidente, desabilitar a flag `FF_PAYMENT_GATEWAY_V2`.  
5. Reduzir ou suspender temporariamente as tentativas automáticas que estejam sobrecarregando o gateway, respeitando a política de processamento dos pedidos.  
6. Preservar as mensagens da fila e evitar descartá-las. Não limpar a fila sem verificar o estado dos pedidos e pagamentos.  
7. Monitorar a recuperação antes de liberar o processamento acumulado. Reprocessar os pedidos de forma controlada, com idempotência para evitar duplicidade.

## **Ação via Feature Flag (se aplicável)**

Se a feature flag `FF_PAYMENT_GATEWAY_V2` estiver habilitada e a V2 for suspeita:

1. Alterar `FF_PAYMENT_GATEWAY_V2` de `true` para `false` no sistema de gerenciamento de flags.  
2. Confirmar que a aplicação passou a utilizar a integração anterior.  
3. Verificar se novas chamadas ao gateway voltaram a responder normalmente.  
4. Acompanhar latência, erros 5xx, pedidos criados e tamanho da fila.

A alteração da flag depende de a aplicação já estar preparada para utilizar o caminho anterior. Não se deve presumir que a flag, sozinha, resolva uma indisponibilidade geral do serviço externo.

## **Verificação**

* O tempo de resposta está retornando à faixa esperada de 100 a 250 ms.  
* A taxa de erros HTTP 5xx diminuiu e voltou ao nível normal.  
* A quantidade de pedidos criados voltou a crescer.  
* O circuit breaker está permitindo chamadas conforme a política de recuperação.  
* A fila parou de crescer e está sendo processada de forma controlada.  
* Não há pedidos ou cobranças duplicadas após o reprocessamento.  
* A equipe confirmou a estabilidade antes de encerrar o incidente.

## **Escalação**

* **Imediatamente:** acionar o responsável técnico pela API, a equipe DevOps/SRE e o responsável pela integração de pagamentos.  
* **Se não houver melhora em 5 minutos:** escalar para a liderança técnica e envolver o fornecedor ou equipe responsável pelo `payment-gateway`.  
* **Se houver risco de perda, duplicidade ou inconsistência de pedidos e pagamentos:** envolver também a equipe responsável pelo banco de dados e a área de negócio.

Manter atualizações periódicas para as equipes envolvidas até a recuperação completa do serviço e registrar a linha do tempo do incidente para análise posterior.

## **Conclusão**

O incidente indica uma provável degradação na comunicação com o `payment-gateway`, que provocou aumento da latência, abertura do circuit breaker, crescimento da fila e rejeição de novos pedidos. A resposta inicial deve priorizar a mitigação e a preservação dos pedidos, utilizando a feature flag quando aplicável. O rollback da aplicação só deve ser realizado quando houver evidências de que uma alteração recente causou o problema ou quando outras medidas de mitigação não forem suficientes.

