# Entrega — Prova do Segundo Bimestre (Parte Prática)

**Aluno:** Felipe Damasceno
**RA:** 6325128
**Data de entrega:** 10/12/2026

## Fork do Desafio

- URL do fork: https://github.com/FelipeDesda/implement_Moodle
- Branch principal com a solução: main
- Commit final: https://github.com/FelipeDesda/implement_Moodle/commit/006ca0bea7b9c3643537ef5dd032c5f5141692df

## Evidências

> Todas as evidências (screenshots, código, documentos) estão no fork acima, na pasta "evidencias".

### Entregável 1 — Docker Local
- [x] Screenshot do Moodle em localhost:8080: https://github.com/FelipeDesda/implement_Moodle/blob/main/evidencias/evidencia-docker.png

### Entregável 2 — Terraform
- [x] Módulo `networking`: https://github.com/FelipeDesda/implement_Moodle/tree/main/terraform/modules/networking
- [x] Módulo `compute` (com `user_data.sh`): https://github.com/FelipeDesda/implement_Moodle/tree/main/terraform/modules/compute
- [x] Módulo `database` (RDS privado): https://github.com/FelipeDesda/implement_Moodle/tree/main/terraform/modules/database
- [x] Screenshot `terraform validate`: https://github.com/FelipeDesda/implement_Moodle/blob/main/evidencias/terraform%20apply.png
- [x] Screenshot `terraform plan` sem erros: https://github.com/FelipeDesda/implement_Moodle/blob/main/evidencias/terraform%20apply.png

### Entregável 3 — Documento de Arquitetura
- [x] `docs/architecture-design.md`: https://github.com/FelipeDesda/implement_Moodle/blob/main/docs/architecture-design.md

### Entregável 4 — CI/CD
- [x] `terraform-plan.yml`: https://github.com/FelipeDesda/implement_Moodle/blob/main/.github/workflows/terraform-plan.yml
- [x] Screenshot ou link da execução no GitHub Actions: https://github.com/FelipeDesda/implement_Moodle/actions/runs/47219785233

### Entregável 5 — Kiro e Kiro Workflows
- [x] Spec do Kiro em `.kiro/specs/`: https://github.com/FelipeDesda/implement_Moodle/tree/main/.kiro/specs/networking
- [x] Screenshot do Kiro Workflow: https://github.com/FelipeDesda/implement_Moodle/blob/main/evidencias/kiro-workflow.png
- [x] Descrição: Ele criou os recurso do terraform.

### Entregável 6 — Organização
- [x] Screenshot `pytest -v` passando: https://github.com/FelipeDesda/implement_Moodle/blob/main/evidencias/pytest%20tests%20-v.png
- [x] Commits semânticos presentes: https://github.com/FelipeDesda/implement_Moodle/commits/main/

## Observações

Nenhuma

## Ferramentas de IA utilizadas

Kiro e Copilot