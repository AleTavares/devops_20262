# Entrega — Prova do Segundo Bimestre (Parte Prática)

**Aluno:** Henri da Silva Despezzi
**RA:** 6325064
**Data de entrega:** Dezembro/2026

## Fork do Desafio

- URL do fork: https://github.com/HenriSD/implement_Moodle
- Branch principal com a solução: `main`
- Commit final: https://github.com/HenriSD/implement_Moodle/commit/10f59465b9f2ab34b866382f400a5f7a01d722bc

## Evidências

> Todas as evidências (screenshots, código, documentos) estão no fork acima.

### Entregável 1 — Docker Local

- [x] Screenshot do Moodle em localhost:8080: [docs/img/localhostmoodle.png](https://github.com/HenriSD/implement_Moodle/blob/main/docs/img/localhostmoodle.png)
- [x] Screenshot docker compose ps: [docs/img/dockercomposeps.png](https://github.com/HenriSD/implement_Moodle/blob/main/docs/img/dockercomposeps.png)

### Entregável 2 — Terraform

- [x] Módulo `networking`: [terraform/modules/networking/](https://github.com/HenriSD/implement_Moodle/tree/main/terraform/modules/networking)
- [x] Módulo `compute` (com `user_data.sh`): [terraform/modules/compute/](https://github.com/HenriSD/implement_Moodle/tree/main/terraform/modules/compute)
- [x] Módulo `database` (RDS privado): [terraform/modules/database/](https://github.com/HenriSD/implement_Moodle/tree/main/terraform/modules/database)
- [x] Screenshot `terraform validate`: [docs/img/terraformvalidate.png](https://github.com/HenriSD/implement_Moodle/blob/main/docs/img/terraformvalidate.png)
- [x] Screenshot `terraform plan` sem erros: [docs/img/terraform-plan.png](https://github.com/HenriSD/implement_Moodle/blob/main/docs/img/terraform-plan.png)
- [x] Moodle rodando na EC2 (AWS): [docs/img/ec2-moodle.png](https://github.com/HenriSD/implement_Moodle/blob/main/docs/img/ec2-moodle.png)

### Entregável 3 — Documento de Arquitetura

- [x] `docs/architecture-design.md`: [docs/architecture-design.md](https://github.com/HenriSD/implement_Moodle/blob/main/docs/architecture-design.md)

### Entregável 4 — CI/CD

- [x] `terraform-plan.yml`: [.github/workflows/terraform-plan.yml](https://github.com/HenriSD/implement_Moodle/blob/main/.github/workflows/terraform-plan.yml)
- [x] Screenshot da execução no GitHub Actions: [docs/img/actions-workflow.png](https://github.com/HenriSD/implement_Moodle/blob/main/docs/img/actions-workflow.png)

### Entregável 5 — Kiro e Kiro Workflows

- [x] Spec do Kiro em `.kiro/specs/`: [.kiro/specs/networking/](https://github.com/HenriSD/implement_Moodle/tree/main/.kiro/specs/networking)
- [x] Screenshot do Kiro Workflow: [docs/img/kiro-workflow.png](https://github.com/HenriSD/implement_Moodle/blob/main/docs/img/kiro-workflow.png)
- [x] Descrição: O Kiro foi utilizado para criar a Spec do módulo `networking` via fluxo de spec, gerando os arquivos `requirements.md`, `design.md` e `tasks.md` com 8 requisitos, 4 correctness properties de segurança e o plano de implementação completo. Em seguida, as tasks foram executadas pelo Kiro, que criou os três arquivos do módulo (`main.tf`, `variables.tf`, `outputs.tf`) com todos os recursos de rede definidos no design. O uso do Kiro acelerou a implementação do módulo mais complexo e garantiu que os invariantes de segurança (SG do RDS nunca com `cidr_blocks` aberto) ficassem documentados e verificáveis.

### Entregável 6 — Organização

- [x] Screenshot `pytest -v` passando: [docs/img/pytest.png](https://github.com/HenriSD/implement_Moodle/blob/main/docs/img/pytest.png)
- [x] Commits semânticos presentes: [histórico de commits](https://github.com/HenriSD/implement_Moodle/commits/main)

## Observações

A infraestrutura foi provisionada com sucesso no AWS Academy Learner Lab (us-east-1). Durante o processo foram identificados e corrigidos dois pontos:

1. O nome do Instance Profile no Learner Lab é `LabInstanceProfile` (não `LabRole` como documentado no template) — corrigido via `data "aws_iam_instance_profile"`.
2. A imagem `bitnami/moodle` foi removida do Docker Hub — na EC2 foi utilizado o `Dockerfile` customizado do próprio repositório com build local.

## Ferramentas de IA utilizadas

Kiro IDE — utilizado para criação da Spec do módulo `networking` (requirements, design e tasks), execução das tasks de implementação e auxílio no desenvolvimento de todos os módulos Terraform, workflow CI/CD e documento de arquitetura. O que foi gerado pelo Kiro foi revisado e ajustado manualmente, especialmente o `user_data.sh` (correção da imagem Docker) e o `LabInstanceProfile` (nome real do perfil no Learn Lab).
