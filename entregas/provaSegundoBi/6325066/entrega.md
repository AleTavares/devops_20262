# Entrega — Prova do Segundo Bimestre (Parte Prática)

**Aluno:** Maximus Ponciano
**RA:** 6325066
**Data de entrega:** 10/12/2026

## Fork do Desafio

- URL do fork: https://github.com/MaximusPonciano/implement_Moodle
- Branch principal com a solução: `main` (desenvolvida em `feature/terraform-aws` e integrada via Pull Request)
- Commit final: https://github.com/MaximusPonciano/implement_Moodle/commit/c610102

## Evidências

> Todas as evidências (screenshots, código, documentos) estão no fork acima.
> Coloque aqui os links diretos para cada uma.

### Entregável 1 — Docker Local
- [x] Screenshot do Moodle em localhost:8080: https://github.com/MaximusPonciano/implement_Moodle/blob/main/screenshots/docker-local-moodle.png
- [x] Screenshot do status dos contêineres (`docker compose ps`): https://github.com/MaximusPonciano/implement_Moodle/blob/main/screenshots/docker-local-ps.png

### Entregável 2 — Terraform
- [x] Módulo `networking`: https://github.com/MaximusPonciano/implement_Moodle/tree/main/terraform/modules/networking
- [x] Módulo `compute` (com `user_data.sh`): https://github.com/MaximusPonciano/implement_Moodle/tree/main/terraform/modules/compute
- [x] Módulo `database` (RDS privado): https://github.com/MaximusPonciano/implement_Moodle/tree/main/terraform/modules/database
- [x] Screenshot `terraform fmt` + `terraform validate`: https://github.com/MaximusPonciano/implement_Moodle/blob/main/screenshots/terraform-validate.png
- [x] Screenshot `terraform plan` sem erros: https://github.com/MaximusPonciano/implement_Moodle/blob/main/screenshots/terraform-plan.png
- [x] Screenshot extra — Moodle rodando na EC2 após `terraform apply`: https://github.com/MaximusPonciano/implement_Moodle/blob/main/screenshots/aws-moodle-live.png

### Entregável 3 — Documento de Arquitetura
- [x] `docs/architecture-design.md`: https://github.com/MaximusPonciano/implement_Moodle/blob/main/docs/architecture-design.md

### Entregável 4 — CI/CD
- [x] `terraform-plan.yml`: https://github.com/MaximusPonciano/implement_Moodle/blob/main/.github/workflows/terraform-plan.yml
- [x] Screenshot da execução no GitHub Actions: https://github.com/MaximusPonciano/implement_Moodle/blob/main/screenshots/actions-terraform-plan.png
- [x] Execuções no GitHub Actions: https://github.com/MaximusPonciano/implement_Moodle/actions

### Entregável 5 — Kiro e Kiro Workflows
- [x] Spec do Kiro em `.kiro/specs/`: https://github.com/MaximusPonciano/implement_Moodle/tree/main/.kiro/specs/compute
- [x] Screenshot do Kiro Workflow: https://github.com/MaximusPonciano/implement_Moodle/blob/main/screenshots/kiro-workflow.jpg
- [x] Descrição: Executei no Kiro o workflow `investigate` (`investigate-compute-module-audit`, concluído em 4m07s) para auditar o módulo `compute` contra a Spec em `.kiro/specs/compute/`. O workflow verificou cada requisito (uso de `LabInstanceProfile`, variáveis `sensitive` sem `default`, `templatefile()` com as 5 variáveis do RDS, swap de 2 GB, build com `DOCKER_BUILDKIT=0` e outputs `public_ip`/`public_dns`) e gerou um relatório com evidências por arquivo, todos os itens com PASS. A IA confirmou a correção que eu havia feito manualmente no `user_data.sh` (o build falhava no Amazon Linux 2023 por falta do `buildx`) e deu segurança para seguir com o `terraform apply` no Learner Lab.

### Entregável 6 — Organização
- [x] Screenshot `pytest -v` passando: https://github.com/MaximusPonciano/implement_Moodle/blob/main/screenshots/pytest-passing.png
- [x] Commits semânticos presentes: https://github.com/MaximusPonciano/implement_Moodle/commits/main

## Observações

- **Learner Lab / IAM:** a conta não permite criar IAM Roles; a EC2 usa o instance profile existente `LabInstanceProfile` via data source (o nome `LabRole` não existe como instance profile na conta).
- **Rede:** VPC `10.0.0.0/16` com 2 subnets públicas e 2 privadas em AZs distintas (`us-east-1a`/`us-east-1b`); o RDS PostgreSQL 15 fica privado (`publicly_accessible = false`) e aceita a porta 5432 somente a partir do `sg-app`.
- **Custo:** usei `t3.micro` + `db.t3.micro` (estimativa de ~US$ 25,53/mês, detalhada no documento de arquitetura). Adicionei swap de 2 GB no `user_data.sh` para o build do Moodle caber na memória da `t3.micro`.
- **Problemas resolvidos:** (1) o `Dockerfile` do template não tinha a extensão `pgsql` exigida pelo driver `native/pgsql` do Moodle 4.1; (2) o `docker compose build` falhava no Amazon Linux 2023 por exigir `buildx` ≥ 0.17, resolvido com `DOCKER_BUILDKIT=0 docker build`; (3) o `hadolint` reprovava regras do Dockerfile do template, tratadas no `docker-lint.yml`.
- **Validação E2E:** o ambiente foi aplicado de verdade na AWS (15 recursos), validado com `scripts/health-check.sh` contra o DNS público da EC2 e destruído com `terraform destroy` ao final.
- **Segurança:** nenhum `.env`, `terraform.tfvars`, `*.tfstate` ou chave privada versionado; os secrets do workflow (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_SESSION_TOKEN`) ficam em GitHub Secrets. A suíte `pytest` passa com 64/64 testes sem alterar a pasta `tests/`.

## Ferramentas de IA utilizadas

- **Antigravity (Google):** assistente principal durante o desenvolvimento — apoio no planejamento das fases, escrita e revisão dos módulos Terraform, `user_data.sh`, workflow `terraform-plan.yml`, documento de arquitetura e revisões de código/segurança. Todo o código foi revisado e validado por mim antes de cada commit.
- **Kiro:** criação/revisão da Spec do módulo `compute` (`.kiro/specs/compute/`) e execução do Kiro Workflow `investigate` para auditoria do módulo.
