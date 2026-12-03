# Trabalho em Aula — Aula 15: Apresentação Final

**Aluno:** Carina Gonçalves dos Santos Dalpino
**RA:** 6325109
**Data:** [PREENCHER: data da aula]

> **Atenção, Carina:** os campos marcados com **[PREENCHER]** só você sabe (o que foi dito e demonstrado em sala, e as avaliações dos colegas). O resto foi montado com base nos repositórios. Revise antes de entregar.

## Minha Apresentação
- Link do portfólio (público): https://github.com/CarinaDalpino/unifaat-devops-portfolio
- Resumo da arquitetura demonstrada:
  - Repositório no GitHub com o código de cada aula (`aula-01` a `aula-10`) e os workflows de CI/CD na raiz (`.github/workflows/`).
  - Aplicação: `technova-api` em Node.js/Express, empacotada em Docker (`aula-10/technova-api`).
  - Infraestrutura como código com Terraform no AWS Academy Learner Lab (`us-east-1`): backend remoto em S3, VPC, Security Group, EC2 e ECR (`aula-10/terraform`). Nas aulas anteriores: IAM (aula 03), VPC + EC2 (aula 04), RDS + state remoto (aula 05) e módulos reutilizáveis dev/staging (aula 06).
  - Nos workflows: `terraform-plan.yml` (plan comentado no PR), `terraform-apply.yml` (apply no merge), `cd.yml`, `ci.yml`, `ai-review.yml` e `security-scan.yml`.
- Pipeline demonstrado (CI → Amazon ECR → deploy): `cd.yml`, em 4 jobs: **lint → test → build e push da imagem no Amazon ECR → deploy na EC2** com estratégia Recreate via SSH (`docker pull` do ECR, para o container atual e sobe o novo), seguido de health check em `/health`. As credenciais do Learner Lab (incluindo `AWS_SESSION_TOKEN`) vêm de secrets. Evidências no repositório: `aula-10/screenshots/cd-pipeline-green.png`, `apply-success.png`, `health-check-pass.png` e `plan-pr-comment.png`.
- Integração de IA demonstrada (A/B/C): **Opção A, review de PR com IA.** O workflow `ai-review.yml` roda `.github/scripts/ai-review.js` sobre o diff do PR e posta um comentário. Importante: o script usa análise por regras (pattern matching para secrets, `eval`, injection etc.), não chama um modelo; o próprio script diz que em produção chamaria o Bedrock ou OpenAI. Evidência: `aula-09/screenshots/ai-review-comment.png` e `quality-gate-block.png`. Na aula 14 projetei também, sem executar na AWS, o agente DevOps Guardian com Bedrock (`entregas/aula-14/6325109/bedrock-agent/`).
- Disaster Recovery (bônus): fiz o runbook de rollback (`aula-10/docs/runbook-rollback.md`) e, na aula 14, experimentos de chaos com Docker local. Resultado real: após `docker kill` o container **não** voltou sozinho com `restart: unless-stopped`, e o RTO manual foi de 31,2 s. Detalhes em `entregas/aula-14/6325109/chaos-experiments/game-day-report.md`.
- Maior lição da jornada Aula 01 → 15: [PREENCHER com as suas palavras. Sugestão baseada no que está nos registros: sair de comandos manuais (Aula 01-02, `docker run` e `docker compose`) para tudo versionado e automatizado, e aprender nos experimentos de chaos que uma configuração como `restart: unless-stopped` precisa ser testada, e não assumida.]

Lições (roteiro do enunciado):
- **Estado na Aula 01:** [PREENCHER] — no repositório, a aula 01 é um app Node.js com Dockerfile e evidência em print.
- **O que mudou:** deploy manual → pipeline com lint, testes, imagem no ECR e deploy com health check; infraestrutura criada por Terraform com plan no PR.
- **Maior desafio técnico:** [PREENCHER]
- **O que faria diferente:** [PREENCHER] — pontos que vi nos registros: os workflows de CI/CD foram feitos com secrets temporários do Learner Lab, que expiram a cada sessão; o review de IA é por regras e poderia chamar um modelo de verdade.
- **Próximo passo na jornada DevOps:** [PREENCHER]

## Avaliação por Pares

> **[PREENCHER]** Esta tabela registra as avaliações que você deu em sala a 3 colegas. Não tenho esses dados e não vou inventá-los. Use "Sim/Parcial/Não" e nota de 1 a 5, com feedback específico e construtivo.

| Apresentador | Pipeline | Portfólio | Demo Clara | Nota (1-5) | Feedback |
|--------------|----------|-----------|------------|------------|----------|
| [PREENCHER: Nome 1] | | | | | |
| [PREENCHER: Nome 2] | | | | | |
| [PREENCHER: Nome 3] | | | | | |
