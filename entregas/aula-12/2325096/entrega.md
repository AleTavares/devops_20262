# Entrega — Aula 12 (TF)

**Aluno:** Eloísa Brandão
**RA:** 2325096
**Data:** 30/11/2026

## Fork do projeto

- URL: https://github.com/brandelas/implement_Moodle
- Commit desta etapa: https://github.com/brandelas/implement_Moodle/commit/a4e5aa91d586908f7984289df7296e442612b2fe

## O que foi feito nesta aula

Progresso registrado nos commits de 25/11/2026 que completam a infraestrutura Terraform:

- `feat(terraform)` ([b15f2b2](https://github.com/brandelas/implement_Moodle/commit/b15f2b2924c2a7d86e315ad21096979cb937d899)): configuração raiz (`main.tf`, `variables.tf`, `outputs.tf`, `versions.tf`) integrando `networking → database → compute`, com outputs `vpc_id`, `ec2_public_dns`, `rds_endpoint` e `moodle_url`.
- `feat(database)` ([67a8d72](https://github.com/brandelas/implement_Moodle/commit/67a8d725b38a25f3f1166e13807f1bdebe0c2e4f)): RDS PostgreSQL 15 `db.t3.micro`, `publicly_accessible = false`, DB Subnet Group nas subnets privadas e outputs de conexão; usuário e senha entram como variáveis `sensitive`.
- `feat(compute)` ([a4e5aa9](https://github.com/brandelas/implement_Moodle/commit/a4e5aa91d586908f7984289df7296e442612b2fe)): EC2 `t3.micro` com Amazon Linux 2023, `iam_instance_profile = "LabInstanceProfile"`, IMDSv2 obrigatório, `user_data.sh` (Docker + Compose v2 + `docker compose up -d`) e `docker-compose.prod.yml` apontando para o RDS.
- `fix(networking)` ([946bc2e](https://github.com/brandelas/implement_Moodle/commit/946bc2eb1a11a0264ce2a3f38383b8af5d21bbff)): descrições dos security groups em ASCII.

Ainda não pronto nesta etapa: o workflow `terraform-plan.yml` e as evidências. Próximo passo: implementar o plan no CI e validar `fmt`/`validate`/`plan`.

## Dificuldades encontradas

As descrições dos security groups usavam o caractere "—" (travessão). A API da AWS só aceita um conjunto restrito de caracteres ASCII no campo `description`, então troquei por texto ASCII simples. Outro ponto foi passar as credenciais do banco para a EC2 sem deixá-las em texto no código: elas entram por variáveis `sensitive`, vão para o `user_data` codificadas em Base64 via `templatefile()` e o script gera o `.env` com `chmod 600`. Base64 não é criptografia, e os valores também ficam no state; isso está documentado no `docs/architecture-design.md`.
