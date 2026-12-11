# Trabalho em Aula — Aula 10: GitOps e Estratégias de Deploy

**Aluno:** Yuri Sanches  
**RA:** 6325238  
**Data:** 10/12/2026

## Parte 1 — Proteções GitOps

### 1. Proteções antes do merge

| # | Proteção | Como implementar |
|:-:|----------|-----------------|
| 1 | Branch Protection | Configurar a proteção da branch `main`, exigindo Pull Request e aprovação antes do merge. |
| 2 | Revisão de código | Exigir pelo menos uma aprovação de outro desenvolvedor e utilizar CODEOWNERS para alterações importantes na infraestrutura. |
| 3 | Terraform Validate e Format | Executar `terraform fmt -check` e `terraform validate` automaticamente no pipeline para verificar formatação e validade da configuração. |
| 4 | Terraform Plan obrigatório | Executar `terraform plan` em todo Pull Request e exigir que alguém revise as alterações planejadas antes de aprovar. |
| 5 | Testes e análise de segurança | Utilizar ferramentas como TFLint e Checkov para identificar erros de configuração e possíveis vulnerabilidades antes do merge. |
| 6 | Controle de permissões | Utilizar permissões IAM com privilégio mínimo, evitando que qualquer pessoa ou pipeline possa realizar alterações críticas sem autorização. |

### 2. O que acontece se o apply falhar depois do merge?

Se o `terraform apply` falhar, algumas alterações podem já ter sido realizadas antes da falha. Isso não significa necessariamente que o state ficou inconsistente, pois o Terraform atualiza o state conforme consegue registrar os recursos. Porém, a infraestrutura pode ficar parcialmente modificada.

O procedimento correto é:

- Verificar os logs do pipeline para identificar o motivo da falha.
- Conferir o state e os recursos existentes na AWS.
- Executar um novo `terraform plan` para comparar o estado desejado com a infraestrutura atual.
- Corrigir o problema e executar novamente o pipeline, após revisar o plano.

O rollback pode ser feito revertendo a alteração no código e executando um novo `terraform apply` para retornar à configuração anterior, desde que isso seja seguro.

O `git revert` sozinho não recupera a infraestrutura. Ele apenas cria um novo commit desfazendo a alteração no repositório. É necessário que o pipeline execute o Terraform novamente para aplicar a configuração anterior.

Além disso, se algum dado tiver sido destruído, como informações de um banco de dados, o rollback do código não recupera esses dados. Nesse caso, será necessário utilizar backups ou snapshots.

### 3. Como prevenir a destruição acidental do RDS?

Duas soluções técnicas importantes são:

**1. Proteção contra destruição no Terraform:**

Utilizar `lifecycle { prevent_destroy = true }` no recurso RDS. Isso impede que o Terraform execute uma destruição planejada enquanto essa proteção estiver configurada.

**2. Proteção contra exclusão na AWS:**

Ativar a opção `deletion_protection` no RDS e configurar backups automáticos e retenção adequada. Assim, a exclusão acidental fica mais difícil e existe uma possibilidade de recuperação dos dados.

Também é importante exigir aprovação manual para alterações que envolvam recursos críticos, como bancos de dados de produção.

---

## Parte 2 — Estratégia de Deploy por Aplicação

### 1. Estratégia escolhida para cada aplicação

| Aplicação | Estratégia escolhida | Justificativa |
|-----------|:--------------------:|---------------|
| Admin Dashboard | Recreate | Como é utilizado por apenas cinco funcionários, uma pequena indisponibilidade pode ser aceitável. O deploy pode ser realizado fora do horário comercial para reduzir o impacto. |
| API de Pedidos | Canary | Permite liberar a nova versão gradualmente para uma pequena porcentagem dos usuários. É possível monitorar erros e desempenho antes de liberar para todos, reduzindo os riscos para uma API pública com SLA de 99,9%. |
| Job de Relatórios | Recreate | Como o processamento acontece apenas uma vez por dia, às 3h da manhã, é possível realizar a atualização antes da próxima execução. É importante garantir que o processamento anterior tenha terminado e que o job não gere duplicidade de dados. |

### 2. Custo de cada estratégia

- **Recreate:** possui baixo custo de infraestrutura, pois utiliza os mesmos recursos para a versão antiga e a nova. Entretanto, pode gerar indisponibilidade durante a atualização.
- **Blue-Green:** possui custo maior, pois mantém duas versões da aplicação disponíveis ao mesmo tempo, exigindo infraestrutura adicional e um mecanismo para redirecionar o tráfego.
- **Canary:** exige recursos adicionais para manter a nova versão funcionando junto com a atual, além de monitoramento e controle da distribuição do tráfego. O custo depende da porcentagem de usuários atendidos pela nova versão.
- **Rolling:** normalmente utiliza os recursos existentes, atualizando as instâncias gradualmente. Pode exigir capacidade temporária adicional para manter a aplicação disponível durante a atualização.

### 3. A TechNova, com apenas um servidor, pode usar Blue-Green?

Sim, mas existem limitações. A TechNova poderia executar duas versões da aplicação no mesmo servidor, por exemplo, utilizando containers Docker e um proxy reverso para alternar o tráfego entre elas.

Porém, seria necessário ter memória e processamento suficientes para manter as duas versões funcionando simultaneamente. Para uma implementação mais confiável, seria interessante adicionar um segundo servidor ou utilizar um Load Balancer.

### 4. Quando Recreate é melhor que Blue-Green?

A estratégia Recreate pode ser melhor quando a aplicação possui poucos usuários, aceita um período de indisponibilidade ou precisa de poucos recursos para funcionar.

Também pode ser adequada para tarefas programadas, como o Job de Relatórios da TechNova, em que a atualização pode acontecer antes da próxima execução.

Nesses cenários, manter duas versões simultaneamente pode gerar custos desnecessários.

---

## Discussão

### 1. Downtime de 5 segundos é aceitável?

Depende da aplicação e de quem utiliza o serviço. Para um painel administrativo interno, cinco segundos de indisponibilidade podem ser aceitáveis. Já para uma API pública de pedidos, esse tempo pode prejudicar os usuários, gerar falhas nas operações e comprometer o SLA.

### 2. Quanto custa o Zero Downtime?

O custo depende da estratégia utilizada. No Blue-Green, pode ser necessário manter duas versões da infraestrutura ao mesmo tempo, aumentando os custos. Também pode ser necessário utilizar um Load Balancer para controlar o tráfego.

No Rolling e no Canary, o custo adicional pode ser menor, mas ainda existem necessidades de infraestrutura, monitoramento e gerenciamento das versões.

### 3. O que a TechNova deve fazer agora e o que deve planejar para 6 meses?

**Agora:**

- Implementar GitOps com Terraform.
- Configurar proteção da branch principal e exigir aprovação de Pull Requests.
- Executar `terraform plan` antes do merge.
- Implementar testes e verificações automáticas no pipeline.
- Configurar proteção contra exclusão do banco RDS.
- Utilizar Recreate para aplicações que aceitam pequenas indisponibilidades.

**Daqui a 6 meses:**

- Avaliar a adoção de Blue-Green e Canary para aplicações críticas.
- Implementar Load Balancer e aumentar a disponibilidade da infraestrutura.
- Melhorar o monitoramento de aplicações e dos pipelines.
- Automatizar estratégias de rollback.
- Evoluir a infraestrutura para suportar deploys com menor risco e indisponibilidade.

## Conclusão

A adoção de GitOps traz mais organização, rastreabilidade e controle para as alterações na infraestrutura. Porém, é fundamental implementar proteções antes do merge e revisar os planos do Terraform para evitar alterações incorretas.

A escolha da estratégia de deploy também deve considerar o tipo de aplicação, a quantidade de usuários, a disponibilidade exigida e o custo da infraestrutura. Para a TechNova, o ideal é começar com processos seguros e simples, evoluindo gradualmente para estratégias mais avançadas conforme a empresa crescer.