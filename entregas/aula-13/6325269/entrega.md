# Entrega — Aula 13 (TF)

**Aluno:** Sirlande Martins de Oliveira Junior
**RA:** 6325269
**Data:** 09/12/2026

## Fork do projeto

- URL: https://github.com/Sir-Jr/implement_Moodle
- Commit desta semana: https://github.com/Sir-Jr/implement_Moodle/commit/2859840

## O que foi feito nesta aula

Nesta etapa, completei a infraestrutura com os módulos `database` e `compute`. O código desta etapa entrou no fork em 02/12. O `database` cria um RDS PostgreSQL
15 em subnets privadas, sem acesso público, com disco cifrado e um parameter group que obriga SSL (`rds.force_ssl = 1`).
O `compute` cria a EC2 `t3.micro` com Amazon Linux 2023, o `LabInstanceProfile` e IMDSv2 obrigatório, e o
`user_data.sh` automatiza o deploy no boot: cria swap, instala o Docker e o Compose (conferindo o SHA-256 do binário),
clona o fork, grava o `.env` com `chmod 600`, constrói a imagem, sobe o contêiner e instala o Moodle apontando para o
RDS. Depois rodei o `terraform plan` no Learner Lab, revisei o plano e fiz o primeiro `apply` real: o Moodle respondeu
no DNS público da EC2, consegui fazer login, salvei os prints e destruí o ambiente no fim. Ainda faltavam o workflow
`terraform-plan.yml`, o Kiro Workflow e a validação final do Docker local, que foram o próximo passo.

## Dificuldades encontradas

A imagem do template não gera o `config.php` a partir das variáveis de ambiente, então o Moodle abria o instalador web
em vez de conectar ao banco. Resolvi instalando o Moodle por linha de comando (`install.php`) no próprio `user_data.sh`.
A imagem também não tinha a extensão `pgsql` que o driver do PostgreSQL exige, e precisei corrigir o Dockerfile. No
`user_data.sh`, o `%{http_code}` do curl quebrou o `templatefile` do Terraform e o plan falhou sem que o `validate`
acusasse nada; aprendi a escapar como `%%{` e a sempre rodar o plan depois de mexer no script. Como a `t3.micro` tem só
1 GiB de RAM, também previ swap para o build da imagem caber na máquina.
