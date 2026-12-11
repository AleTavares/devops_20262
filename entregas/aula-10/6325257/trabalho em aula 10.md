# **Trabalho em Aula — Aula 10: GitOps e Estratégias de Deploy**

**Aluno:** Luiza Carneiro Rolfsen  
**RA:** 6325257  
**Data:** 10/12/2026

## **Parte 1 — Proteções GitOps**

### **1\. Proteções antes do merge**

| \# | Proteção | Como implementar |
| ----- | ----- | ----- |
| 1 | Proteção de branch | Configurar regras na branch `main`, exigindo Pull Request e impedindo pushes diretos. |
| 2 | Aprovação por revisores | Exigir pelo menos uma aprovação de outro desenvolvedor antes do merge. Para alterações críticas, exigir aprovação de um responsável pela infraestrutura. |
| 3 | Validação automática do Terraform | Executar `terraform fmt -check`, `terraform validate` e verificações de segurança no pipeline CI. |
| 4 | Revisão do Terraform Plan | Executar `terraform plan` no Pull Request e revisar as alterações propostas, principalmente operações de exclusão ou substituição de recursos. |
| 5 | Aprovação de alterações críticas | Exigir aprovação manual para aplicar mudanças em produção, utilizando ambientes protegidos do GitHub Actions e revisores obrigatórios. |
| 6 | Controle de permissões | Conceder ao pipeline somente as permissões AWS necessárias, evitando permissões amplas ou acesso administrativo sem necessidade. |

Essas proteções ajudam a identificar erros antes que sejam aplicados à infraestrutura. A combinação de revisão humana, validações automatizadas e controle de permissões reduz o risco de alterações acidentais.

### **2\. E se o apply falhar depois do merge?**

Se o `terraform apply` falhar depois do merge, isso não significa necessariamente que o state ficará inconsistente. O Terraform atualiza o state conforme os recursos são criados, alterados ou destruídos com sucesso. Porém, como o apply pode ter realizado apenas parte das operações, a infraestrutura pode ficar em um estado intermediário em relação à configuração desejada.

O procedimento recomendado é:

1. Consultar os logs do pipeline para identificar em qual operação ocorreu a falha.  
2. Verificar o state e os recursos existentes na AWS.  
3. Executar um novo `terraform plan` para identificar a diferença entre a configuração, o state e a infraestrutura real.  
4. Corrigir a causa da falha e aplicar novamente, após revisar o plano.

**Como fazer rollback de infraestrutura?**

O rollback deve ser planejado conforme o tipo de alteração. Em mudanças de configuração, pode-se reverter o commit com `git revert` e executar um novo pipeline para aplicar a configuração anterior. Em alterações destrutivas ou que envolvam dados, pode ser necessário restaurar backups ou utilizar recursos de recuperação específicos do serviço, como o Point-in-Time Recovery do RDS.

**O `git revert` resolve? Por quê?**

O `git revert` cria um novo commit que desfaz as alterações de um commit anterior no repositório. Ele pode restaurar a configuração Terraform anterior, mas não desfaz automaticamente as operações que já aconteceram na AWS. É necessário executar um novo `terraform plan` e um `terraform apply` para reconciliar a infraestrutura. Se dados tiverem sido excluídos, o revert do código não os recupera.

### **3\. Como prevenir a destruição acidental do RDS?**

Duas soluções técnicas principais são:

1. **Habilitar proteção contra exclusão do RDS:** configurar `deletion_protection = true` no recurso do banco. Assim, a AWS impede a exclusão da instância enquanto a proteção estiver habilitada. Para excluir intencionalmente, é necessário desabilitar a proteção primeiro.  
2. **Utilizar `lifecycle { prevent_destroy = true }` no Terraform:** essa configuração impede que o Terraform execute a destruição do recurso enquanto a regra estiver presente. Uma tentativa de destruição gera erro e exige uma alteração explícita na configuração.

Como proteções adicionais, é recomendável manter backups automáticos e retenção adequada, habilitar recuperação point-in-time quando disponível, restringir permissões IAM e exigir aprovação manual para mudanças que afetem bancos de produção.

## **Parte 2 — Estratégia de Deploy por Aplicação**

### **Estratégia escolhida**

| Aplicação | Estratégia escolhida | Justificativa |
| ----- | ----- | ----- |
| Admin Dashboard | Recreate | É um painel interno utilizado por apenas cinco funcionários durante o horário comercial. Uma pequena janela de indisponibilidade, preferencialmente fora do horário de uso, pode ser aceitável. A estratégia é simples e não exige manter duas versões simultaneamente. |
| API de Pedidos | Canary | É uma API pública com 500 requisições por minuto e SLA de 99,9%. O Canary permite liberar a nova versão gradualmente para uma pequena porcentagem dos usuários, monitorar erros e desempenho e aumentar o tráfego progressivamente. Se houver problemas, o tráfego pode voltar para a versão anterior. |
| Job de Relatórios | Recreate | Como o job executa uma vez por dia às 3h da manhã, é possível programar a substituição em uma janela controlada antes da próxima execução. É importante garantir que não existam duas execuções simultâneas e que o processamento possa ser retomado em caso de falha. |

### **Perguntas adicionais**

**1\. Qual é o custo de cada estratégia?**

* **Recreate:** menor custo de infraestrutura, pois normalmente utiliza apenas uma versão por vez. Em contrapartida, pode haver indisponibilidade durante a substituição.  
* **Blue-Green:** custo mais alto, pois exige manter duas versões do ambiente simultaneamente durante a transição, além de um mecanismo para direcionar o tráfego.  
* **Canary:** custo adicional variável, pois exige capacidade para executar a nova versão em paralelo com a atual, além de monitoramento e controle de tráfego. O custo depende da porcentagem de tráfego e do tempo de convivência entre as versões.  
* **Rolling:** geralmente não exige duplicar todo o ambiente, pois as instâncias são atualizadas gradualmente. Pode exigir capacidade extra temporária para manter a disponibilidade durante a atualização.

**2\. A TechNova hoje (startup, 1 servidor) pode usar Blue-Green? O que precisaria mudar?**

É possível, mas não é simples manter Blue-Green com apenas um servidor, pois a estratégia exige duas versões disponíveis ao mesmo tempo. A TechNova precisaria de capacidade adicional para executar a versão nova e a antiga simultaneamente, além de um mecanismo de roteamento, como um Load Balancer, verificações de saúde e monitoramento.

Para uma startup com apenas um servidor, o custo e a complexidade podem não compensar inicialmente. A empresa pode começar com uma estratégia mais simples e planejar a evolução da infraestrutura conforme a necessidade de disponibilidade aumentar.

**3\. Quando Recreate é melhor que Blue-Green?**

Recreate pode ser melhor quando:

* A aplicação tolera uma janela de indisponibilidade.  
* O sistema é pequeno ou utilizado por poucos usuários.  
* Há pouca capacidade ou orçamento para manter duas versões simultaneamente.  
* A substituição é simples e pode ser realizada em uma janela de manutenção.  
* As versões antiga e nova não podem funcionar simultaneamente, por exemplo, devido a incompatibilidades que exigem uma migração coordenada.

Nesses casos, manter dois ambientes pode aumentar custos e complexidade sem trazer benefícios proporcionais.

### **Discussão**

**Downtime de 5 segundos é aceitável? Para quem?**

Depende da aplicação e de seus usuários. Para um painel interno utilizado por cinco funcionários, cinco segundos de indisponibilidade podem ser aceitáveis. Para uma API pública de pedidos, esses segundos podem causar falhas nas requisições, prejudicar clientes e comprometer o SLA. Portanto, a tolerância à indisponibilidade deve considerar o impacto no negócio e o nível de serviço prometido.

**Quanto custa o zero downtime?**

Zero downtime exige investimento em infraestrutura, automação, monitoramento e planejamento. Estratégias como Blue-Green podem exigir capacidade para manter dois ambientes ao mesmo tempo. Também é necessário configurar balanceamento de tráfego, health checks e procedimentos de rollback. O custo depende da arquitetura e do nível de disponibilidade desejado.

**O que a TechNova deve fazer agora vs. planejar para 6 meses?**

**Agora:**

* Proteger a branch `main` e exigir revisão dos Pull Requests.  
* Executar `terraform plan` e validações automáticas antes do merge.  
* Exigir aprovação para mudanças de infraestrutura em produção.  
* Habilitar proteção contra exclusão e backups do RDS.  
* Implementar deploys simples e controlados, com monitoramento e possibilidade de retorno à versão anterior.

**Em 6 meses:**

* Avaliar a adoção de Blue-Green ou Canary para aplicações críticas.  
* Evoluir a infraestrutura para suportar múltiplas instâncias e balanceamento de carga.  
* Automatizar métricas, alertas e rollback.  
* Melhorar os testes automatizados e os procedimentos de recuperação.  
* Revisar periodicamente as permissões e proteções do pipeline GitOps.

## **Conclusão**

A adoção de GitOps exige controles para garantir que alterações na infraestrutura sejam revisadas, testadas e aplicadas com segurança. Mesmo com essas proteções, falhas podem ocorrer após o merge, por isso é necessário monitorar o apply e ter procedimentos de recuperação. A estratégia de deploy deve ser escolhida conforme a criticidade da aplicação, a tolerância à indisponibilidade e os recursos disponíveis.

