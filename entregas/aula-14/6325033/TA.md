# TA — Trabalho Anterior | Aula 14: Disaster Simulation, Code Review e Agente Bedrock

**Aluno:** Renan Dias  
**RA:** 6325033  
**Data:** 11/12/2026

Respostas das questões de verificação do `TA.md` da aula, com justificativa de cada alternativa escolhida.

---

## Questão 1

Qual é a diferença correta entre **RTO** e **MTTR**?

- [ ] A) RTO e MTTR são sinônimos — ambos medem o tempo real de recuperação
- [x] B) RTO é a meta máxima aceitável de indisponibilidade; MTTR é o tempo médio de recuperação efetivamente medido
- [ ] C) RTO mede perda de dados; MTTR mede tempo de recuperação
- [ ] D) RTO só se aplica a bancos de dados; MTTR só a containers

**Resposta: B) RTO é a meta máxima aceitável de indisponibilidade; MTTR é o tempo médio de recuperação efetivamente medido**

**Justificativa:** RTO é a meta de indisponibilidade máxima aceitável; MTTR é o tempo médio de recuperação que de fato foi medido.

## Questão 2

Durante um Game Day, o serviço de notifications é derrubado e o `technova-api` continua criando pedidos retornando `notification.sent: false` (sem erro 500). Que princípio foi validado?

- [ ] A) Blast radius ilimitado
- [x] B) Degradação graceful (resiliência a falha de dependência)
- [ ] C) Recovery Point Objective zero
- [ ] D) Rollback automático de deploy

**Resposta: B) Degradação graceful (resiliência a falha de dependência)**

**Justificativa:** Pedido criado com `notification.sent: false` e sem erro 500 é degradação graceful: a falha da dependência não derruba o serviço principal.

## Questão 3

No AWS Academy Learner Lab, como o agente Bedrock e as Lambdas obtêm permissões, já que não é possível criar roles IAM?

- [ ] A) Criando um usuário IAM dedicado para o agente
- [ ] B) Configurando OIDC entre o GitHub Actions e a AWS (padrão de produção indisponível no Lab)
- [x] C) Usando a role pré-existente `LabRole` (e `LabInstanceProfile` quando há instance profile)
- [ ] D) Sem permissões, pois o Bedrock é público

**Resposta: C) Usando a role pré-existente `LabRole` (e `LabInstanceProfile` quando há instance profile)**

**Justificativa:** Sem poder criar roles no Learner Lab, agente e Lambdas usam a `LabRole` pré-existente (e `LabInstanceProfile` para instâncias).

## Questão 4

Qual mensagem de commit segue corretamente o padrão **Conventional Commits**?

- [ ] A) `atualizei o dockerfile`
- [ ] B) `WIP mudanças`
- [x] C) `fix(api): corrigir timeout na criação de pedidos`
- [ ] D) `[API] timeout corrigido`

**Resposta: C) `fix(api): corrigir timeout na criação de pedidos`**

**Justificativa:** `fix(api): corrigir timeout na criação de pedidos` segue o Conventional Commits: tipo, escopo e descrição no imperativo.

## Questão 5

Em um Bedrock Agent, qual é o papel de um **action group**?

- [ ] A) Armazenar o histórico de incidentes para RAG
- [x] B) Definir uma ação concreta que o agente pode executar, implementada como Lambda e descrita por um schema OpenAPI
- [ ] C) Escolher qual foundation model usar
- [ ] D) Substituir completamente o review humano

**Resposta: B) Definir uma ação concreta que o agente pode executar, implementada como Lambda e descrita por um schema OpenAPI**

**Justificativa:** Action group define a ação concreta que o agente executa, implementada como Lambda e descrita por um schema OpenAPI.
