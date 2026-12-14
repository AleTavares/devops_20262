# Entrega — Prova do Segundo Bimestre (Parte Prática)

**Aluno:** Thiago

**RA:** 6325304

**Data de entrega:** 10/12/2026

## Fork do Desafio

- URL do fork: https://github.com/thiagoov19/implement_Moodle
- Branch com a solução: `feature/terraform-aws`
- Commit do documento de arquitetura: https://github.com/thiagoov19/implement_Moodle/commit/14668a4

## Evidências

### Entregável 1 — Docker Local

- [x] Moodle rodando localmente com Docker: [01-docker-local.png](https://github.com/thiagoov19/implement_Moodle/blob/feature/terraform-aws/screenshots/01-docker-local.png)

### Entregável 2 — Terraform

- [x] Módulo `networking`: [terraform/modules/networking](https://github.com/thiagoov19/implement_Moodle/tree/feature/terraform-aws/terraform/modules/networking)
- [x] Módulo `database` (RDS PostgreSQL privado): [terraform/modules/database](https://github.com/thiagoov19/implement_Moodle/tree/feature/terraform-aws/terraform/modules/database)
- [x] Módulo `compute` (com `user_data.sh`): [terraform/modules/compute](https://github.com/thiagoov19/implement_Moodle/tree/feature/terraform-aws/terraform/modules/compute)
- [x] Screenshot do `terraform validate`: [02-terraform-validate.png](https://github.com/thiagoov19/implement_Moodle/blob/feature/terraform-aws/screenshots/02-terraform-validate.png)
- [x] Screenshot do `terraform plan`: [03-terraform-plan.png](https://github.com/thiagoov19/implement_Moodle/blob/feature/terraform-aws/screenshots/03-terraform-plan.png)
- [x] `terraform apply` concluído (13 recursos criados) e instância EC2 `t3.medium` no ar: http://ec2-107-22-39-106.compute-1.amazonaws.com
- [ ] Screenshot do Moodle na AWS: pendente

### Entregável 3 — Documento de Arquitetura

- [x] `docs/architecture-design.md`: https://github.com/thiagoov19/implement_Moodle/blob/feature/terraform-aws/docs/architecture-design.md
- [ ] Diagrama com ícones AWS (`docs/img/diagrama.png`): o documento traz o diagrama em texto

### Entregável 4 — CI/CD

- [ ] `terraform-plan.yml` e execução no GitHub Actions: não entregue

### Entregável 5 — Kiro e Kiro Workflows

- [ ] Spec em `.kiro/specs/` e screenshot do Workflow: não entregue

### Entregável 6 — Organização

- [ ] Screenshot do `pytest -v`: não entregue
- [x] Commits semânticos no histórico: https://github.com/thiagoov19/implement_Moodle/commits/feature/terraform-aws
- [x] `.gitignore` cobrindo `.env`, `.terraform/`, `*.tfstate*` e `*.tfvars`

## Observações

- **Credenciais:** a senha do RDS entra por variável `sensitive` do Terraform (`TF_VAR_db_password`). O `terraform.tfvars` e o state não são versionados. Nenhuma senha ou chave foi commitada.
- **Bootstrap da EC2:** o `user_data.sh` original falhou no Amazon Linux 2023 porque o pacote `docker-compose-plugin` não existe lá. Instalei Docker, Compose e Buildx manualmente na instância para subir o Moodle. A correção no código ainda precisa ser enviada ao repositório.
- **Instalação do Moodle:** o container sobe e a página do instalador responde. A conexão com o RDS falhou por senha divergente, e estou ajustando a senha do banco.
- **Itens não concluídos:** CI/CD, Kiro e pytest ficaram pendentes por falta de tempo.

## Ferramentas de IA utilizadas

- **Inner AI:** apoio na depuração do Terraform e do bootstrap da EC2 e na redação do documento de arquitetura. Revisei o conteúdo entregue e sou responsável por ele.