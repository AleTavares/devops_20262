# Entrega — Aula 10: Terraform Automatizado e CD Pipelines

**Aluno:** Gabriel Carneiro da Silva
**RA:** 6325300
**Data:** 11/12/2026

## Repositório

- URL: https://github.com/gcdsofc/unifaat-devops-portfolio
- Pasta da aula: https://github.com/gcdsofc/unifaat-devops-portfolio/tree/main/aula-10
- Workflows:
  - Plan no PR: https://github.com/gcdsofc/unifaat-devops-portfolio/blob/main/.github/workflows/terraform-plan-aula10.yml
  - Apply no merge: https://github.com/gcdsofc/unifaat-devops-portfolio/blob/main/.github/workflows/terraform-apply-aula10.yml
  - CD: https://github.com/gcdsofc/unifaat-devops-portfolio/blob/main/.github/workflows/cd-aula10.yml
- Análise: https://github.com/gcdsofc/unifaat-devops-portfolio/blob/main/aula-10/gitops-cd-analise.md
- Runbook de rollback: https://github.com/gcdsofc/unifaat-devops-portfolio/blob/main/aula-10/docs/runbook-rollback.md

## Evidências

- [x] Workflow `terraform-plan.yml` (fmt + validate + plan) postando o plan como comentário no PR, com alerta de destroy e falhando se o plan falhar
- [x] Workflow `terraform-apply.yml` com `apply -auto-approve` no push para a `main`
- [x] Autenticação com as 3 credenciais temporárias da sessão do Lab via `aws-actions/configure-aws-credentials@v4` (OIDC documentado como o padrão de produção)
- [x] Pipeline CD: lint → test → build-push (`amazon-ecr-login`) → deploy
- [x] Deploy Recreate via SSH (`appleboy/ssh-action`), com login no ECR antes do pull
- [x] Health check pós-deploy com retry (dentro da EC2 e externo), falhando o pipeline se não responder
- [x] `gitops-cd-analise.md` e `docs/runbook-rollback.md`
- [ ] Screenshots dos workflows no GitHub: pendentes, dependem dos secrets (ver Observações)

### O que foi executado de verdade no Learner Lab (11/12/2026)
- State remoto: bucket S3 `technova-tfstate-<conta>` (versionado, criptografado) + DynamoDB `technova-tf-lock`
  ([saída](https://github.com/gcdsofc/unifaat-devops-portfolio/blob/main/aula-10/evidencias/bootstrap-backend-output.txt))
- `terraform plan`: **3 to add** ([saída](https://github.com/gcdsofc/unifaat-devops-portfolio/blob/main/aula-10/evidencias/terraform-plan-output.txt))
- `terraform apply`: EC2 t3.micro + SG + key pair criados; o `user_data` subiu a imagem do ECR ([saída](https://github.com/gcdsofc/unifaat-devops-portfolio/blob/main/aula-10/evidencias/terraform-apply-output.txt))
- Deploy Recreate via SSH com o mesmo `deploy.sh` do pipeline (`sha-55cf83f`), rollback para `1.0.0` e retorno para `1.0.1`, todos com health check OK
  ([saída](https://github.com/gcdsofc/unifaat-devops-portfolio/blob/main/aula-10/evidencias/deploy-rollback-output.txt))

### Bônus
- [x] Plan que detecta destroy/replace e destaca no comentário
- [x] Comentário do plan atualizado (não duplicado)
- [x] Deploy rastreável pela tag `sha-<commit>` (GITHUB_SHA)
- [x] `terraform fmt -check` no workflow de plan
- [x] Job de deploy com `environment: production` (basta ativar "required reviewers")

## Evidência do Pipeline Rodando

- PR com os workflows: https://github.com/gcdsofc/unifaat-devops-portfolio/pull/5
- Lint + Test e Build do CI passaram no PR. O **Terraform Plan falhou de propósito**, com a mensagem
  "Configure os secrets AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY e AWS_SESSION_TOKEN".

## Observações

- Os workflows de Terraform e o deploy do CD **precisam dos secrets do Learner Lab**
  (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_SESSION_TOKEN`, `EC2_HOST`, `EC2_SSH_KEY`),
  que expiram a cada sessão. Eles ainda não foram cadastrados no repositório, por isso as
  execuções no GitHub param no step de verificação. Plan, apply, deploy e rollback foram
  executados localmente contra o **mesmo state remoto** que o GitHub Actions usa. Depois de
  cadastrar os secrets, basta "Re-run" ou `workflow_dispatch`.
- No Lab, o provider AWS não consegue gerenciar `aws_s3_bucket` (SCP nega
  `s3:GetBucketObjectLockConfiguration`), então o backend é criado por `bootstrap/bootstrap-backend.sh` (AWS CLI).
- O AI review da aula 09 bloqueou este PR por um **falso positivo** (`http_tokens = "required"`, IMDSv2).
  A regra foi corrigida e o caso documentado em `aula-09/ia-cicd-analise.md`.

## Ferramentas de IA utilizadas

Claude Code (Anthropic): gerou Terraform, workflows, scripts e documentação, e executou
bootstrap, plan, apply, deploy e rollback com as credenciais da sessão do Lab.
