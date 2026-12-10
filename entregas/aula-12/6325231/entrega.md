# Entrega — Aula 12 (TF)

**Aluno:** Andreyh Rodrigues de Souza
**RA:** 6325231
**Data:** 10/12/2026

## Fork do projeto

- URL: https://github.com/Andreyh117/implement_Moodle
- Commit desta semana: https://github.com/Andreyh117/implement_Moodle/commit/80ef894

> **Transparência:** o desenvolvimento do desafio foi concentrado entre 01/12 e 10/12/2026, e não distribuído semana a semana. Por isso este relatório cobre a parte do trabalho correspondente ao tema desta aula e aponta o commit real em que ela aparece. O uso de IA (Claude Code e Kiro) está registrado em [`docs/uso-de-ia.md`](https://github.com/Andreyh117/implement_Moodle/blob/main/docs/uso-de-ia.md).

## O que foi feito nesta aula

Criei a estrutura `terraform/` com os três módulos:

- [`networking`](https://github.com/Andreyh117/implement_Moodle/tree/main/terraform/modules/networking): VPC, subnet pública, duas privadas em AZs diferentes, Internet Gateway, route table e os Security Groups (o do RDS só aceita a porta 5432 vinda do SG da EC2).
- [`compute`](https://github.com/Andreyh117/implement_Moodle/tree/main/terraform/modules/compute): EC2 com `LabInstanceProfile` e key pair.
- [`database`](https://github.com/Andreyh117/implement_Moodle/tree/main/terraform/modules/database): RDS PostgreSQL em subnets privadas, com `publicly_accessible = false`.

`terraform init` e `terraform validate` passaram. Na raiz, `versions.tf` fixa o provider, e os outputs `ec2_public_dns`, `rds_endpoint` e `vpc_id` seguem a rubrica.

Comecei o [`docs/architecture-design.md`](https://github.com/Andreyh117/implement_Moodle/blob/main/docs/architecture-design.md) a partir do template, com os componentes e as decisões de rede. No commit seguinte ([`f44b95f`](https://github.com/Andreyh117/implement_Moodle/commit/f44b95f)) registrei os hashes do provider para Linux, macOS e Windows no `.terraform.lock.hcl`, para o `init` funcionar na máquina do avaliador.

**Próximo passo naquele momento:** o `user_data.sh` e o `terraform plan` com credenciais reais.

## Dificuldades encontradas

- **Instance profile:** quatro guias do template usam `data "aws_iam_instance_profile" { name = "LabRole" }`. No Learner Lab, `LabRole` é a *role*, e o instance profile se chama `LabInstanceProfile`. Seguir o guia faria o plan falhar com `NoSuchEntity`. Conferi o nome real na conta antes de escrever o módulo.
- **HCL inválido nos exemplos:** o `security-practices.md` usa `\` para quebrar strings de `description`, o que quebra o `terraform validate`. Usei strings únicas.
- **Arquivos citados que não existem** (`backend.tf.example`, stubs de `variables.tf`): criei o que faltava a partir da rubrica, em vez de procurar os arquivos.
