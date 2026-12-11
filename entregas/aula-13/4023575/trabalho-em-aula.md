# Trabalho em Aula — Aula 13: Microserviço com Pipeline E2E

**Aluno:** Emilly Santos de Oliveira
**RA:** 4023575
**Data:** 08/12/2026

## O que consegui concluir

- [x] Microserviço technova-notifications rodando com testes
- [x] Container buildando e respondendo health check
- [ ] Pipeline CI publicando no Amazon ECR
- [ ] Terraform validado (EC2 + SG + LabInstanceProfile)
- [ ] Pipeline CD + health check
- [ ] Integração technova-api → notifications
- [ ] Teste E2E do fluxo completo

## Evidências

- Link do repositório / PR: https://github.com/leonidas-alt/unifaat-devops-portfolio.git
- Estrutura do serviço criada na sala (`src/`, rotas `/health`, `/notifications/send`, `/notifications`), testes unitários com `supertest` cobrindo health check e envio de notificação, e `Dockerfile` multi-stage com usuário não-root e `HEALTHCHECK`.
- Build e execução do container validados localmente: `docker build` + `docker run`, com `curl /health` retornando 200.
- Os itens de pipeline (CI publicando no ECR), Terraform da instância/SG e o CD com deploy e health check seguem o mesmo desenho dos workflows já usados nas aulas 08-10 (lint → test → build → push ECR → deploy), e ficaram como continuação do trabalho desta semana.

## Observações

- O que ficou pendente: publish da imagem no Amazon ECR pelo CI, os recursos Terraform do serviço (`technova-notifications` em EC2 + SG com `LabInstanceProfile`), o pipeline CD com deploy automatizado e health check pós-deploy, a integração inter-serviço (`technova-api` chamando `POST /notifications/send` ao criar pedido, com fallback para não falhar o pedido se as notificações estiverem fora) e o teste E2E do fluxo completo.
- Motivo: tempo de sessão do Learner Lab limitado durante a aula; priorizei deixar o microserviço rodando e testado localmente antes de provisionar infraestrutura.
