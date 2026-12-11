# Entrega — Prova do Segundo Bimestre (Parte Prática)

**Aluno:** Rafael Nogueira Maruca
**RA:** 6322006
**Data de entrega:** 10/12/2026

## Fork do Desafio

- URL do fork: https://github.com/rafadical/implement_Moodle
- Branch principal com a solução: `main`
- Commit final: https://github.com/rafadical/implement_Moodle/commit/567346a6f436c2b6ab6e5e0bcd2b6b4534c8f0bd

## Evidências

> Todas as evidências (screenshots, código, documentos) estão no fork acima.

### Entregável 1 — Docker Local
- [x] Screenshot do Moodle em localhost:8080: [docker-moodle-local-login.jpg](https://github.com/rafadical/implement_Moodle/blob/main/screenshots/docker-moodle-local-login.jpg)
- [x] Status dos containers (`docker compose ps`, `db` healthy e `moodle` na porta 8080): [docker-containers-terraform-fmt-validate.jpg](https://github.com/rafadical/implement_Moodle/blob/main/screenshots/docker-containers-terraform-fmt-validate.jpg)
- [x] `.env` fora do Git (coberto pelo [`.gitignore`](https://github.com/rafadical/implement_Moodle/blob/main/.gitignore)); o compose lê o `.env` criado a partir do [`.env.example`](https://github.com/rafadical/implement_Moodle/blob/main/docker/.env.example)

### Entregável 2 — Terraform
- [x] Módulo `networking`: [terraform/modules/networking](https://github.com/rafadical/implement_Moodle/tree/main/terraform/modules/networking)
- [x] Módulo `compute` (com `user_data.sh`): [terraform/modules/compute](https://github.com/rafadical/implement_Moodle/tree/main/terraform/modules/compute)
- [x] Módulo `database` (RDS privado): [terraform/modules/database](https://github.com/rafadical/implement_Moodle/tree/main/terraform/modules/database)
- [x] Screenshot `terraform fmt -check -recursive` e `terraform validate`: [docker-containers-terraform-fmt-validate.jpg](https://github.com/rafadical/implement_Moodle/blob/main/screenshots/docker-containers-terraform-fmt-validate.jpg)
- [x] Screenshot `terraform plan` sem erros (`Plan: 17 to add, 0 to change, 0 to destroy`): [pr-comentario-plano-17-recursos.jpg](https://github.com/rafadical/implement_Moodle/blob/main/screenshots/pr-comentario-plano-17-recursos.jpg)

### Entregável 3 — Documento de Arquitetura
- [x] `docs/architecture-design.md`: [link](https://github.com/rafadical/implement_Moodle/blob/main/docs/architecture-design.md)

### Entregável 4 — CI/CD
- [x] `terraform-plan.yml`: [link](https://github.com/rafadical/implement_Moodle/blob/main/.github/workflows/terraform-plan.yml)
- [x] Execução no GitHub Actions: [run com sucesso](https://github.com/rafadical/implement_Moodle/actions/runs/48647978409) · [screenshot](https://github.com/rafadical/implement_Moodle/blob/main/screenshots/actions-terraform-plan-sucesso.jpg)
- [x] Plano comentado na PR: [PR #1 do fork](https://github.com/rafadical/implement_Moodle/pull/1) · [screenshot](https://github.com/rafadical/implement_Moodle/blob/main/screenshots/pr-comentario-plano-sucesso.jpg)

### Entregável 5 — Kiro e Kiro Workflows
- [x] Spec do Kiro em `.kiro/specs/`: [terraform-networking-module](https://github.com/rafadical/implement_Moodle/tree/main/.kiro/specs/terraform-networking-module) (`requirements.md`, `design.md`, `tasks.md`)
- [x] Screenshot da Spec com tasks concluídas: [kiro-spec-tasks-concluidas.jpg](https://github.com/rafadical/implement_Moodle/blob/main/screenshots/kiro-spec-tasks-concluidas.jpg)
- [x] Screenshot do Kiro Workflow: [kiro-investigacao-concluida.png](https://github.com/rafadical/implement_Moodle/blob/main/screenshots/kiro-investigacao-concluida.png) · [kiro-investigacao-causa-raiz.png](https://github.com/rafadical/implement_Moodle/blob/main/screenshots/kiro-investigacao-causa-raiz.png)
- [x] Descrição: o Kiro gerou a Spec do módulo `networking` e achou o erro do workflow `terraform-validate.yml`.
  O erro era o `hashFiles()` no `if` do job, que fazia o GitHub Actions rejeitar o arquivo.
- **Gerado pelo Kiro × ajustado depois:**
  - O Kiro gerou os três arquivos da Spec.
  - Fora do Kiro, corrigi uma linha do `design.md` que dizia que o módulo aceitava SSH aberto, porque o módulo passou a validar a variável `ssh_allowed_cidr`.
  - As tasks 1, 2 e 7 (fmt, validate e auditoria de recursos proibidos no Learner Lab) foram executadas e marcadas como concluídas. As tasks 3 a 6 dependem de inspecionar o `plan`/`apply` na AWS.

### Entregável 6 — Organização
- [x] Screenshot `pytest -v` passando (64 testes): [pytest-64-passando.jpg](https://github.com/rafadical/implement_Moodle/blob/main/screenshots/pytest-64-passando.jpg)
- [x] Commits semânticos: [histórico de commits](https://github.com/rafadical/implement_Moodle/commits/main)
- [x] README atualizado: [README.md](https://github.com/rafadical/implement_Moodle/blob/main/README.md)

## Observações

- **Correções no template:**
  - O `Dockerfile` não instalava a extensão `pgsql`, e o Moodle conecta ao PostgreSQL por ela (`pg_connect`).
  - O `docker-compose.yml` lia o `.env.example` em vez do `.env`.
  - O `.gitignore` ignorava `.kiro/`, o que impediria a Spec de ir para o repositório, e não ignorava `.terraform/`.
  - O `terraform-validate.yml` era rejeitado pelo GitHub Actions por usar `hashFiles()` no `if` do job.
- **Decisões de arquitetura:**
  - EC2 `t3.micro`, como pede o enunciado, com 1 GB de swap criado no boot para compilar a imagem.
  - IMDSv2 obrigatório.
  - `sg-db` aceitando a porta 5432 só a partir do `sg-app`.
  - `ssh_allowed_cidr` recusando `0.0.0.0/0`.
  - Senhas como variáveis `sensitive`. No workflow, o plan usa senhas geradas na hora e mascaradas, porque não aplica nada.
- **`user_data.sh`:**
  - Instala Docker e Compose v2, clona o fork, gera o `.env` apontando para o RDS e sobe o Moodle.
  - Depois instala o site pela linha de comando (`admin/cli/install.php`).
  - Como o DNS público da EC2 muda quando o Lab é religado, o `wwwroot` passa a usar o host da requisição.
  - O mesmo comando de instalação foi testado no ambiente Docker local.
- **Validação na AWS:**
  - Foram executados o `terraform validate` e o `terraform plan`, que é o que o enunciado pede, com as credenciais do Learner Lab, local e pelo workflow.
  - O `terraform apply` não foi executado.
- **GitHub Actions no fork:** os workflows vêm desativados em forks. Foi preciso habilitá-los na aba Actions para o `terraform-plan.yml` rodar nos Pull Requests.

## Ferramentas de IA utilizadas

- **Kiro:**
  - Geração da Spec do módulo `networking` (requirements, design e tasks).
  - Investigação da falha do workflow `terraform-validate.yml`.
- **Claude Code:**
  - Geração e revisão de código e documentação: Terraform, Docker, workflow, `architecture-design.md` e README.
  - Execução das validações (`fmt`, `validate`, `plan`, `pytest`).
  - Revisei e validei o resultado.
