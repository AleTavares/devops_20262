# Trabalho em Aula — Aula 13: Microserviço com Pipeline E2E

**Aluno:** Gabriel Reis Cunha
**RA:** 6325149
**Data:** 10/12/2026

## O que consegui concluir

- [x] Microserviço technova-notifications rodando com testes
- [x] Container buildando e respondendo health check
- [ ] Pipeline CI publicando no Amazon ECR — **workflow escrito, mas não executado no GitHub Actions**; o push no ECR foi feito manualmente pela AWS CLI (ver Observações)
- [x] Terraform validado (EC2 + SG + LabInstanceProfile) — validado, aplicado e destruído
- [ ] Pipeline CD + health check — **workflow escrito, não executado**; o health check foi feito manualmente após o `apply`
- [x] Integração technova-api → notifications
- [x] Teste E2E do fluxo completo

## Evidências

Código no fork da disciplina, branch `portfolio/technova` (commit `b07446d`): [raiz do commit](https://github.com/gabrielreis354/devops_20262/tree/b07446dd9aaf07a20c53eb00b9b57b4f607676d5)

| Item | Resultado real | Onde |
|------|----------------|------|
| Microserviço | `npm run lint` sem erros; `npm test`: **9 testes passando**, cobertura 95% (limite 80%) | [technova-notifications/](https://github.com/gabrielreis354/devops_20262/tree/b07446dd9aaf07a20c53eb00b9b57b4f607676d5/technova-notifications) |
| Container | Dockerfile multi-stage (deps, teste, produção), usuário **não-root** (`appuser`), `HEALTHCHECK`; imagem de 187 MB | [Dockerfile](https://github.com/gabrielreis354/devops_20262/blob/b07446dd9aaf07a20c53eb00b9b57b4f607676d5/technova-notifications/Dockerfile) |
| Integração | `technova-api` (real, rota `POST /api/orders`) chama `/notifications/send` com timeout de 2 s e `try/catch`; **11 testes** da API passando | [server.js](https://github.com/gabrielreis354/devops_20262/blob/b07446dd9aaf07a20c53eb00b9b57b4f607676d5/technova-api/server.js) |
| E2E | `scripts/run-e2e.sh` sobe os dois containers com Compose e roda o Jest E2E: **3 testes passando** | [run-e2e.sh](https://github.com/gabrielreis354/devops_20262/blob/b07446dd9aaf07a20c53eb00b9b57b4f607676d5/scripts/run-e2e.sh) · [teste](https://github.com/gabrielreis354/devops_20262/blob/b07446dd9aaf07a20c53eb00b9b57b4f607676d5/technova-notifications/tests/e2e/order-notification.e2e.test.js) |
| Terraform | `fmt -check` e `validate` OK; `apply` real: **2 recursos** (EC2 `t3.micro` + Security Group) com `LabInstanceProfile`; depois `destroy` | [terraform/notifications](https://github.com/gabrielreis354/devops_20262/tree/b07446dd9aaf07a20c53eb00b9b57b4f607676d5/terraform/notifications) |
| ECR + deploy | Imagem publicada no Amazon ECR com as tags `sha-f6e4abd` e `latest`; a EC2 puxou a imagem pelo `LabInstanceProfile`; `GET /health` retornou **HTTP 200** e `POST /notifications/send` retornou **201** | [evidencia-aws.txt](https://github.com/gabrielreis354/devops_20262/blob/b07446dd9aaf07a20c53eb00b9b57b4f607676d5/terraform/notifications/evidencia-aws.txt) |
| CI e CD | Workflows de lint → test → build → push no ECR e de deploy com health check | [notifications-ci.yml](https://github.com/gabrielreis354/devops_20262/blob/b07446dd9aaf07a20c53eb00b9b57b4f607676d5/.github/workflows/notifications-ci.yml) · [notifications-cd.yml](https://github.com/gabrielreis354/devops_20262/blob/b07446dd9aaf07a20c53eb00b9b57b4f607676d5/.github/workflows/notifications-cd.yml) |

Não tenho screenshots; a evidência é o código, os resultados dos comandos e o arquivo de evidência da AWS.

## Observações

- **Custo e limpeza:** ao terminar o health check, rodei `terraform destroy` e apaguei o repositório do ECR. Conferi na AWS: **0 instâncias EC2, 0 repositórios ECR e 0 Security Groups** do projeto.
- **O que não foi executado de fato:** os workflows de CI e CD **não rodaram no GitHub Actions** (exigem os secrets temporários do Lab no repositório). O push no ECR e o deploy foram feitos à mão, com os mesmos passos que o pipeline automatiza.
- **Achados ao implementar (diferenças do roteiro):**
  1. `t2.micro`, tipo do roteiro, **não é elegível ao free tier** nesta conta; usei `t3.micro` (parametrizado em `instance_type`).
  2. O `userdata.sh` do roteiro instala `awscli` com `yum`, mas a Amazon Linux 2023 já traz a AWS CLI v2; instalei só o Docker.
  3. O E2E do roteiro usa `/orders` e `orderId` numérico, mas a `technova-api` real usa `/api/orders` com id numérico; o serviço passou a comparar o `orderId` como texto.
  4. Meu primeiro script de E2E **passou sem rodar o E2E**: o caminho `tests/e2e/` foi lido como padrão a ignorar e só os testes unitários rodaram. Corrigi e conferi que os 3 testes E2E aparecem na saída.
- **Credenciais:** usadas só em arquivo temporário fora do git e apagadas ao final.
