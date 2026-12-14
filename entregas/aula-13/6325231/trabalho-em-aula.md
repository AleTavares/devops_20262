# Trabalho em Aula — Aula 13: Microserviço com Pipeline E2E

**Aluno:** Andreyh Rodrigues de Souza
**RA:** 6325231
**Data:** Aula 13 (executado e entregue em 10/12/2026)

## O que consegui concluir

- [x] Microserviço technova-notifications rodando com testes: 13 testes, 95% de cobertura (limite de 80% configurado no Jest)
- [x] Container buildando e respondendo health check: multi-stage, o build roda lint + testes, usuário não-root, `HEALTHCHECK`
- [x] Pipeline CI publicando no Amazon ECR: lint → test → E2E → build/push (`sha-55285fe` + `latest`)
- [x] Terraform validado (EC2 + SG + LabInstanceProfile): `terraform validate` OK e **aplicado de verdade** pelo CD
- [x] Pipeline CD + health check: staging → production, cada um com `terraform apply` e health check com retry; depois, destroy dos dois ambientes
- [x] Integração technova-api → notifications: `POST /orders` notifica o serviço; se ele estiver fora, o pedido é criado com `notificationSent: false`
- [x] Teste E2E do fluxo completo: 3/3, sem mocks, local e no CI

## Evidências

- **Código e documentação:** [portfólio — aula-13/](https://github.com/Andreyh117/unifaat-devops-portfolio/tree/main/aula-13) ([README](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/aula-13/README.md))
- **PR com lint, test, E2E e AI review verdes:** [PR #11](https://github.com/Andreyh117/unifaat-devops-portfolio/pull/11)
- **CI verde publicando no ECR:** [run 48689579203](https://github.com/Andreyh117/unifaat-devops-portfolio/actions/runs/48689579203) · [screenshot](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/aula-13/screenshots/01-ci-verde-ecr.png)
- **CD staging → production com health check:** [run 48689867554](https://github.com/Andreyh117/unifaat-devops-portfolio/actions/runs/48689867554) · [screenshot](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/aula-13/screenshots/02-cd-staging-production.png)
- **`/health` das duas EC2 (`t3.micro`, `LabInstanceProfile`) e imagem no ECR:** [screenshot](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/aula-13/screenshots/03-aws-health-ecr.png)
- **E2E pedido → notificação:** [screenshot](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/aula-13/screenshots/04-e2e.png)
- **Destroy ao final** (`Destroy complete! Resources: 2 destroyed.` em cada ambiente): [run 48690571616](https://github.com/Andreyh117/unifaat-devops-portfolio/actions/runs/48690571616)
- **Workflows:** [notifications-ci.yml](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/.github/workflows/notifications-ci.yml) · [notifications-cd.yml](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/.github/workflows/notifications-cd.yml)

## Observações

Consegui completar todos os itens. Diferenças em relação ao código-base do enunciado, e por quê:

- **Node 20 em vez de 18** (o 18 está fora de suporte) e `fetch` nativo em vez de `axios`. Na chamada ao notifications, coloquei um **timeout de 2 s** (`AbortSignal.timeout`) para um serviço lento não travar o pedido.
- **O CD implanta a tag imutável `sha-<commit>`, nunca `latest`:** uma `validation` no Terraform rejeita `:latest`. Assim o rollback (`workflow_dispatch` com `image_tag`) é confiável.
- **Deploy imutável:** imagem nova gera `user_data` novo e uma instância nova (`user_data_replace_on_change` + `create_before_destroy`). Não há SSH no deploy, e a porta 22 fica fechada por padrão.
- **Sem `AMI_ID`/`KEY_NAME` em secrets:** a AMI do Amazon Linux 2023 vem de um data source. Staging e production usam o mesmo código, com **workspaces** e states separados no S3 (com lock).
- **O e-mail do cliente não aparece no log** do serviço (dado pessoal).
- Usei IA (Claude Code) como apoio para escrever e revisar o código; todas as execuções acima são reais e estão nos links.
