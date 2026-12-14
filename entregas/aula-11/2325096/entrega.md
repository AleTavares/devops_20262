# Entrega — Aula 11 (TF)

**Aluno:** Eloísa Brandão
**RA:** 2325096
**Data:** 30/11/2026

## Fork do projeto

- URL: https://github.com/brandelas/implement_Moodle
- Commit desta etapa: https://github.com/brandelas/implement_Moodle/commit/9c120e5643827a50cacd2d35753a147370e233fc

## O que foi feito nesta aula

Progresso registrado em 20/11/2026, em quatro commits:

- `fix(docker)` ([33267f0](https://github.com/brandelas/implement_Moodle/commit/33267f0d5da13d0bceb045e90acc9ec6ec7b9d5e)): o `docker-compose.yml` passou a ler o `docker/.env` local (não versionado) em vez do `.env.example`, e o `.gitignore` foi ajustado.
- `docs(architecture)` ([75a7e77](https://github.com/brandelas/implement_Moodle/commit/75a7e774d59e4126dba78561ce66f903c6828f22)): primeira versão do `docs/architecture-design.md`, que é eliminatório na prova.
- `docs(kiro)` ([21171ec](https://github.com/brandelas/implement_Moodle/commit/21171ec0b71df2c281109a12fa4f56e8a19b60fe)): Spec do Kiro do módulo `networking` (requirements, design, tasks).
- `feat(terraform)` ([9c120e5](https://github.com/brandelas/implement_Moodle/commit/9c120e5643827a50cacd2d35753a147370e233fc)): módulo `networking` completo (VPC, 2 subnets públicas e 2 privadas em AZs distintas, IGW, route table, `sg-app` e `sg-db` com 5432 liberada apenas a partir do `sg-app`) e estrutura inicial de `compute` e `database`.

O que ainda não estava pronto nesta etapa: a instância EC2 do módulo `compute`, o módulo `database`, a configuração raiz do Terraform e o workflow `terraform-plan.yml`. Próximo passo: implementar `database` e `compute` e integrar os módulos na raiz.

## Dificuldades encontradas

Com o `env_file` apontando para o `.env.example`, o ambiente local subia com as senhas de exemplo versionadas. Corrigi para ler o `docker/.env` local, mantendo o `.env.example` só como modelo e o `.env` fora do Git. Também foi preciso definir no design como restringir o banco: a regra de entrada do `sg-db` referencia o security group da EC2 (`security_groups`) em vez de um bloco CIDR, para que só a aplicação alcance a porta 5432.
