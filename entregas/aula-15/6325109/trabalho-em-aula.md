# Trabalho em Aula — Aula 15: Apresentação Final

**Aluno:** Carina Gonçalves dos Santos Dalpino
**RA:** 6325109
**Data:** 03/12/2026

## Minha Apresentação
- Link do portfólio (público): https://github.com/CarinaDalpino/unifaat-devops-portfolio
- Resumo da arquitetura demonstrada:
  - Repositório no GitHub com o código de cada aula (`aula-01` a `aula-10`) e os workflows de CI/CD na raiz (`.github/workflows/`).
  - Aplicação: `technova-api` em Node.js/Express, empacotada em Docker (`aula-10/technova-api`).
  - Infraestrutura como código com Terraform no AWS Academy Learner Lab (`us-east-1`): backend remoto em S3, VPC, Security Group, EC2 e ECR (`aula-10/terraform`). Nas aulas anteriores: IAM (aula 03), VPC + EC2 (aula 04), RDS + state remoto (aula 05) e módulos reutilizáveis dev/staging (aula 06).
  - Nos workflows: `terraform-plan.yml` (plan comentado no PR), `terraform-apply.yml` (apply no merge), `cd.yml`, `ci.yml`, `ai-review.yml` e `security-scan.yml`.
- Pipeline demonstrado (CI → Amazon ECR → deploy): `cd.yml`, em 4 jobs: **lint → test → build e push da imagem no Amazon ECR → deploy na EC2** com estratégia Recreate via SSH (`docker pull` do ECR, para o container atual e sobe o novo), seguido de health check em `/health`. As credenciais do Learner Lab (incluindo `AWS_SESSION_TOKEN`) vêm de secrets. Evidências no repositório: `aula-10/screenshots/cd-pipeline-green.png`, `apply-success.png`, `health-check-pass.png` e `plan-pr-comment.png`.
- Integração de IA demonstrada (A/B/C): **Opção A, review de PR com IA.** O workflow `ai-review.yml` roda `.github/scripts/ai-review.js` sobre o diff do PR e posta um comentário. O script faz análise por regras (padrões para secrets, `eval`, injection etc.) e não chama um modelo; o próprio script diz que em produção chamaria o Bedrock ou OpenAI. Evidência: `aula-09/screenshots/ai-review-comment.png` e `quality-gate-block.png`. Na aula 14 projetei também, sem executar na AWS, o agente DevOps Guardian com Bedrock (`entregas/aula-14/6325109/bedrock-agent/`).
- Disaster Recovery (bônus): runbook de rollback (`aula-10/docs/runbook-rollback.md`) e, na aula 14, experimentos de chaos com Docker local. Resultado medido: após `docker kill` o container **não** voltou sozinho com `restart: unless-stopped`, e o RTO manual foi de 31,2 s. Detalhes em `entregas/aula-14/6325109/chaos-experiments/game-day-report.md`.
- Maior lição da jornada Aula 01 → 15: automatizar e **testar** em vez de supor. Saí de comandos manuais de Git e Docker para infraestrutura e deploy versionados, e nos experimentos de chaos vi que uma configuração aparentemente segura (`restart: unless-stopped`) não recuperou o container no cenário que eu testei.

## Lições aprendidas
- **Estado na Aula 01:** eu sabia usar Git no básico (branch, add, commit, push) e tinha acabado de aprender o que é um container: escrevi um Dockerfile, fiz `docker build` e `docker run` com mapeamento de portas.
- **O que mudou:** deploy manual virou pipeline com lint, testes, imagem no ECR e deploy com health check. A infraestrutura passou a ser criada por Terraform, com `plan` comentado no PR e `apply` no merge.
- **Maior desafio técnico:** diagnosticar problemas de configuração que não davam erro claro. Na entrega da aula 12, o Moodle recebia a senha nova mas o PostgreSQL continuava com a antiga, porque o `env_file` dos dois serviços apontava para `.env.example`. No mesmo projeto, o CI quebrava por um `hashFiles` no nível do job e por uma regra do hadolint (DL3008).
- **O que faria diferente:** testar as hipóteses de falha e de recuperação desde cedo, e não só no fim, como fiz no experimento de chaos. Também usaria um modelo de verdade no review de PR (hoje é por regras) e um backend remoto de state já nas primeiras aulas de Terraform. Os secrets do Learner Lab expiram a cada sessão, então a pipeline precisa deles atualizados antes de cada demonstração.
- **Próximo passo na jornada DevOps:** observabilidade (métricas, logs e alertas sobre o `/health`, que no meu teste de chaos ninguém monitorava) e um orquestrador como ECS ou Kubernetes para a recuperação automática de verdade.

## Avaliação por Pares

Não há registro das avaliações dos colegas feitas em sala nesta entrega. Não preencho nomes, notas e feedbacks sem dados reais.

| Apresentador | Pipeline | Portfólio | Demo Clara | Nota (1-5) | Feedback |
|--------------|----------|-----------|------------|------------|----------|
| [PREENCHER: Nome 1] | | | | | |
| [PREENCHER: Nome 2] | | | | | |
| [PREENCHER: Nome 3] | | | | | |
