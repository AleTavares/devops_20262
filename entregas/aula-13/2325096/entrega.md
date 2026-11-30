<!-- 30/11/2026 -->
# Entrega — Aula 13 (TF)

**Aluno:** Eloísa Brandão
**RA:** 2325096
**Data:** [preencher na data do PR]

## Fork do projeto

- URL: https://github.com/brandelas/implement_Moodle
- Commit desta etapa: https://github.com/brandelas/implement_Moodle/commit/67577413417dbdfd49250508e33246de143ff49d

## O que foi feito nesta aula

Progresso registrado nos commits de 25/11/2026 voltados ao pipeline de CI/CD:

- `feat(ci)` ([a67f901](https://github.com/brandelas/implement_Moodle/commit/a67f901524b49bbe2384f008b399772ed661672d)): `terraform-plan.yml` implementado. Roda em `pull_request` para `main` e em `workflow_dispatch`, autentica com as três credenciais temporárias do Learner Lab (`aws-actions/configure-aws-credentials@v4`), executa `init`, `validate` e `plan -no-color`, publica o plano como comentário na PR e falha se o plan der erro.
- `fix(ci)` ([c572ad5](https://github.com/brandelas/implement_Moodle/commit/c572ad5f446939e1d039e39ca3418f12b5f62cc1)): correção do `docker-lint.yml` (hadolint e validação do Compose).
- `fix(ci)` ([a016f8c](https://github.com/brandelas/implement_Moodle/commit/a016f8ce36e489757f66fe46fddc7af073d406c9)) e `ci` ([6757741](https://github.com/brandelas/implement_Moodle/commit/67577413417dbdfd49250508e33246de143ff49d)): correção da condição do `terraform-validate.yml` e execução manual habilitada.

Evidências no fork: [`screenshots/05-actions-terraform-plan.png`](https://github.com/brandelas/implement_Moodle/blob/main/screenshots/05-actions-terraform-plan.png) (plan no Actions, 15 recursos a adicionar) e [`screenshots/07-actions-validate-lint.png`](https://github.com/brandelas/implement_Moodle/blob/main/screenshots/07-actions-validate-lint.png).

Próximo passo: registrar o uso do Kiro Workflow e fechar as evidências da prova.

## Dificuldades encontradas

O `terraform-validate.yml` do template usava `if: ${{ hashFiles('terraform/versions.tf') != '' }}` no nível do job. O GitHub rejeitava o arquivo com "Unrecognized function: 'hashFiles'", porque essa função não é aceita no `if` de um job. Como o `terraform/versions.tf` já existe, removi a condição e documentei o motivo no próprio workflow. No `docker-lint.yml`, a validação do Compose falhava porque o `docker/.env` não é versionado; o job passou a criar o `.env` a partir do `.env.example` (sem segredos) antes de validar.
