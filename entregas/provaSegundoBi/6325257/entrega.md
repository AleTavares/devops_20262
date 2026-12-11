# Entrega — Prova do Segundo Bimestre (Parte Prática)

**Aluno:** Luiza Carneiro Rolfsen
**RA:** 6325257
**Data de entrega:** 19/11/2026

## Fork do Desafio

- URL do fork: https://github.com/luizarolfsen/implement_Moodle
- Branch principal com a solução: main
- Commit final: https://github.com/luizarolfsen/implement_Moodle/commits/main

## Evidências

> Todas as evidências (screenshots, código, documentos) estão no fork acima.

### Entregável 1 — Docker Local
- [x] Screenshot do Moodle em localhost:8080: [docs/img/docker-compose-ps.png](https://github.com/luizarolfsen/implement_Moodle/blob/main/docs/img/docker-compose-ps.png)

### Entregável 2 — Terraform
- [x] Módulo `networking`: [terraform/modules/networking/](https://github.com/luizarolfsen/implement_Moodle/tree/main/terraform/modules/networking)
- [x] Módulo `compute` (com `user_data.sh`): [terraform/modules/compute/](https://github.com/luizarolfsen/implement_Moodle/tree/main/terraform/modules/compute)
- [x] Módulo `database` (RDS privado): [terraform/modules/database/](https://github.com/luizarolfsen/implement_Moodle/tree/main/terraform/modules/database)
- [x] Screenshot `terraform validate`: [docs/img/terraform-validate.png](https://github.com/luizarolfsen/implement_Moodle/blob/main/docs/img/terraform-validate.png)
- [x] Screenshot `terraform plan` sem erros: [docs/img/terraform-plan.png](https://github.com/luizarolfsen/implement_Moodle/blob/main/docs/img/terraform-plan.png)
- [x] Screenshot `terraform apply` concluído: [docs/img/terraform-apply.png](https://github.com/luizarolfsen/implement_Moodle/blob/main/docs/img/terraform-apply.png)
- [x] Screenshot Moodle rodando na EC2: [docs/img/moodle-rodando-EC2.png](https://github.com/luizarolfsen/implement_Moodle/blob/main/docs/img/moodle-rodando-EC2.png)

### Entregável 3 — Documento de Arquitetura
- [x] `docs/architecture-design.md`: [docs/architecture-design.md](https://github.com/luizarolfsen/implement_Moodle/blob/main/docs/architecture-design.md)

### Entregável 4 — CI/CD
- [x] `terraform-plan.yml`: [.github/workflows/terraform-plan.yml](https://github.com/luizarolfsen/implement_Moodle/blob/main/.github/workflows/terraform-plan.yml)
- [x] Screenshot do workflow executando com sucesso: [docs/img/terraform-plan-workflow.png](https://github.com/luizarolfsen/implement_Moodle/blob/main/docs/img/terraform-plan-workflow.png)

### Entregável 5 — Kiro e Kiro Workflows
- [x] Spec do Kiro em `.kiro/specs/`: [.kiro/specs/](https://github.com/luizarolfsen/implement_Moodle/tree/main/.kiro/specs)
- [x] Screenshot do Kiro Workflow: [docs/img/kiro.png](https://github.com/luizarolfsen/implement_Moodle/blob/main/docs/img/kiro.png)
- [x] Screenshot das Specs: [docs/img/specs.png](https://github.com/luizarolfsen/implement_Moodle/blob/main/docs/img/specs.png)
- [x] Descrição: O Kiro foi utilizado como copiloto DevOps ao longo de todo o desenvolvimento. Durante a sessão, o Kiro diagnosticou o erro de extensão PHP `pgsql` ausente no Dockerfile, sugeriu e aplicou a correção, guiou a criação dos três módulos Terraform explicando cada recurso antes de implementar, identificou e corrigiu problemas durante o `terraform apply` (imagem Docker indisponível, disco insuficiente, buildx desatualizado) e gerou as Kiro Specs documentando os requisitos dos Entregáveis 1 e 2.

### Entregável 6 — Organização
- [x] Screenshot `pytest -v` passando: [docs/img/pytest.png](https://github.com/luizarolfsen/implement_Moodle/blob/main/docs/img/pytest.png)
- [x] Commits semânticos presentes: [histórico de commits](https://github.com/luizarolfsen/implement_Moodle/commits/main)

## Observações

O ambiente Docker local foi validado com sucesso (`docker compose up -d`, instalação via browser, persistência confirmada após restart). A infraestrutura AWS foi provisionada com Terraform (13 recursos: VPC, subnets, IGW, route tables, security groups, EC2, RDS, key pair), com o Moodle acessível via DNS público da EC2. A imagem `bitnami/moodle` foi removida do Docker Hub gratuito durante o desenvolvimento, o que exigiu reescrever o `user_data.sh` para fazer o build local do Dockerfile do projeto. O volume EBS da EC2 foi aumentado para 20 GB para comportar o build.

## Ferramentas de IA utilizadas

Kiro (IDE com IA integrada) — utilizado como copiloto DevOps durante todo o desenvolvimento. O Kiro auxiliou no diagnóstico de erros, implementação dos módulos Terraform, correção de problemas no deploy AWS e geração das Kiro Specs. Todo o código foi revisado e validado pela aluna antes de ser commitado.
