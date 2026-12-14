# Entrega — Prova do Segundo Bimestre (Parte Prática)

**Aluno:** Emilly Santos de Oliveira  
**RA:** 4023575  
**Data:** 10/12/2026

## Repositório

- URL: https://github.com/leonidas-alt/implement_Moodle

---

## Evidências

### Entregável 1 — Docker Local ✅

`docker compose up -d` executado dentro de `docker/`, usando `docker-compose.yml` com os serviços `db` (PostgreSQL 15) e `moodle` (build a partir do Dockerfile local). O contêiner Moodle escuta na porta 8080 internamente, mapeada para `8080:80` no host — acesso em `http://localhost:8080`.

Arquivos entregues:
- [`docker/docker-compose.yml`](https://github.com/leonidas-alt/implement_Moodle/blob/main/docker/docker-compose.yml) — orquestra Moodle 4.x + PostgreSQL 15 com healthcheck no banco antes de iniciar o app
- [`docker/Dockerfile`](https://github.com/leonidas-alt/implement_Moodle/blob/main/docker/Dockerfile) — imagem customizada do Moodle
- [`docker/.env.example`](https://github.com/leonidas-alt/implement_Moodle/blob/main/docker/.env.example) — template de variáveis de ambiente (nunca o `.env` real)

---

### Entregável 2 — Terraform ✅

Infraestrutura completa na região `us-east-1`, organizada em três módulos independentes:

| Módulo | Recursos provisionados |
|--------|------------------------|
| [`networking`](https://github.com/leonidas-alt/implement_Moodle/blob/main/terraform/modules/networking/main.tf) | VPC (`10.0.0.0/16`), subnet pública (`10.0.1.0/24` / us-east-1a), 2 subnets privadas (`10.0.2.0/24` / us-east-1a e `10.0.3.0/24` / us-east-1b), Internet Gateway, Route Table pública, Security Group EC2 (portas 80 e 22), Security Group RDS (porta 5432 restrita ao SG da EC2) |
| [`compute`](https://github.com/leonidas-alt/implement_Moodle/blob/main/terraform/modules/compute/main.tf) | Data source AMI Amazon Linux 2023 (`most_recent`), data source `LabInstanceProfile` (sem criar IAM), `aws_key_pair`, `aws_instance` t3.medium com `user_data.sh` via `templatefile()` que instala Docker e sobe o Moodle automaticamente no primeiro boot |
| [`database`](https://github.com/leonidas-alt/implement_Moodle/blob/main/terraform/modules/database/main.tf) | `aws_db_subnet_group` cobrindo 2 AZs, `aws_db_instance` RDS PostgreSQL 17 / `db.t3.micro` / 20 GB gp2 / `publicly_accessible = false` |

Raiz do Terraform:
- [`terraform/main.tf`](https://github.com/leonidas-alt/implement_Moodle/blob/main/terraform/main.tf) — integra os três módulos com passagem explícita de outputs entre eles
- [`terraform/variables.tf`](https://github.com/leonidas-alt/implement_Moodle/blob/main/terraform/variables.tf) — variáveis com `sensitive = true` para `db_password` e `moodle_admin_pass`
- [`terraform/outputs.tf`](https://github.com/leonidas-alt/implement_Moodle/blob/main/terraform/outputs.tf) — expõe `ec2_public_dns`, `rds_endpoint` e `vpc_id`
- [`terraform/versions.tf`](https://github.com/leonidas-alt/implement_Moodle/blob/main/terraform/versions.tf) — provider AWS com versão fixada
- [`terraform/terraform.tfvars.example`](https://github.com/leonidas-alt/implement_Moodle/blob/main/terraform/terraform.tfvars.example) — modelo de variáveis (o `terraform.tfvars` real está no `.gitignore`)

Outputs após o `terraform apply`:

```
ec2_public_dns = "ec2-54-159-50-213.compute-1.amazonaws.com"
rds_endpoint   = "moodle-challenge-rds.cicnl1gbmfuv.us-east-1.rds.amazonaws.com:5432"
vpc_id         = "vpc-0223337c43b7a2cc8"
```

---

### Entregável 3 — Documento de Arquitetura ✅

- [`docs/architecture-design.md`](https://github.com/leonidas-alt/implement_Moodle/blob/main/docs/architecture-design.md) — documento completo com:
  - Visão geral da solução e restrições do AWS Learn Lab
  - Diagrama Mermaid da arquitetura (VPC, subnets, EC2, RDS, SGs)
  - Tabela de decisões de design com justificativas (tipo de instância, engine do banco, topologia de rede, IAM via data source, ausência de HTTPS)
  - Descrição de cada componente (VPC, subnets, IGW, route tables, SGs, EC2, RDS)
  - Seção de segurança (isolamento de rede, menor privilégio nos SGs, gestão de credenciais, estado do Terraform)
  - Análise de escalabilidade e custo estimado (~$48,20/mês On-Demand)

---

### Entregável 4 — CI/CD ✅

- [`terraform-plan.yml`](https://github.com/leonidas-alt/implement_Moodle/blob/main/.github/workflows/terraform-plan.yml) — acionado via `workflow_dispatch`; autentica na AWS com `aws-actions/configure-aws-credentials@v4`, instala Terraform 1.7, executa `terraform init -backend=false` e `terraform plan -out=tfplan`, publica o resumo do plano no `GITHUB_STEP_SUMMARY`; variáveis sensíveis (`db_password`, `moodle_admin_pass`, chave SSH) injetadas via GitHub Secrets (`TF_VAR_*`)
- [`terraform-validate.yml`](https://github.com/leonidas-alt/implement_Moodle/blob/main/.github/workflows/terraform-validate.yml) — executa `terraform validate` em push/PR para garantir sintaxe válida

---

### Entregável 5 — Kiro e Kiro Specs ✅

Spec criada em [`.kiro/specs/moodle-aws-challenge/`](https://github.com/leonidas-alt/implement_Moodle/tree/main/.kiro/specs/moodle-aws-challenge):

| Arquivo | Conteúdo |
|---------|----------|
| [`requirements.md`](https://github.com/leonidas-alt/implement_Moodle/blob/main/.kiro/specs/moodle-aws-challenge/requirements.md) | Requisitos funcionais e não-funcionais com restrições do Learn Lab |
| [`design.md`](https://github.com/leonidas-alt/implement_Moodle/blob/main/.kiro/specs/moodle-aws-challenge/design.md) | Design técnico detalhado da solução: VPC, módulos Terraform, fluxo de dependências |
| [`tasks.md`](https://github.com/leonidas-alt/implement_Moodle/blob/main/.kiro/specs/moodle-aws-challenge/tasks.md) | Checklist de tarefas ordenado por dependência, do ambiente local até o deploy AWS |

O Kiro foi utilizado como copiloto ao longo de toda a implementação: a spec guiou a criação dos módulos Terraform, a escrita do `user_data.sh`, o documento de arquitetura e os comentários explicativos nos arquivos `.tf`. Os `TODO` presentes nos arquivos foram sugeridos pelo Kiro para indicar pontos de atenção ao revisor.

---

### Entregável 6 — Testes e Organização ✅

**Testes automatizados — 64/64 passando:**

```
platform linux -- Python 3.14.4, pytest-9.2.0
collected 64 items

tests/test_architecture_template_sections.py    .        [  1%]
tests/test_compose_no_hardcoded_creds.py        .....    [  9%]
tests/test_dockerfile_extensions.py            ............ [ 28%]
tests/test_docs_exist.py                        ........  [ 40%]
tests/test_gitignore_patterns.py                ..       [ 43%]
tests/test_health_check.py                      ......   [ 53%]
tests/test_terraform_module_structure.py        .......... [ 68%]
tests/test_todo_comments.py                     ................... [ 98%]
tests/test_workflow_step_comments.py            .        [100%]

64 passed in 0.67s
```

**Commits semânticos** (histórico completo no repositório):

```
6b66434 feat: infraestrutura completa + evidencias de execucao
9b91efc docs: alinhar architecture-design.md com a implementação Terraform
b8e80fd fix: chave publica SSH via secret no CI
378dd84 ci: dispara terraform-validate workflow
4b90ead ci: forca re-execucao do workflow
bf144b6 fix: remove condicao hashFiles do terraform-validate
d71174f fix: corrige sintaxe do hashFiles no terraform-validate.yml
cae2434 fix: secrets e modulos Terraform
975bab1 fix: corrige nomes dos secrets no terraform-plan.yml
c796585 feat: infraestrutura Terraform, documento de arquitetura e CI/CD
```

[Link para o histórico completo de commits](https://github.com/leonidas-alt/implement_Moodle/commits/main)

---

## Recursos AWS Provisionados

### EC2

| Campo | Valor |
|-------|-------|
| ID | `i-072bf8a3a1991bd02` |
| Estado | `running` |
| Tipo | `t3.medium` |
| DNS público | `ec2-54-159-50-213.compute-1.amazonaws.com` |

### RDS PostgreSQL

| Campo | Valor |
|-------|-------|
| ID | `moodle-challenge-rds` |
| Estado | `available` |
| Engine | PostgreSQL 17 |
| Classe | `db.t3.micro` |
| Acesso público | `false` |

### Moodle acessível via HTTP

```
HTTP Status: 200
URL: http://ec2-54-159-50-213.compute-1.amazonaws.com/login/index.php
Tempo de resposta: 0.70s
```

---

## Observações

- O AWS Learn Lab bloqueia a criação de recursos IAM — o `LabInstanceProfile` pré-existente é referenciado via `data "aws_iam_instance_profile"` no módulo `compute`, nunca como `resource`.
- HTTPS não é viável no Learn Lab (ACM e CloudFront bloqueados); o Moodle é servido em HTTP para fins educacionais.
- O backend do Terraform é local (padrão) porque o Learn Lab bloqueia a criação de tabelas DynamoDB necessárias para o lock de estado remoto com S3.
- `terraform.tfvars`, `docker/.env` e `*.tfstate` estão cobertos pelo `.gitignore` e nunca foram commitados.

## Ferramentas de IA utilizadas

Kiro (copiloto DevOps) — utilizado para geração e revisão dos módulos Terraform, escrita do `user_data.sh`, criação da spec em `.kiro/specs/`, documentação de arquitetura e comentários explicativos nos arquivos `.tf`.
