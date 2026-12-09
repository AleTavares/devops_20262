# Entrega — Prova do Segundo Bimestre (Parte Prática)

**Aluno:** Hector Marcelo Pedroso Dos Santos
**RA:** 6125136
**Data de entrega:** 05/12/2026

---

## Fork do Desafio

- **URL do fork:** https://github.com/hectorbackfront/implement_Moodle
- **Branch principal com a solução:** main
- **Commit final:** https://github.com/hectorbackfront/implement_Moodle/commit/7e5ee27

---

## Evidências

> Todas as evidências (screenshots, código, documentos) estão no fork acima.

### Entregável 1 — Docker Local

- [x] Screenshot do Moodle em localhost:8080: https://github.com/hectorbackfront/implement_Moodle/blob/main/docs/img/moodle-local.png
- [x] `.env` não commitado — verificar `.gitignore` em https://github.com/hectorbackfront/implement_Moodle/blob/main/.gitignore

### Entregável 2 — Terraform

- [x] Módulo `networking`: https://github.com/hectorbackfront/implement_Moodle/tree/main/terraform/modules/networking
- [x] Módulo `compute` (com `user_data.sh`): https://github.com/hectorbackfront/implement_Moodle/tree/main/terraform/modules/compute
- [x] Módulo `database` (RDS privado): https://github.com/hectorbackfront/implement_Moodle/tree/main/terraform/modules/database
- [x] Screenshot `terraform validate`: https://github.com/hectorbackfront/implement_Moodle/blob/main/docs/img/terraform-validate.png
- [x] Screenshot `terraform plan` sem erros: https://github.com/hectorbackfront/implement_Moodle/blob/main/docs/img/terraform-plan.png
- [x] Screenshot `terraform apply` concluído: https://github.com/hectorbackfront/implement_Moodle/blob/main/docs/img/terraform-apply.png
- [x] Screenshot Moodle na AWS: https://github.com/hectorbackfront/implement_Moodle/blob/main/docs/img/moodle-aws-dashboard.png
- [x] Moodle acessível em http://44.208.21.168 — Moodle 4.5 rodando com RDS PostgreSQL 15

### Entregável 3 — Documento de Arquitetura

- [x] `docs/architecture-design.md`: https://github.com/hectorbackfront/implement_Moodle/blob/main/docs/architecture-design.md

### Entregável 4 — CI/CD

- [x] `terraform-plan.yml`: https://github.com/hectorbackfront/implement_Moodle/blob/main/.github/workflows/terraform-plan.yml
- [x] Screenshot execução no GitHub Actions: https://github.com/hectorbackfront/implement_Moodle/blob/main/docs/img/github-actions-terraform-plan.png
- [x] Link direto para o run: https://github.com/hectorbackfront/implement_Moodle/actions/runs/47535532870
- [x] Comentário do `terraform plan` publicado na PR (teste no fork): https://github.com/hectorbackfront/implement_Moodle/pull/2#issuecomment-7567454821

### Entregável 5 — Kiro e Kiro Workflows

- [x] Spec do Kiro em `.kiro/specs/`: https://github.com/hectorbackfront/implement_Moodle/tree/main/.kiro/specs/compute
- [x] Screenshot do Kiro Workflow concluído: https://github.com/hectorbackfront/implement_Moodle/blob/main/docs/img/kiro-workflow.png
- [x] Descrição: O Kiro Workflow `feature-compute-database-modules` foi utilizado para implementar os módulos Terraform `compute` e `database`, atualizar os arquivos raiz (`main.tf`, `variables.tf`, `outputs.tf`), adicionar comentários `# TODO:` em todos os arquivos `.tf` exigidos pelos testes automatizados e implementar o workflow `terraform-plan.yml`. O agente leu a Kiro Spec criada previamente em `.kiro/specs/compute/`, implementou 14 arquivos em um único commit (f061d55) seguindo as restrições do Learner Lab (uso de `data source` para o `LabInstanceProfile`, sem criação de roles IAM) e executou `terraform validate` e `pytest` ao final, confirmando 64 testes passando e configuração válida.

### Entregável 6 — Organização

- [x] Screenshot `pytest -v` passando (64/64) parte 1: https://github.com/hectorbackfront/implement_Moodle/blob/main/docs/img/pytest-parte1.png
- [x] Screenshot `pytest -v` passando (64/64) parte 2: https://github.com/hectorbackfront/implement_Moodle/blob/main/docs/img/pytest-parte2.png
- [x] Commits semânticos presentes: https://github.com/hectorbackfront/implement_Moodle/commits/main

---

## Observações

- A imagem `bitnami/moodle` foi descontinuada no Docker Hub em agosto de 2025. Foi utilizada a imagem `oksigenia/moodle:4.5` como substituta direta, compatível com PostgreSQL 15.
- O RDS PostgreSQL 15 exigia SSL por padrão. Foi necessário adicionar um `aws_db_parameter_group` com `rds.force_ssl = 0` para permitir conexão sem SSL do container.
- O volume EBS da EC2 foi expandido de 2GB para 20GB via `root_block_device` no Terraform para comportar a imagem Docker do Moodle.
- O workflow `terraform-plan.yml` foi executado com sucesso no GitHub Actions (run #3, 19s, todos os steps verdes).

---

## Ferramentas de IA utilizadas

- **Kiro** — utilizado para criar a Kiro Spec do módulo `compute` (`.kiro/specs/compute/`) e para executar o Kiro Workflow que implementou os módulos Terraform `compute` e `database`, atualizou os arquivos raiz e implementou o workflow de CI/CD. O agente gerou o código seguindo as restrições do Learner Lab documentadas na spec. Ajustes manuais foram necessários para: troca da imagem Docker (bitnami → oksigenia), expansão do disco EBS, configuração do SSL no RDS e correção da senha do banco (caractere `@` não aceito pelo RDS).
- **Claude (Claude Code)** — gerou a primeira versão do `docs/architecture-design.md` e do módulo `networking` (commit c3b7897, feito na TF da Aula 11), adicionou os arquivos da Spec gerados pelo Kiro (commit 6820c7e), revisou a entrega e fez a alteração no README e no `terraform-plan.yml` para comentar o plan na PR (commit d750755).
