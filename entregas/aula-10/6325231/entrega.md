# Entrega — Aula 10: Terraform Automatizado e CD Pipelines

**Aluno:** Andreyh Rodrigues de Souza
**RA:** 6325231
**Data:** 10/12/2026

## Repositório

- URL: https://github.com/Andreyh117/unifaat-devops-portfolio
- Projeto: https://github.com/Andreyh117/unifaat-devops-portfolio/tree/main/aula-10
- Análise: [`gitops-cd-analise.md`](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/aula-10/gitops-cd-analise.md) · Runbook: [`docs/runbook-rollback.md`](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/aula-10/docs/runbook-rollback.md)
- Workflows (na raiz, onde o GitHub Actions os executa): [terraform-plan.yml](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/.github/workflows/terraform-plan.yml) · [terraform-apply.yml](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/.github/workflows/terraform-apply.yml) · [cd.yml](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/.github/workflows/cd.yml) · [terraform-destroy.yml](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/.github/workflows/terraform-destroy.yml)

## Evidências

- [x] Workflow `terraform-plan.yml` postando o plan como comentário no PR ([PR #7](https://github.com/Andreyh117/unifaat-devops-portfolio/pull/7))
- [x] Workflow `terraform-apply.yml` aplicando no merge para main ([run 48634584975](https://github.com/Andreyh117/unifaat-devops-portfolio/actions/runs/48634584975): 8 recursos criados)
- [x] Autenticação na AWS via credenciais temporárias de sessão do Lab (3 secrets); OIDC documentado como o ideal de produção
- [x] Pipeline CD completo: lint → test → build → push (ECR) → deploy ([run 48635987177](https://github.com/Andreyh117/unifaat-devops-portfolio/actions/runs/48635987177))
- [x] Deploy Recreate via SSH na EC2, com login no ECR antes do pull (pela role do `LabInstanceProfile`, sem credenciais na EC2)
- [x] Health check pós-deploy com retry, falhando o pipeline se não responder
- [x] `gitops-cd-analise.md` preenchido
- [x] Screenshots: plan no PR, apply após merge, pipeline CD verde e health check
- [x] Bônus: `terraform fmt -check` no plan, comentário atualizado (não duplicado), destroy detectado no plan exige o label `allow-destroy`, workflow separado de destroy com confirmação manual, deploy rastreável pelo commit gravado na imagem, notificação de deploy no commit e GitHub Environment `production`

## Evidência do Pipeline Rodando

### Plan como comentário no PR

![Plan no PR](https://raw.githubusercontent.com/Andreyh117/unifaat-devops-portfolio/main/aula-10/screenshots/plan-pr-comment.png)

### Apply executado após o merge

![Apply](https://raw.githubusercontent.com/Andreyh117/unifaat-devops-portfolio/main/aula-10/screenshots/apply-success.png)

### Pipeline CD completo

![CD verde](https://raw.githubusercontent.com/Andreyh117/unifaat-devops-portfolio/main/aula-10/screenshots/cd-pipeline-green.png)

### Health check no log (deploy e rollback)

![Health check](https://raw.githubusercontent.com/Andreyh117/unifaat-devops-portfolio/main/aula-10/screenshots/health-check-pass.png)

## Rollback testado

| Passo | Execução | `/health` |
|---|---|---|
| Deploy (push) | [48635166100](https://github.com/Andreyh117/unifaat-devops-portfolio/actions/runs/48635166100) | 1.3.0 |
| Rollback `image_tag=1.2.1` | [48635443396](https://github.com/Andreyh117/unifaat-devops-portfolio/actions/runs/48635443396) | 1.2.1 |
| Volta para `sha-d337f2f` | [48635635107](https://github.com/Andreyh117/unifaat-devops-portfolio/actions/runs/48635635107) | 1.3.0 |
| Correção 1.3.1 (push) | [48635987177](https://github.com/Andreyh117/unifaat-devops-portfolio/actions/runs/48635987177) | 1.3.1 + commit da imagem |

**O teste de rollback revelou um bug real:** o deploy injetava o commit atual da `main` no container. Depois de um rollback, o `/health` mostraria o commit errado. A correção ([PR #10](https://github.com/Andreyh117/unifaat-devops-portfolio/pull/10)) grava o commit na imagem durante o build.

## Uso de IA

Os workflows, o Terraform, os documentos e as evidências foram produzidos com o Claude Code (Anthropic), a meu pedido. A infra e os deploys foram executados de verdade no AWS Academy Learner Lab.
