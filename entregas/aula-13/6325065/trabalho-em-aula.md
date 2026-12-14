# Trabalho em Aula — Aula 13: Microserviço com Pipeline E2E

**Aluno:** Matheus Maciel de Paula
**RA:** 6325065
**Data:** 05/11/2026

## O que consegui concluir

- [x] Microserviço technova-notifications rodando com testes (9 testes, 95% de cobertura)
- [x] Container buildando e respondendo health check (`docker ps` → healthy)
- [x] Pipeline CI publicando no Amazon ECR (imagem com tags `sha-21332c8` e `latest`)
- [x] Terraform validado (EC2 + SG + LabInstanceProfile), com state remoto no S3
- [x] Pipeline CD + health check (deploy em staging e production)
- [x] Integração technova-api → notifications (`POST /orders` → `notificationSent: true`)
- [x] Teste E2E do fluxo completo (3 testes passando com os 2 serviços no Docker)

## Evidências

- Repositório: https://github.com/mtmaciel1/unifaat-devops-portfolio
- CI (lint → test → build & push ECR): https://github.com/mtmaciel1/unifaat-devops-portfolio/actions/runs/48716993055
- CD (terraform apply + health check staging/production): https://github.com/mtmaciel1/unifaat-devops-portfolio/actions/runs/48718149943
- Código: `technova-notifications/`, `terraform/notifications/`, `technova-api/routes/orders.js`, `e2e/`
- Workflows: `.github/workflows/notifications-ci.yml`, `notifications-cd.yml`, `notifications-destroy.yml`

## Observações

Ajustes que precisei fazer em relação ao enunciado para o pipeline funcionar:

- **ESLint:** fixei a versão 8, porque a versão atual não lê o `.eslintrc.json`.
- **Testes e cobertura:** criei `tests/service.test.js` e mais um teste de rota para atingir os 80% de cobertura de funções exigidos.
- **Dockerfile:** removi `tests/` do `.dockerignore`, porque o estágio de teste do Dockerfile precisa da pasta.
- **State do Terraform:** guardei no S3. Sem isso, cada execução do CD tentaria recriar os recursos.
- **EC2:** troquei `yum install awscli` por `dnf install docker`, porque a AWS CLI já vem no Amazon Linux 2023.
- **technova-api:** a API base só tinha `/api/orders`, então criei a rota `POST /orders`, que notifica o outro serviço. Se o serviço de notificações estiver fora, o pedido é criado com `notificationSent: false`.
- **Limpeza:** ao final, os recursos foram destruídos pelo workflow `notifications-destroy.yml`.