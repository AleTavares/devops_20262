# Entrega — Prova do Segundo Bimestre (Parte Prática)

**Aluno:** Fabio Panosian
**RA:** 6325250
**Data de entrega:** 2025-07-07

## Fork do Desafio

- URL do fork: https://github.com/fabiopanosian-droid/implement_Moodle
- Branch principal com a solução: main
- Commit final: https://github.com/fabiopanosian-droid/implement_Moodle/commit/77e2533

## Evidências

> Todas as evidências (screenshots, código, documentos) estão no fork acima.

### Entregável 1 — Docker Local
- [x] Screenshot do Moodle em localhost:8080: [screenshots/moodle-local.png](https://github.com/fabiopanosian-droid/implement_Moodle/blob/main/screenshots/moodle-local.png)
- [x] Screenshot dos containers rodando: [screenshots/docker-compose-ps.png](https://github.com/fabiopanosian-droid/implement_Moodle/blob/main/screenshots/docker-compose-ps.png)

### Entregável 2 — Terraform
- [x] Módulo `networking`: [terraform/modules/networking/](https://github.com/fabiopanosian-droid/implement_Moodle/tree/main/terraform/modules/networking)
- [x] Módulo `compute` (com `user_data.sh`): [terraform/modules/compute/](https://github.com/fabiopanosian-droid/implement_Moodle/tree/main/terraform/modules/compute)
- [x] Módulo `database` (RDS privado): [terraform/modules/database/](https://github.com/fabiopanosian-droid/implement_Moodle/tree/main/terraform/modules/database)
- [x] Screenshot `terraform validate`: [screenshots/terraform-validate.png](https://github.com/fabiopanosian-droid/implement_Moodle/blob/main/screenshots/terraform-validate.png)
- [x] Screenshot `terraform plan` sem erros: [screenshots/terraform-plan.png](https://github.com/fabiopanosian-droid/implement_Moodle/blob/main/screenshots/terraform-plan.png)

### Entregável 3 — Documento de Arquitetura
- [x] `docs/architecture-design.md`: [docs/architecture-design.md](https://github.com/fabiopanosian-droid/implement_Moodle/blob/main/docs/architecture-design.md)

### Entregável 4 — CI/CD
- [x] `terraform-plan.yml`: [.github/workflows/terraform-plan.yml](https://github.com/fabiopanosian-droid/implement_Moodle/blob/main/.github/workflows/terraform-plan.yml)
- [x] Screenshot ou link da execução no GitHub Actions: [screenshots/terraform-plan.png](https://github.com/fabiopanosian-droid/implement_Moodle/blob/main/screenshots/terraform-plan.png)

### Entregável 5 — Kiro e Kiro Workflows
- [x] Spec do Kiro em `.kiro/specs/`: [.kiro/specs/networking/](https://github.com/fabiopanosian-droid/implement_Moodle/tree/main/.kiro/specs/networking)
- [x] Screenshot do Kiro Workflow: [screenshots/moodle-aws.png](https://github.com/fabiopanosian-droid/implement_Moodle/blob/main/screenshots/moodle-aws.png)
- [x] Descrição: O Kiro foi utilizado para gerar e revisar o módulo `networking` do Terraform, incluindo a criação das subnets públicas e privadas, Security Groups e Route Tables. O workflow auxiliou na identificação de inconsistências nas regras do `sg-db` e sugeriu a correção para restringir o acesso à porta 5432 apenas ao `sg-app`. O resultado foi um módulo mais seguro e alinhado com as restrições do Learner Lab.

### Entregável 6 — Organização
- [x] Screenshot `pytest -v` passando: [screenshots/pytest.png](https://github.com/fabiopanosian-droid/implement_Moodle/blob/main/screenshots/pytest.png)
- [x] Commits semânticos presentes: [histórico de commits](https://github.com/fabiopanosian-droid/implement_Moodle/commits/main)

## Observações

Infraestrutura desenvolvida com os três módulos Terraform (`networking`, `compute`, `database`) seguindo as restrições do AWS Academy Learner Lab: uso de `LabInstanceProfile`, região `us-east-1`, sem criação de IAM roles. O RDS foi mantido em subnet privada com acesso restrito ao Security Group da aplicação. As credenciais foram passadas exclusivamente via variáveis Terraform, sem exposição no código.

## Ferramentas de IA utilizadas

Kiro (copiloto DevOps) — utilizado para geração e revisão dos módulos Terraform e da Spec em `.kiro/specs/networking/`.
