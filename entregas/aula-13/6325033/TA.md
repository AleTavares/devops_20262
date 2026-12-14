# TA — Trabalho Anterior | Aula 13: Novo Microserviço com Pipeline End-to-End

**Aluno:** Renan Dias  
**RA:** 6325033  
**Data:** 11/12/2026

Respostas das questões de verificação do `TA.md` da aula, com justificativa de cada alternativa escolhida.

---

## Questão 1

Qual é a característica que **melhor** define a arquitetura de microserviços em relação a um monolito?

- [ ] A) Usar sempre bancos de dados NoSQL
- [x] B) Dividir o sistema em serviços pequenos e independentes, cada um com responsabilidade única e deploy próprio
- [ ] C) Rodar todo o código em um único container maior
- [ ] D) Eliminar a necessidade de testes automatizados

**Resposta: B) Dividir o sistema em serviços pequenos e independentes, cada um com responsabilidade única e deploy próprio**

**Justificativa:** Microserviço é dividir o sistema em serviços pequenos e independentes, cada um com responsabilidade única e deploy próprio.

## Questão 2

No `technova-notifications`, qual rota recebe os dados de um pedido para registrar a notificação?

- [ ] A) `GET /notifications`
- [ ] B) `GET /health`
- [x] C) `POST /notifications/send`
- [ ] D) `GET /notifications/:orderId`

**Resposta: C) `POST /notifications/send`**

**Justificativa:** É o `POST /notifications/send` que recebe os dados do pedido e registra a notificação; os GETs só consultam.

## Questão 3

Por que o `technova-api` deve usar `try/catch` com timeout ao chamar o `technova-notifications`?

- [ ] A) Para acelerar a criação do pedido
- [x] B) Para que a falha ou indisponibilidade do serviço de notificações não impeça a criação do pedido (resiliência)
- [ ] C) Porque o HTTP não funciona sem try/catch
- [ ] D) Para evitar a necessidade de health check

**Resposta: B) Para que a falha ou indisponibilidade do serviço de notificações não impeça a criação do pedido (resiliência)**

**Justificativa:** Timeout com `try/catch` dá resiliência: se o notifications cair, o pedido ainda é criado e só a notificação falha.

## Questão 4

No **AWS Academy Learner Lab**, como a EC2 provisionada por Terraform consegue fazer `docker pull` de uma imagem no Amazon ECR, já que o Lab não permite criar roles IAM?

- [ ] A) Deixando a imagem pública no Docker Hub
- [ ] B) Colando as credenciais permanentes de um usuário IAM no userdata
- [x] C) Associando o perfil pré-existente `LabInstanceProfile` à instância e fazendo login no ECR no userdata
- [ ] D) Não é possível — o Learner Lab não suporta ECR

**Resposta: C) Associando o perfil pré-existente `LabInstanceProfile` à instância e fazendo login no ECR no userdata**

**Justificativa:** Como o Lab não permite criar roles, usa-se o `LabInstanceProfile` pré-existente associado à EC2, com login no ECR no userdata.

## Questão 5

O que significa dizer que a pipeline é "end-to-end"?

- [ ] A) Que ela só roda os testes unitários
- [x] B) Que ela cobre toda a esteira — do commit (lint/test/build/push) até o deploy, health check e validação E2E em produção
- [ ] C) Que ela faz deploy sem passar por testes
- [ ] D) Que ela publica a imagem apenas localmente, sem registry

**Resposta: B) Que ela cobre toda a esteira — do commit (lint/test/build/push) até o deploy, health check e validação E2E em produção**

**Justificativa:** End-to-end é a esteira completa: commit, lint/test/build/push, deploy, health check e validação em produção.
