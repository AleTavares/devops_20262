# Entrega — Prova do Segundo Bimestre (Parte Prática)

**Aluno:** Daniel Alves Pinheiro
**RA:** 6325213
**Data de entrega:** 10/12/2026

## Fork do Desafio

- URL do fork: https://github.com/dnneiil/implement_Moodle
- Branch principal com a solução: main
- Commit final: https://github.com/dnneiil/implement_Moodle/commit/37991f54aedff61e0a463675f8f938390a8aa6e5

## Evidências

> Todas as evidências (screenshots, código, documentos) estão no fork acima.

### Entregável 1 — Docker Local
- [x] Screenshot do Moodle em localhost:8080: https://github.com/dnneiil/implement_Moodle/blob/main/screenshots/01-docker-local.png

### Entregável 2 — Terraform
- [x] Módulo `networking`: https://github.com/dnneiil/implement_Moodle/tree/main/terraform/modules/networking
- [x] Módulo `compute` (com `user_data.sh`): https://github.com/dnneiil/implement_Moodle/tree/main/terraform/modules/compute
- [x] Módulo `database` (RDS privado): https://github.com/dnneiil/implement_Moodle/tree/main/terraform/modules/database
- [x] Screenshot `terraform fmt` e `terraform validate`: https://github.com/dnneiil/implement_Moodle/blob/main/screenshots/03-terraform-fmt-validate.png
- [x] Screenshot `terraform plan` sem erros: https://github.com/dnneiil/implement_Moodle/blob/main/screenshots/04-terraform-plan.png

### Entregável 3 — Documento de Arquitetura
- [x] `docs/architecture-design.md`: https://github.com/dnneiil/implement_Moodle/blob/main/docs/architecture-design.md

### Entregável 4 — CI/CD
- [x] `terraform-plan.yml`: https://github.com/dnneiil/implement_Moodle/blob/main/.github/workflows/terraform-plan.yml
- [x] Pull Request com o workflow executado: https://github.com/dnneiil/implement_Moodle/pull/1
- [x] Screenshot da execução no GitHub Actions: https://github.com/dnneiil/implement_Moodle/blob/main/screenshots/05-github-actions-plan.png
- [x] Screenshot dos checks da PR: https://github.com/dnneiil/implement_Moodle/blob/main/screenshots/06-pr-checks.png
- [x] Screenshots do plan comentado na PR: https://github.com/dnneiil/implement_Moodle/blob/main/screenshots/07a-pr-comentario-topo.png e https://github.com/dnneiil/implement_Moodle/blob/main/screenshots/07b-pr-comentario-final.png

### Entregável 5 — Kiro e Kiro Workflows
- [x] Spec do Kiro em `.kiro/specs/`: https://github.com/dnneiil/implement_Moodle/tree/main/.kiro/specs/networking
- [x] Screenshot da Spec: https://github.com/dnneiil/implement_Moodle/blob/main/screenshots/02-kiro-spec.png
- [x] Screenshots do Kiro Workflow: https://github.com/dnneiil/implement_Moodle/blob/main/screenshots/09a-kiro-workflow-inicio.png e https://github.com/dnneiil/implement_Moodle/blob/main/screenshots/09b-kiro-workflow-conclusa.png
- [x] Descrição: Utilizei o Kiro Workflow para diagnosticar a falha do workflow `docker-lint.yml`, que encerrava com exit code 1 por dois motivos independentes: o Hadolint tratava as regras `DL3008`, `SC2336` e `DL3059` como erros, e o `docker compose config` falhava porque o `.env` está no `.gitignore` e não existe no CI. O Kiro identificou as causas, avaliou se a correção era adequada para o contexto do projeto e propôs suprimir seletivamente as três regras via `--ignore` e copiar o `.env.example` para `.env` antes da validação do Compose. Apliquei as correções sugeridas e o workflow passou a executar com sucesso sem expor credenciais reais no repositório.

### Entregável 6 — Organização
- [x] Screenshot `pytest -v` passando: https://github.com/dnneiil/implement_Moodle/blob/main/screenshots/08-pytest.png
- [x] Commits semânticos presentes: https://github.com/dnneiil/implement_Moodle/commits/main

## Observações

- Os comentários `# TODO:` dos arquivos Terraform e dos workflows foram mantidos de propósito: o teste `tests/test_todo_comments.py` do template exige que eles existam.
- No `terraform-plan.yml`, o step de plan usa `continue-on-error: true` para que o resultado seja comentado na PR mesmo em caso de falha; o step seguinte (`Check Plan Status`) encerra com `exit 1` se o plan falhar.
- Senhas e IP ficam apenas no `terraform.tfvars` local (ignorado pelo `.gitignore`); a variável `db_password` está marcada como `sensitive = true`.

## Ferramentas de IA utilizadas

- **Kiro:** criação da Spec do módulo networking (requirements, design e tasks), execução de Kiro Workflow, apoio na implementação e revisão dos módulos Terraform e na atualização do README.
Kiro (copiloto DevOps integrado ao VS Code): utilizado para criar a Spec do módulo `networking` (Requirements, Design e Tasks), executar o Workflow de diagnóstico do `docker-lint.yml` e revisar a consistência dos entregáveis contra os critérios do professor. Todo o código gerado foi revisado e ajustado manualmente antes do commit.

# onteúdo gerado foi revisado e ajustado manualmente por mim.