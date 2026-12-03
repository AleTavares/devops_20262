# Trabalho em Aula — Aula 13: Microserviço com Pipeline E2E

**Aluno:** Carina Gonçalves dos Santos Dalpino
**RA:** 6325109
**Data:** 03/12/2026

## O que consegui concluir
- [x] Microserviço technova-notifications rodando com testes
- [x] Container buildando e respondendo health check
- [ ] Pipeline CI publicando no Amazon ECR
- [x] Terraform validado (EC2 + SG + LabInstanceProfile)
- [ ] Pipeline CD + health check
- [x] Integração technova-api → notifications
- [x] Teste E2E do fluxo completo

## Evidências
Tudo está em `entregas/aula-13/6325109/`. As saídas abaixo são reais, geradas nesta máquina (WSL Ubuntu + Docker Desktop 29.2.1) e salvas em `technova-notifications/evidencias/`.

| Item | O que foi feito | Resultado | Arquivo |
|------|-----------------|-----------|---------|
| Microserviço | `src/server.js`, rotas, service, 9 testes | `npm run lint` sem erros; `npm test` com 9 testes passando e 95% de cobertura de linhas (mínimo exigido: 80%) | `evidencias/lint.txt`, `evidencias/test.txt` |
| Execução local | `npm start` + `curl` em `/health`, `POST /notifications/send`, `GET /notifications` | `status: healthy`, notificação criada com `status: sent` | `evidencias/npm-start-health.txt` |
| Container | `docker build --target test` (lint + testes dentro da imagem) e `--target production` | Os 9 testes passaram dentro do build; `docker run` + `curl /health` = 200; `whoami` = `appuser` (não-root); healthcheck do Docker = `healthy` | `evidencias/docker.txt` |
| Terraform | `terraform fmt -check`, `init -backend=false`, `validate` | `Success! The configuration is valid.`; YAML dos dois workflows válido | `evidencias/terraform-validate.txt` |
| Integração | `technova-api/server.js` chama `POST /notifications/send` ao criar pedido; se falhar, o pedido continua (`notificationSent: false`) | 12 testes da API passando (3 novos, com `axios` mockado) | `evidencias/api-lint-test.txt` |
| Compose | `docker-compose.integracao.yml` sobe os dois serviços | Pedido criado com `notificationSent: true` e notificação registrada no notifications | `evidencias/compose-integracao.txt` |
| E2E | `tests/e2e/order-notification.e2e.test.js` contra os dois serviços rodando | 3 testes passando (pedido → notificação, múltiplos pedidos, health dos dois) | `evidencias/e2e.txt` |

Código principal:
- Microserviço: `technova-notifications/`
- API alterada: `technova-api/server.js`
- Terraform: `technova-notifications/terraform/notifications/`
- Workflows: `technova-notifications/.github/workflows/notifications-ci.yml` e `notifications-cd.yml`

- Link do repositório / PR: ainda não publicado em PR (arquivos nesta pasta da entrega).
- Screenshots: não há. As evidências são as saídas de terminal salvas nos arquivos acima.

## Observações
**O que não consegui completar e por quê:**
- **CI publicando no Amazon ECR e CD com health check:** os dois workflows estão escritos e com YAML válido, mas **não foram executados**. Eles precisam estar na raiz de um repositório no GitHub e dos secrets da sessão do Learner Lab (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_SESSION_TOKEN`, `AMI_ID`, `KEY_NAME`), que eu não usei. Por isso não há CI verde nem imagem no console do ECR.
- **Terraform apply:** só validei a configuração. Não fiz `plan` nem `apply` na AWS.
- O E2E foi executado com os serviços como processos Node locais (`MODE=node bash scripts/run-e2e.sh`). O fluxo equivalente com Docker Compose foi testado à parte, manualmente, em `compose-integracao.txt`.

**Diferenças em relação ao código-base do enunciado (e motivo):**
- O `technova-api` existente expõe `/api/orders`. Mantive essa rota e adicionei o alias `/orders` usado nos roteiros. O pedido usa `id` numérico e o `orderId` da notificação é enviado como texto.
- Retirei `tests/` do `.dockerignore` para o estágio `test` do Dockerfile conseguir rodar os testes (com `tests/` ignorado, o `jest` não encontrava arquivos).
- `npm ci --only=production` virou `--omit=dev` (a primeira forma está depreciada) e `substr` virou `slice`.
- Os testes E2E ficam fora do `npm test` (`testPathIgnorePatterns`) porque precisam dos serviços no ar.
- Terraform: o nome do Security Group inclui o ambiente para staging e production não colidirem, e adicionei a tag `ManagedBy`. O CI cria o repositório ECR caso ele não exista.
- Limitação conhecida do CD do enunciado: o job de production roda `terraform output` em um runner novo, sem o state do job de staging. Seria necessário um backend remoto (S3) para isso funcionar.
