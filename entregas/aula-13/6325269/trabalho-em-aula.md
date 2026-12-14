# Trabalho em Aula — Aula 13: Microserviço com Pipeline E2E

**Aluno:** Sirlande Martins  
**RA:** 6325269  
**Data:** 11/12/2026

## O que consegui concluir

- [x] Microserviço technova-notifications rodando com testes
- [x] Container buildando e respondendo health check
- [ ] Pipeline CI publicando no Amazon ECR
- [x] Terraform validado (EC2 + SG + LabInstanceProfile)
- [ ] Pipeline CD + health check
- [x] Integração technova-api → notifications
- [x] Teste E2E do fluxo completo

O microserviço tem 10 testes passando (95% de cobertura de linhas, com limite de 80%) e lint sem erros. O Dockerfile é multi-stage (dependencies → test → production), com usuário não-root e HEALTHCHECK, e o container respondeu `{"status":"healthy"}` e ficou `(healthy)` no Docker. A technova-api passou a chamar o `POST /notifications/send` ao criar um pedido e cria o pedido mesmo se o serviço estiver fora do ar (`notificationSent: false`), com 2 testes novos para isso (13 no total). O E2E sobe os dois serviços com docker compose e passou nos 3 cenários (pedido → notificação, vários pedidos e health checks). O Terraform passou no `fmt -check` e no `validate`.

## Evidências

- Link do repositório / PR: [aula-13 no portfólio](https://github.com/Sir-Jr/unifaat-devops-portfolio/tree/d36a2dea471934cacc0a35f42d937362ab10364b/aula-13) (commit `d36a2de`), com o [README](https://github.com/Sir-Jr/unifaat-devops-portfolio/blob/d36a2dea471934cacc0a35f42d937362ab10364b/aula-13/README.md) explicando o que rodou e o que mudou em relação ao enunciado
- Screenshots (CI verde, console ECR, health check, E2E): no lugar de screenshots, as saídas dos comandos executados:
  - Health check do container: [`evidencias/container-health.txt`](https://github.com/Sir-Jr/unifaat-devops-portfolio/blob/d36a2dea471934cacc0a35f42d937362ab10364b/aula-13/evidencias/container-health.txt)
  - E2E (`scripts/run-e2e.sh`): [`evidencias/e2e.txt`](https://github.com/Sir-Jr/unifaat-devops-portfolio/blob/d36a2dea471934cacc0a35f42d937362ab10364b/aula-13/evidencias/e2e.txt)
  - Lint e testes: [`notifications-lint-test.txt`](https://github.com/Sir-Jr/unifaat-devops-portfolio/blob/d36a2dea471934cacc0a35f42d937362ab10364b/aula-13/evidencias/notifications-lint-test.txt) e [`api-lint-test.txt`](https://github.com/Sir-Jr/unifaat-devops-portfolio/blob/d36a2dea471934cacc0a35f42d937362ab10364b/aula-13/evidencias/api-lint-test.txt)
  - Terraform: [`evidencias/terraform-validate.txt`](https://github.com/Sir-Jr/unifaat-devops-portfolio/blob/d36a2dea471934cacc0a35f42d937362ab10364b/aula-13/evidencias/terraform-validate.txt)
  - Não há prints de CI verde nem do console do ECR, porque esses passos não foram executados (ver Observações).

## Observações

Fiz o trabalho em 11/12/2026, depois do prazo, e só localmente (Node, Docker Desktop e Terraform), sem usar o Learner Lab. Por isso não completei o CI publicando no ECR nem o CD com deploy e health check na EC2. Os dois workflows estão escritos ([`workflows/`](https://github.com/Sir-Jr/unifaat-devops-portfolio/tree/d36a2dea471934cacc0a35f42d937362ab10364b/aula-13/workflows)), com os caminhos ajustados para `aula-13/`, mas ficaram fora de `.github/workflows/` para não rodar sem os secrets da sessão do Lab. Nenhuma imagem foi publicada no ECR e nenhum recurso foi criado na AWS (só `terraform validate`, sem `apply`).

Ajustei o enunciado em dois pontos. O primeiro é o `.dockerignore`: com `tests/` ignorado, o estágio `test` do Dockerfile falha (`eslint src/ tests/` não encontra os arquivos), então tirei essa linha. A imagem final continua sem os testes, porque só copia `src/`. O segundo é a rota de pedidos, que ficou `/api/orders`, a rota que a technova-api do portfólio usa desde a Aula 08, e não `/orders`.
