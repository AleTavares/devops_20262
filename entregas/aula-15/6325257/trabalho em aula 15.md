# **Trabalho em Aula — Aula 15: Apresentação Final**

**Aluno:** Luiza Carneiro Rolfsen  
**RA:** 6325257  
**Data:** 10/12/2026

> **Nota:** este documento serve como registro e roteiro de apoio para a apresentação. Os campos que dependem de fatos ocorridos em sala — link público do portfólio, execução ao vivo, integração de IA efetivamente demonstrada e avaliações dos colegas — foram deixados para preenchimento. Não foram inventados resultados, nomes, notas ou feedbacks.

---

## **Minha Apresentação**

### **1\. Link do portfólio**

* **Repositório público:** \[inserir link do fork/portfólio\]  
* **Pull Request da entrega:** \[inserir link, se aplicável\]

### **2\. Resumo da arquitetura demonstrada**

A arquitetura apresentada representa o fluxo de desenvolvimento e entrega contínua da TechNova. O código é versionado no GitHub; alterações enviadas por push ou Pull Request acionam o GitHub Actions, que executa as verificações automatizadas. Quando as etapas de qualidade são aprovadas, a imagem Docker pode ser construída e publicada no Amazon ECR. A infraestrutura é definida com Terraform e o deploy disponibiliza a aplicação no ambiente AWS Learner Lab.

```
                   ┌────────────────────┐
                   │   Desenvolvedor    │
                   │   commit / push    │
                   └─────────┬──────────┘
                             │
                             ▼
                   ┌────────────────────┐
                   │      GitHub        │
                   │  Repositório / PR  │
                   └─────────┬──────────┘
                             │
                             ▼
                   ┌────────────────────┐
                   │   GitHub Actions   │
                   │   Lint / Tests     │
                   │   Docker Build     │
                   └─────────┬──────────┘
                             │
                             ▼
                   ┌────────────────────┐
                   │    Amazon ECR      │
                   │  Imagem Docker     │
                   └─────────┬──────────┘
                             │
                             ▼
                   ┌────────────────────┐
                   │  Deploy na AWS     │
                   │ Terraform / EC2    │
                   └─────────┬──────────┘
                             │
                             ▼
                   ┌────────────────────┐
                   │ Aplicação ativa    │
                   │ Health check       │
                   └────────────────────┘

          GitHub Actions ──► Review de PR com IA
          Terraform      ──► Infraestrutura como código
```

**Tecnologias e práticas abordadas no curso:**

* Git e GitHub para versionamento, branches e Pull Requests.  
* GitHub Actions para automação de CI/CD.  
* Node.js e testes automatizados para validação da aplicação.  
* Docker e Docker Compose para empacotamento e execução dos serviços.  
* Amazon ECR para armazenamento de imagens de container.  
* Terraform para provisionamento de infraestrutura.  
* AWS Academy Learner Lab, com credenciais temporárias e recursos permitidos pelo laboratório.  
* IA aplicada à revisão de código, análise de infraestrutura e geração de runbooks.

> Na apresentação, destacar somente os componentes que estiverem implementados e puderem ser demonstrados. Observabilidade, deploy e integração com Bedrock devem ser identificados como implementados, parciais ou planejados conforme o estado real do repositório.

### **3\. Pipeline demonstrado — CI → Amazon ECR → deploy**

O fluxo que deve ser apresentado é:

1. Realizar uma alteração pequena e segura no repositório.  
2. Criar um commit seguindo Conventional Commits.  
3. Enviar a alteração para o GitHub.  
4. Abrir a execução correspondente no GitHub Actions.  
5. Mostrar os resultados de lint, testes e build.  
6. Quando configurado, mostrar a imagem publicada no Amazon ECR.  
7. Mostrar o deploy no ambiente AWS e validar a aplicação pelo endpoint de health check.

Exemplo de comandos da atividade:

```
echo "Apresentacao final - $(date)" >> CHANGELOG.md

git add CHANGELOG.md
git commit -m "feat: atualizacao para apresentacao final"
git push origin main
```

**Evidências da demonstração:**

* Execução do GitHub Actions: \[inserir link\]  
* Resultado do lint e dos testes: \[inserir screenshot ou link\]  
* Imagem publicada no Amazon ECR: \[inserir screenshot/link\]  
* Deploy realizado: \[inserir evidência\]  
* Health check: \[inserir URL e resposta observada\]

**Atenção:** executar `git push origin main` somente se esse for o fluxo autorizado no repositório. Se a branch `main` estiver protegida, realizar a alteração em uma branch própria e abrir Pull Request, respeitando as regras de governança.

### **4\. Integração de IA demonstrada**

**Opção apresentada:** \[selecionar A, B ou C após a apresentação\]

* **Opção A — Review de PR com IA:** demonstrar a criação de branch/PR e o comentário automático de revisão.  
* **Opção B — IaC com IA:** apresentar o prompt, o código de infraestrutura gerado e a validação com `terraform validate`.  
* **Opção C — Agente DevOps (Bedrock):** demonstrar análise de PR, detecção de drift ou geração de runbook.

**Descrição do que foi demonstrado:** \[descrever a funcionalidade efetivamente executada\]

**Evidência:** \[inserir link da execução, PR ou screenshot\]

### **5\. Disaster Recovery (bônus)**

Caso tenha sido implementado e demonstrado:

* Rollback de deploy.  
* Recuperação automática de container.  
* Health check e restart automático.

**Descrição e evidência:** \[preencher somente se demonstrado\]

### **6\. Lições e evolução — Aula 01 a 15**

**Estado inicial:** no início do curso, o trabalho envolvia aprender e organizar as práticas de versionamento, infraestrutura, containers e automação necessárias para estruturar um fluxo DevOps.

**O que mudou:** ao longo das aulas, foram trabalhados versionamento com Git, containerização com Docker, infraestrutura como código com Terraform, pipelines CI/CD com GitHub Actions, publicação de imagens, estratégias de deploy, rollback, resiliência, governança e aplicação de IA ao ciclo DevOps.

**Maior desafio técnico:** \[descrever o desafio real mais significativo e como foi resolvido\]

**O que faria diferente:** planejar desde o início a estrutura do repositório, os critérios de qualidade e as evidências de cada etapa; validar cada componente isoladamente antes de integrar o pipeline completo.

**Próximo passo na jornada DevOps:** aprofundar automação e observabilidade, fortalecer segurança e governança dos pipelines e evoluir a integração entre infraestrutura como código, deploy e ferramentas de IA.

---

## **Avaliação por Pares**

A atividade solicita a avaliação de três colegas. Preencher a tabela durante ou após as apresentações, com base no que foi efetivamente observado.

| Apresentador | Pipeline funciona? | Portfólio completo? | Demo clara? | Nota (1–5) | Feedback construtivo |
| ----- | ----- | ----- | ----- | ----- | ----- |
| Nome 1: \[preencher\] | \[Sim/Parcial/Não\] | \[Sim/Parcial/Não\] | \[Sim/Parcial/Não\] | \[ \] | \[ponto positivo \+ sugestão específica\] |
| Nome 2: \[preencher\] | \[Sim/Parcial/Não\] | \[Sim/Parcial/Não\] | \[Sim/Parcial/Não\] | \[ \] | \[ponto positivo \+ sugestão específica\] |
| Nome 3: \[preencher\] | \[Sim/Parcial/Não\] | \[Sim/Parcial/Não\] | \[Sim/Parcial/Não\] | \[ \] | \[ponto positivo \+ sugestão específica\] |

### **Referência para feedback**

O feedback deve ser específico, construtivo e respeitoso. Exemplos de formulação:

* **Ponto positivo:** “A demonstração do pipeline deixou clara a sequência entre os testes, a construção da imagem e o deploy.”  
* **Sugestão:** “Seria interessante mostrar também os logs da execução no GitHub Actions para facilitar a identificação de falhas.”  
* **Ponto positivo:** “A explicação da arquitetura ajudou a entender como os serviços se comunicam.”  
* **Sugestão:** “Uma evidência do health check após o deploy tornaria a demonstração ainda mais completa.”

Usar esses exemplos apenas como referência; registrar feedback próprio e relacionado à apresentação de cada colega.

---

## **Checklist de preparação e entrega**

### **Apresentação**

* Link do portfólio conferido.  
* Diagrama da arquitetura atualizado conforme o que foi realmente implementado.  
* Pipeline CI demonstrado.  
* Publicação no Amazon ECR demonstrada, se configurada.  
* Deploy e health check demonstrados, se configurados.  
* Pelo menos uma integração de IA demonstrada.  
* Lições aprendidas preparadas.  
* Plano B preparado com vídeo ou screenshots caso o Learner Lab ou a conexão falhe.

### **Avaliação por pares**

* Primeiro colega avaliado.  
* Segundo colega avaliado.  
* Terceiro colega avaliado.  
* Feedbacks específicos, construtivos e respeitosos registrados.

### **Entrega**

* Link do repositório/PR incluído.  
* Evidências reais anexadas ou vinculadas.  
* Avaliações por pares preenchidas.  
* Arquivo salvo em `entregas/aula-15/6325257/trabalho-em-aula.md`.

---

## **Conclusão**

A apresentação final deve demonstrar a evolução do portfólio DevOps, conectando versionamento, integração contínua, containers, publicação de imagens, infraestrutura como código, deploy e aplicação de IA. Além da demonstração técnica, a retrospectiva registra os principais aprendizados e a avaliação por pares contribui para o encerramento colaborativo do curso.

Os resultados e as avaliações devem ser completados com as evidências observadas na aula, sem presumir que etapas planejadas foram executadas.

