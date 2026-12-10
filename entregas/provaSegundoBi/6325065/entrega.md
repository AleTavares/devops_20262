# Entrega — Prova do Segundo Bimestre (Parte Prática)

**Aluno:** Matheus de Paula
**RA:** 6325065
**Data de entrega:** 10/12/2026

## Fork do Desafio

- URL do fork: https://github.com/mtmaciel1/implement_Moodle
- Branch principal com a solução: `feature/terraform-aws` (Pull Request: https://github.com/mtmaciel1/implement_Moodle/pull/1)
- Commit final: https://github.com/mtmaciel1/implement_Moodle/commit/a53088a6a4e5158f5c2214064085365d3ae9af05

## Evidências

> Todas as evidências (screenshots, código, documentos) estão no fork acima.

### Entregável 1 — Docker Local
- [x] Screenshot do Moodle em localhost:8080: https://github.com/mtmaciel1/implement_Moodle/blob/feature/terraform-aws/docs/img/01-moodle-local-dashboard.png
- [x] Status dos containers (`docker compose ps`): https://github.com/mtmaciel1/implement_Moodle/blob/feature/terraform-aws/docs/img/02-docker-compose-ps.png

### Entregável 2 — Terraform
- [x] Módulo `networking`: https://github.com/mtmaciel1/implement_Moodle/tree/feature/terraform-aws/terraform/modules/networking
- [x] Módulo `compute` (com `user_data.sh`): https://github.com/mtmaciel1/implement_Moodle/tree/feature/terraform-aws/terraform/modules/compute
- [x] Módulo `database` (RDS privado): https://github.com/mtmaciel1/implement_Moodle/tree/feature/terraform-aws/terraform/modules/database
- [x] Screenshot `terraform fmt -check` e `terraform validate`: https://github.com/mtmaciel1/implement_Moodle/blob/feature/terraform-aws/docs/img/11-terraform-validate.png
- [x] Screenshot `terraform plan` sem erros: https://github.com/mtmaciel1/implement_Moodle/blob/feature/terraform-aws/docs/img/10-github-actions-plan-pr.png

### Entregável 3 — Documento de Arquitetura
- [x] `docs/architecture-design.md`: https://github.com/mtmaciel1/implement_Moodle/blob/feature/terraform-aws/docs/architecture-design.md

### Entregável 4 — CI/CD
- [x] `terraform-plan.yml`: https://github.com/mtmaciel1/implement_Moodle/blob/feature/terraform-aws/.github/workflows/terraform-plan.yml
- [x] Execução no GitHub Actions: https://github.com/mtmaciel1/implement_Moodle/actions/runs/48582710148
- [x] Comentário do plan no PR (`Plan: 23 to add, 0 to change, 0 to destroy`): https://github.com/mtmaciel1/implement_Moodle/pull/1

### Entregável 5 — Kiro e Kiro Workflows
- [x] Spec do Kiro em `.kiro/specs/`: https://github.com/mtmaciel1/implement_Moodle/tree/feature/terraform-aws/.kiro/specs/networking-module
- [x] Screenshot do Kiro Workflow: https://github.com/mtmaciel1/implement_Moodle/blob/feature/terraform-aws/docs/img/08-kiro-workflow-bugfix.png
- [x] Descrição: usei o modo **Bug Fix** do Kiro para investigar duas falhas do GitHub Actions. O `docker-lint` falhava porque o hadolint apontava as regras DL3008, DL3059 e SC2336 no Dockerfile; o Kiro juntou os `RUN` consecutivos, trocou `cp -r` por `cp -a` e ignorou a DL3008. O `terraform-validate` não chegava a criar o job porque usava `hashFiles()` num `if:` de nível de job, o que o GitHub Actions não aceita; o Kiro removeu a condição. Depois disso, os três checks do PR passaram.

### Entregável 6 — Organização
- [x] Screenshot `pytest -v` passando (63 testes): https://github.com/mtmaciel1/implement_Moodle/blob/feature/terraform-aws/docs/img/09-pytest-verbose.png
- [x] Commits semânticos presentes: https://github.com/mtmaciel1/implement_Moodle/commits/feature/terraform-aws

## Observações

- **Tipo da EC2:** usei `t3.micro`, como pede a prova (o template citava `t3.medium`). Para compensar 1 GB de RAM, o `user_data.sh` cria 2 GB de swap.
- **Learner Lab:** nenhum recurso IAM é criado; a EC2 usa o `LabInstanceProfile` por data source. Route 53, ACM e CloudFront não são usados, o acesso é pelo DNS público da EC2 via HTTP.
- **Moodle na AWS:** o `user_data.sh` sobe só o container do Moodle (o banco é o RDS) e mapeia a porta 80, que é a liberada no `sg-app`.
- **Credenciais:** `db_username`/`db_password` são variáveis `sensitive` sem default, ficam no `terraform.tfvars` local (ignorado pelo Git) e chegam ao CI por GitHub Secrets (`TF_VAR_*`).
- **Dificuldades:** o Dockerfile do template não tinha a extensão `pgsql`, e a instalação do Moodle falhava; o Kiro adicionou `pgsql` e `soap`. No Windows, o terminal do Kiro entrou em loop algumas vezes, e passei a pedir só edição de arquivos, rodando os testes eu mesmo.

## Ferramentas de IA utilizadas

- **Kiro:**
  - steering files com as regras do Learner Lab;
  - Spec completa do módulo `networking`;
  - geração dos módulos `database` e `compute`;
  - correção do Docker Compose (credenciais via `.env` e extensão `pgsql`);
  - Bug Fix dos workflows;
  - primeira versão do `terraform-plan.yml`, do `architecture-design.md` e do `README.md`.
- **Claude (Claude Code):** usado como assistente para revisar o que o Kiro gerou. Ajustes feitos nessa revisão:
  - no `user_data.sh`, troquei o pacote `docker-compose-plugin` (que não existe no Amazon Linux 2023) pela instalação do Compose v2 e do buildx;
  - removi uma senha fixa do script;
  - adicionei a variável `repo_branch`;
  - desliguei o wrapper do `setup-terraform` para limpar a saída do comentário;
  - corrigi valores de custo e informações do documento de arquitetura e do README.
- Revisei tudo e validei com `terraform fmt`, `terraform validate`, `pytest` e o `terraform plan` no PR.
