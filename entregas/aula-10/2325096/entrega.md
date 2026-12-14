# Entrega — Aula 10: Terraform Automatizado e CD Pipelines

**Aluno:** Eloísa Brandão
**RA:** 2325096
**Data:** 30/11/2026

## Repositório

- URL: https://github.com/brandelas/unifaat-devops-portfolio
- Pasta da aula: https://github.com/brandelas/unifaat-devops-portfolio/tree/main/aula-10
- Workflows: https://github.com/brandelas/unifaat-devops-portfolio/tree/main/.github/workflows (`terraform-plan.yml`, `terraform-apply.yml`, `cd.yml`)
- Análise: https://github.com/brandelas/unifaat-devops-portfolio/blob/main/aula-10/gitops-cd-analise.md
- Runbook de rollback: https://github.com/brandelas/unifaat-devops-portfolio/blob/main/aula-10/docs/runbook-rollback.md

> Os workflows ficam em `.github/workflows/` na raiz do portfólio, pois o GitHub Actions não executa workflows em subpastas. Eles só disparam para mudanças em `aula-10/`.

## Evidências

- [x] Workflow `terraform-plan.yml` postando o plan como comentário no PR — [PR #7](https://github.com/brandelas/unifaat-devops-portfolio/pull/7), [`plan-pr-comment.png`](https://github.com/brandelas/unifaat-devops-portfolio/blob/main/aula-10/screenshots/plan-pr-comment.png)
- [x] Workflow `terraform-apply.yml` aplicando no merge para main — [`apply-success.png`](https://github.com/brandelas/unifaat-devops-portfolio/blob/main/aula-10/screenshots/apply-success.png)
- [x] Autenticação na AWS via credenciais temporárias de sessão do Lab (secrets) — `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` e `AWS_SESSION_TOKEN`; nota sobre OIDC em produção no `gitops-cd-analise.md`
- [x] Pipeline CD completo: lint → test → build → push (ECR) → deploy — [PR #8](https://github.com/brandelas/unifaat-devops-portfolio/pull/8), [`cd-pipeline-green.png`](https://github.com/brandelas/unifaat-devops-portfolio/blob/main/aula-10/screenshots/cd-pipeline-green.png)
- [x] Deploy Recreate via SSH na EC2 (login ECR antes do pull)
- [x] Health check pós-deploy funcionando — [`health-check-pass.png`](https://github.com/brandelas/unifaat-devops-portfolio/blob/main/aula-10/screenshots/health-check-pass.png)
- [x] `gitops-cd-analise.md` preenchido
- [x] Screenshots (plan no PR, apply após merge, pipeline CD verde, health check) — [`aula-10/screenshots/`](https://github.com/brandelas/unifaat-devops-portfolio/tree/main/aula-10/screenshots)

## Evidência do Pipeline Rodando

Execução em 30/11/2026 no AWS Academy Learner Lab (`us-east-1`):

- **Plan no PR #7:** fmt, validate e plan com sucesso, comentados automaticamente; AI Review com 0 CRITICAL.
- **Apply após o merge do PR #7:** `Terraform Apply (Aula 10) #1` concluído em 59 s, criando VPC, subnet pública, Internet Gateway, Security Group, key pair e EC2 `t3.micro` (state no backend S3 + DynamoDB).
- **CD após o merge do PR #8:** ESLint → Jest → build/push da imagem `sha-<commit>` no ECR → deploy Recreate na EC2, com status Success em 1m30s.
- **Health check:** `Health check OK (HTTP 200)` com resposta `{"status":"ok","version":"1.0.0"}`.

Observações:

- O Learner Lab havia sido reiniciado; recriei o bucket S3 e a tabela DynamoDB do state remoto via AWS CLI antes de executar o fluxo.
- O rollback está documentado no runbook, mas não foi executado.
- A infraestrutura foi removida com `terraform destroy` ao fim da validação.
