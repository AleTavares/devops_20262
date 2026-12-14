# Entrega — Prova do Segundo Bimestre (Parte Prática)

**Aluno:** Andreyh Rodrigues de Souza
**RA:** 6325231
**Data de entrega:** 10/12/2026

## Fork do Desafio

- URL do fork: https://github.com/Andreyh117/implement_Moodle
- Branch principal com a solução: `main`
- Commit final: https://github.com/Andreyh117/implement_Moodle/commit/e9b30130d74231e3aae9993a1491eb53924c847d

## Evidências

> Todas as evidências (screenshots, código, documentos) estão no fork acima.
> Índice das capturas: [screenshots/README.md](https://github.com/Andreyh117/implement_Moodle/blob/main/screenshots/README.md)

### Entregável 1 — Docker Local
- [x] Screenshot do Moodle em localhost:8080: [01-moodle-localhost.png](https://github.com/Andreyh117/implement_Moodle/blob/main/screenshots/01-moodle-localhost.png)
- [x] Status dos containers (`docker compose ps`) e `.env` ignorado pelo Git: [01-docker-compose-ps.png](https://github.com/Andreyh117/implement_Moodle/blob/main/screenshots/01-docker-compose-ps.png) · [`.gitignore`](https://github.com/Andreyh117/implement_Moodle/blob/main/.gitignore) · [`docker/.env.example`](https://github.com/Andreyh117/implement_Moodle/blob/main/docker/.env.example)

### Entregável 2 — Terraform
- [x] Módulo `networking`: [terraform/modules/networking](https://github.com/Andreyh117/implement_Moodle/tree/main/terraform/modules/networking)
- [x] Módulo `compute` (com `user_data.sh`): [terraform/modules/compute](https://github.com/Andreyh117/implement_Moodle/tree/main/terraform/modules/compute)
- [x] Módulo `database` (RDS privado): [terraform/modules/database](https://github.com/Andreyh117/implement_Moodle/tree/main/terraform/modules/database)
- [x] Screenshot `terraform fmt -check -recursive` e `terraform validate`: [02-terraform-fmt-validate.png](https://github.com/Andreyh117/implement_Moodle/blob/main/screenshots/02-terraform-fmt-validate.png)
- [x] Screenshot `terraform plan` sem erros (e `terraform output`): [03-terraform-plan.png](https://github.com/Andreyh117/implement_Moodle/blob/main/screenshots/03-terraform-plan.png)
- [x] Infraestrutura aplicada e Moodle respondendo na AWS (EC2 `t3.micro`, 2 subnets públicas + 2 privadas): [07-moodle-aws.png](https://github.com/Andreyh117/implement_Moodle/blob/main/screenshots/07-moodle-aws.png)

### Entregável 3 — Documento de Arquitetura
- [x] `docs/architecture-design.md`: https://github.com/Andreyh117/implement_Moodle/blob/main/docs/architecture-design.md
- [x] Diagrama: [docs/img/architecture.png](https://github.com/Andreyh117/implement_Moodle/blob/main/docs/img/architecture.png)

### Entregável 4 — CI/CD
- [x] `terraform-plan.yml`: https://github.com/Andreyh117/implement_Moodle/blob/main/.github/workflows/terraform-plan.yml
- [x] Execução em Pull Request no GitHub Actions: [run 48684157977](https://github.com/Andreyh117/implement_Moodle/actions/runs/48684157977) (também [run 48650967513](https://github.com/Andreyh117/implement_Moodle/actions/runs/48650967513)) · [04-actions-terraform-plan-pr.png](https://github.com/Andreyh117/implement_Moodle/blob/main/screenshots/04-actions-terraform-plan-pr.png)
- [x] Plano publicado como comentário na PR: [PR #2](https://github.com/Andreyh117/implement_Moodle/pull/2) e [PR #1](https://github.com/Andreyh117/implement_Moodle/pull/1) · [05-pr-plan-comment.png](https://github.com/Andreyh117/implement_Moodle/blob/main/screenshots/05-pr-plan-comment.png)

### Entregável 5 — Kiro e Kiro Workflows
- [x] Spec do Kiro em `.kiro/specs/`: [.kiro/specs/moodle-aws](https://github.com/Andreyh117/implement_Moodle/tree/main/.kiro/specs/moodle-aws) (`requirements.md`, `design.md`, `tasks.md` com as 8 tasks concluídas) · steering em [.kiro/steering](https://github.com/Andreyh117/implement_Moodle/tree/main/.kiro/steering)
- [ ] Screenshot do Kiro Workflow: não entregue (não há captura da interface do Kiro).
- [x] Descrição: o Kiro executou, em ordem, as 8 tasks da spec `moodle-aws`. Ele copiou os arquivos já validados (módulos Terraform, `user_data.sh`, workflow, Dockerfile e `.env.example`) para os caminhos finais, rodou as verificações de cada task, gerou a primeira versão do diagrama e redigiu o `architecture-design.md`. O steering impediu que ele reescrevesse o código validado ou usasse credenciais AWS. O resultado foi revisado e corrigido manualmente, conforme registrado em [docs/uso-de-ia.md](https://github.com/Andreyh117/implement_Moodle/blob/main/docs/uso-de-ia.md).

### Entregável 6 — Organização
- [x] Screenshot `pytest -v`: [06-pytest.png](https://github.com/Andreyh117/implement_Moodle/blob/main/screenshots/06-pytest.png). Resultado: 50 passed e 14 failed; todas as falhas são de `test_todo_comments.py` (ver Observações).
- [x] Commits semânticos presentes: [histórico de commits](https://github.com/Andreyh117/implement_Moodle/commits/main)
- [x] `.gitignore` cobrindo `.env`, `.terraform/`, `*.tfstate*` e `*.tfvars`: [`.gitignore`](https://github.com/Andreyh117/implement_Moodle/blob/main/.gitignore)
- [x] README com pré-requisitos, ambiente local, Terraform e URL pública: [README.md](https://github.com/Andreyh117/implement_Moodle/blob/main/README.md)

## Observações

- **Workflow de plan:** o `CHALLENGE.md` do template pedia `workflow_dispatch`, mas o enunciado da prova pede execução em Pull Request. O `terraform-plan.yml` atende aos dois. Ele roda em todo PR que altera `terraform/`, `docker/` ou o próprio workflow, executa `init`, `validate` e `plan -no-color`, publica o plano como comentário na PR e falha com exit ≠ 0 se o `plan` der erro (`-detailed-exitcode` = 1).
- **Ajustes finais ao enunciado da prova** ([PR #2](https://github.com/Andreyh117/implement_Moodle/pull/2)): o template (`CHALLENGE.md`) pedia uma subnet pública e `t3.medium`, mas a prova pede outra coisa. Por isso o PR #2 trouxe estas mudanças:
  - segunda subnet pública `10.0.4.0/24` em `us-east-1b`;
  - `t3.micro` como padrão;
  - outputs `public_ip`/`public_dns` no `compute`;
  - outputs de conexão no `database`, consumidos pelo `compute`;
  - `ssh_allowed_cidr` obrigatório, com `validation` que rejeita `0.0.0.0/0`.

  O plan da infra no ar foi `2 to add, 2 to change, 0 to destroy` e o apply terminou com `Apply complete! Resources: 2 added, 2 changed, 0 destroyed`. Depois disso, o health check passou na EC2 `t3.micro`. A estimativa de custo caiu para 29,18 USD/mês.
- **Credenciais:** as senhas do RDS e do admin do Moodle entram por variáveis `sensitive` do Terraform (`terraform.tfvars` local, ignorado pelo Git, e GitHub Secrets no CI). Nenhuma senha ou chave foi commitada.
- **`tests/test_todo_comments.py`:** esse teste exige comentários `# TODO:` em todo arquivo de `terraform/`, mas o gabarito (`docs/architecture.md`, "O Que Avaliar") e a rubrica pedem módulos sem stubs e sem `# TODO:` pendentes. Optei por não deixar `# TODO:` no código entregue, e por isso as 14 falhas do `pytest` vêm todas desse arquivo; os outros 50 testes passam. A decisão está documentada em [docs/analise-prova.md](https://github.com/Andreyh117/implement_Moodle/blob/main/docs/analise-prova.md) (item I6).
- **Commits:** os commits mais antigos do fork usam mensagens descritivas em português. Os commits finais seguem o padrão semântico (`feat(ci):`, `docs:`).
- **Análise da prova:** as instruções enganosas do template e como cada uma foi tratada estão em [docs/analise-prova.md](https://github.com/Andreyh117/implement_Moodle/blob/main/docs/analise-prova.md).

## Ferramentas de IA utilizadas

- **Kiro:** execução das tasks da spec `moodle-aws`, primeira versão do diagrama e redação do documento de arquitetura.
- **Claude Code (Anthropic):**
  - revisão do enunciado;
  - escrita e validação do código Terraform, do `user_data.sh` e dos workflows;
  - escrita das specs;
  - correções no documento de arquitetura;
  - apoio na coleta das evidências.

Detalhes e limites do uso estão em [docs/uso-de-ia.md](https://github.com/Andreyh117/implement_Moodle/blob/main/docs/uso-de-ia.md). Revisei todo o conteúdo entregue e sou responsável por ele.
