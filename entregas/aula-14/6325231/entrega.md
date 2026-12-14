# Entrega — Aula 14 (TF)

**Aluno:** Andreyh Rodrigues de Souza
**RA:** 6325231
**Data:** 10/12/2026

## Fork do projeto

- URL: https://github.com/Andreyh117/implement_Moodle
- Commit desta semana: https://github.com/Andreyh117/implement_Moodle/commit/3f8f8ef (estimativa de custo no documento de arquitetura), junto com https://github.com/Andreyh117/implement_Moodle/commit/2ce6da4 (correção do `terraform-validate`) e https://github.com/Andreyh117/implement_Moodle/commit/1a4ab6e (diagrama final e `ignore_changes = [ami]`)

> **Transparência:** o desenvolvimento do desafio foi concentrado entre 01/12 e 10/12/2026, e não distribuído semana a semana. Por isso este relatório cobre a parte do trabalho correspondente ao tema desta aula e aponta o commit real em que ela aparece. O uso de IA (Claude Code e Kiro) está registrado em [`docs/uso-de-ia.md`](https://github.com/Andreyh117/implement_Moodle/blob/main/docs/uso-de-ia.md).

## O que foi feito nesta aula

- **Terraform finalizado:** os três módulos passam em `validate` e `plan`. Acrescentei `lifecycle { ignore_changes = [ami] }` na EC2, porque uma AMI nova do AL2023 faria o próximo `apply` recriar a instância, que perderia a instalação do Moodle. Com isso, o plan voltou a "No changes".
- **Workflow [`terraform-plan.yml`](https://github.com/Andreyh117/implement_Moodle/blob/main/.github/workflows/terraform-plan.yml):** roda o `terraform plan` autenticando com `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` e `AWS_SESSION_TOKEN`, além dos secrets das variáveis sensíveis. As execuções na aba Actions estão verdes, assim como as de `terraform-validate`, `docker-lint` e `health-check`.
- **[`docs/architecture-design.md`](https://github.com/Andreyh117/implement_Moodle/blob/main/docs/architecture-design.md) completo:** diagrama, componentes, justificativas de segurança (RDS privado, SG do RDS aceitando só o SG da EC2, sem credenciais no código) e estimativa de custo da AWS Pricing Calculator (us-east-1, on-demand, 623,52 USD em 12 meses), com o link da estimativa.
- **`.gitignore` revisado:** `.env`, `*.tfvars`, `terraform.tfstate*` e `.terraform/`. Esta última linha faltava no template.

**Próximo passo:** a entrega final da prova (aula 15).

## Dificuldades encontradas

- **`terraform-validate.yml` do template quebrado:** o `CHALLENGE.md` o descreve como "funcional", mas ele usa `hashFiles()` no `if` do job, onde o GitHub não permite essa função. O workflow era recusado antes de rodar ("workflow file issue"), e a execução de 09/12 aparece como *failure* na aba Actions. A correção foi remover só essa condição.
- **Pricing Calculator:** a Price List API é bloqueada no Learner Lab, então a estimativa foi gerada manualmente no navegador.
- **Diagrama:** a primeira versão mostrava uma instância RDS "standby" que não existe (o RDS é Single-AZ) e os Security Groups só como texto. O diagrama foi refeito na revisão final.
