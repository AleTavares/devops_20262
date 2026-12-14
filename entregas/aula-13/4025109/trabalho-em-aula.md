# Trabalho em Aula — Aula 13: Microserviço com Pipeline E2E

**Aluno:** FERNANDA TAVARES
**RA:** 4025109
**Data:** 26/11/2026

## O que consegui concluir

- [x] Microserviço technova-notifications rodando com testes
- [x] Container buildando e respondendo health check
- [ ] Pipeline CI publicando no Amazon ECR
- [x] Terraform validado (EC2 + SG + LabInstanceProfile)
- [ ] Pipeline CD + health check
- [x] Integração technova-api → notifications
- [x] Teste E2E do fluxo completo

Os itens desmarcados dependem de GitHub Actions e da conta AWS (Learner Lab). Os arquivos dos workflows foram escritos, mas não foram executados (detalhes em "Observações").

## Evidências

Tudo foi executado localmente (Windows, PowerShell, Node v24.16.0, Docker 29.4.3, Terraform 1.15.8), dentro de `entregas/aula-13/4025109/`.

**Microserviço (`technova-notifications/`)**

- `npm install` (express, cors, dotenv; dev: jest, supertest, eslint@8, nodemon, axios) gerou o `package-lock.json`.
- `npm run lint`: sem erros e sem avisos (saída 0).
- `npm test`: 2 suítes e 9 testes passando. Cobertura: 95,12% das instruções, 90% dos branches, 90% das funções e 95% das linhas. O limite do Jest é 80%, então o threshold foi atendido.
- Não rodei `npm start` isolado. O servidor sobe dentro do container (abaixo).

**Container**

- `docker build --target production -t technova-notifications:local .`: build concluído (multi-stage, `npm ci --omit=dev`).
- `docker run -d -p 3001:3001 --name notif-test technova-notifications:local`.
- `curl http://localhost:3001/health` retornou HTTP 200 com `{"status":"healthy","service":"technova-notifications",...}`.
- `docker exec notif-test whoami` retornou `appuser`, ou seja, roda como não-root.
- O container foi parado e removido (`docker stop` e `docker rm`).
- O stage `test` do Dockerfile (lint + testes dentro do build) não foi construído nesta tarefa.

**Integração e E2E**

- A `technova-api` mínima (criada só para esta atividade) recebeu `npm install` e ganhou `package-lock.json`.
- `docker compose up -d --build --wait` (api + notifications) subiu os dois serviços, e o notifications ficou `healthy`.
- `POST http://localhost:3000/orders` retornou 201 com `notificationSent: true`.
- `GET http://localhost:3001/notifications` listou a notificação do pedido.
- `npm run test:e2e` (3 testes) passou, com os serviços no ar.
- `docker compose down` removeu containers e rede.
- O `scripts/run-e2e.sh` (que faz o mesmo fluxo) não foi executado. Rodei os passos equivalentes à mão.

**Terraform (`terraform/notifications/`)**

- `terraform init -backend=false` e `terraform validate`: "Success! The configuration is valid."
- Não rodei `plan`, `apply` nem `destroy`. Nenhuma credencial AWS foi usada.
- O `.terraform/` e os `*.tfstate` estão no `.gitignore` da pasta. O `.terraform.lock.hcl` foi mantido.

**Arquivos**

- `technova-notifications/`: `src/`, `tests/` (inclui `tests/e2e/`), `Dockerfile`, `docker-compose.yml`, `.eslintrc.json`, `.dockerignore`, `scripts/run-e2e.sh`, `README.md`.
- `technova-api/`: API mínima (`server.js`, `routes/orders.js`, `Dockerfile`).
- `terraform/notifications/`: `main.tf`, `variables.tf`, `outputs.tf`, `userdata.sh`.
- `.github/workflows/notifications-ci.yml` e `notifications-cd.yml`.
- Link do repositório / PR: (https://github.com/fehhnovais/unifaat-devops-portfolio/tree/main/aula-13)
- Screenshots: não anexei nenhum (CI verde, console do ECR e deploy não foram executados).

## Observações

- **Pipelines não executados:** os workflows estão em `entregas/aula-13/4025109/.github/workflows/`. O GitHub só lê workflows em `.github/workflows/` na raiz do repositório, então eles não disparam aqui. Eu ajustei os caminhos (`paths`, `working-directory`, `context`, cache do npm) para `entregas/aula-13/4025109/...`. A lógica de ECR e do Learner Lab com `aws-session-token` foi mantida. Para rodar de verdade, é preciso copiar os arquivos para a raiz do repositório e ajustar os caminhos de volta. Também é preciso cadastrar os secrets `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_SESSION_TOKEN`, `AMI_ID` e `KEY_NAME`, e criar o repositório `technova-notifications` no ECR.
- **Por isso ficaram sem marcar:** CI publicando no ECR (não verifiquei imagem no console do ECR) e CD com deploy e health check (nenhum deploy real, nenhuma EC2 criada). O CD só foi escrito.
- **`technova-api` mínima:** o repositório não tinha um `technova-api` com a rota de pedidos para a integração. Criei uma API só com `/health` e `POST /orders`, que dispara a notificação. A integração e o E2E foram validados contra ela, não contra a API real do projeto.
- **Ajustes em relação ao enunciado:** `npm ci --omit=dev` no lugar de `--only=production`; `docker compose` (v2) no lugar de `docker-compose`; remoção da chave `version` do compose; `.dockerignore` sem `tests/`, para o stage `test` funcionar. O E2E fica fora do `npm test` (`testPathIgnorePatterns`) e roda por `npm run test:e2e`. No Terraform, o nome do SG e da instância ganhou o sufixo do `environment` (staging e production não colidem). O `userdata.sh` usa `dnf` (Amazon Linux 2023) e instala só o docker, porque o AWS CLI já vem na AMI.
- **Dependências:** as versões instaladas foram express 5, jest 30, supertest 7 e axios 1. Houve avisos de engine (EBADENGINE) no `npm ci` dentro do Node 18 do container, mas o build e a execução funcionaram.