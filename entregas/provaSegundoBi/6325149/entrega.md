# Entrega — Prova do Segundo Bimestre (Parte Prática)

**Aluno:** Gabriel Reis Cunha
**RA:** 6325149
**Data de entrega:** 08/12/2026

## Fork do Desafio

- URL do fork: https://github.com/gabrielreis354/implement_Moodle
- Branch principal com a solução: `feature/terraform-aws`
- Commit final: https://github.com/gabrielreis354/implement_Moodle/commit/b8a313600f89475697eabb4ad08a8b07bb4eadbe

## Evidências

> Todas as evidências (screenshots, código, documentos) estão no fork acima.

### Entregável 1 — Docker Local
- [x] Screenshot do Moodle em localhost (porta 8081; ver Observações) e dos containers: https://github.com/gabrielreis354/implement_Moodle/blob/b8a313600f89475697eabb4ad08a8b07bb4eadbe/screenshots/print_moodle_navegador.png · https://github.com/gabrielreis354/implement_Moodle/blob/b8a313600f89475697eabb4ad08a8b07bb4eadbe/screenshots/print_Moodle_terminal.png

### Entregável 2 — Terraform
- [x] Módulo `networking`: https://github.com/gabrielreis354/implement_Moodle/tree/b8a313600f89475697eabb4ad08a8b07bb4eadbe/terraform/modules/networking
- [x] Módulo `compute` (com `user_data.sh`): https://github.com/gabrielreis354/implement_Moodle/tree/b8a313600f89475697eabb4ad08a8b07bb4eadbe/terraform/modules/compute
- [x] Módulo `database` (RDS privado): https://github.com/gabrielreis354/implement_Moodle/tree/b8a313600f89475697eabb4ad08a8b07bb4eadbe/terraform/modules/database
- [x] Screenshot `terraform fmt -check` e `terraform validate`: https://github.com/gabrielreis354/implement_Moodle/blob/b8a313600f89475697eabb4ad08a8b07bb4eadbe/screenshots/evidencia_terraform_plan.png
- [x] Screenshot `terraform plan` sem erros: https://github.com/gabrielreis354/implement_Moodle/blob/b8a313600f89475697eabb4ad08a8b07bb4eadbe/screenshots/terraform_final_plan.png
- Complementar, `apply` real na AWS: [Moodle no DNS público da EC2](https://github.com/gabrielreis354/implement_Moodle/blob/b8a313600f89475697eabb4ad08a8b07bb4eadbe/screenshots/moodle_aws.png) · [outputs e health check](https://github.com/gabrielreis354/implement_Moodle/blob/b8a313600f89475697eabb4ad08a8b07bb4eadbe/screenshots/moodle_terminal_aws.png) · [verificação de RDS, EC2 e security groups](https://github.com/gabrielreis354/implement_Moodle/blob/b8a313600f89475697eabb4ad08a8b07bb4eadbe/screenshots/evidencia-apply.txt)

### Entregável 3 — Documento de Arquitetura
- [x] `docs/architecture-design.md`: https://github.com/gabrielreis354/implement_Moodle/blob/b8a313600f89475697eabb4ad08a8b07bb4eadbe/docs/architecture-design.md

### Entregável 4 — CI/CD
- [x] `terraform-plan.yml`: https://github.com/gabrielreis354/implement_Moodle/blob/b8a313600f89475697eabb4ad08a8b07bb4eadbe/.github/workflows/terraform-plan.yml
- [x] Link da execução no GitHub Actions (commit final): https://github.com/gabrielreis354/implement_Moodle/actions/runs/44781724122
- [x] Screenshots: [checks verdes no PR](https://github.com/gabrielreis354/implement_Moodle/blob/b8a313600f89475697eabb4ad08a8b07bb4eadbe/screenshots/3_checks_verdes.png) · [etapas do job `Terraform Plan`, de uma execução anterior](https://github.com/gabrielreis354/implement_Moodle/blob/b8a313600f89475697eabb4ad08a8b07bb4eadbe/screenshots/evidencia_check_plan.png)
- [x] Plan publicado como comentário no PR do fork: https://github.com/gabrielreis354/implement_Moodle/pull/1

### Entregável 5 — Kiro e Kiro Workflows
- [x] Spec do Kiro em `.kiro/specs/`: https://github.com/gabrielreis354/implement_Moodle/tree/b8a313600f89475697eabb4ad08a8b07bb4eadbe/.kiro/specs/compute
- [x] Screenshot do Kiro Workflow `feature-pipeline` (concluído; ver Observações): https://github.com/gabrielreis354/implement_Moodle/blob/b8a313600f89475697eabb4ad08a8b07bb4eadbe/screenshots/kiro_evidencia_feature_Pipeline.png
- Complementar, sub-agente do fluxo de criação da Spec em execução (não é o `feature-pipeline`): https://github.com/gabrielreis354/implement_Moodle/blob/b8a313600f89475697eabb4ad08a8b07bb4eadbe/screenshots/kiro_trabalhando.png
- [x] Descrição: o `feature-pipeline`, sobre a Spec do `compute`, gerou `variables.tf`, `main.tf`, `outputs.tf` e `user_data.sh` e marcou as tasks como concluídas, entregando o módulo em um único fluxo. Na revisão achei dois defeitos (comentários que quebravam o `templatefile()` e um regex com lookahead não suportado), registrados em "Desvios" no `tasks.md`.

### Entregável 6 — Organização
- [x] Screenshot `pytest -v` passando (66 passed): https://github.com/gabrielreis354/implement_Moodle/blob/b8a313600f89475697eabb4ad08a8b07bb4eadbe/screenshots/pytest_66_passed.png
- [x] Commits semânticos presentes: https://github.com/gabrielreis354/implement_Moodle/commits/b8a313600f89475697eabb4ad08a8b07bb4eadbe

## Observações

- **Print do Kiro Workflow:** o painel *Workflow Runs* aparece vazio; a evidência é o relatório do Kiro sobre o `feature-pipeline` executado, no chat à direita, ao lado da definição do workflow. O professor aceitou esta evidência.
- **Porta 8081 no print do Docker local:** o Windows reserva a 8080 nesta máquina. O padrão do projeto continua 8080; a porta é configurável (`MOODLE_HOST_PORT`) e está documentada no README.
- **`t3.micro` e 2 subnets públicas** (enunciado) em vez de `t3.medium` e 1 pública (template antigo em `docs/architecture.md` e na rubrica). Como a `t3.micro` tem 1 GB de RAM, o `user_data` cria 2 GB de swap antes do build.
- **Segredos:** `.env`, `terraform.tfvars` e state não são versionados, e não há credenciais reais no histórico. As senhas que aparecem em `.env.example`, `terraform.tfvars.example` e `terraform-plan.yml` são valores de exemplo ou fictícios, não usados no `apply` (no workflow, servem apenas ao `plan`). Na EC2, o `user_data` grava o `.env` (como o enunciado pede), então a senha do banco fica no `user_data`; o documento de arquitetura descreve a melhoria de produção.
- **SSH:** a porta 22 é liberada só para o IP do operador (`/32`), como pede o enunciado. Não há *key pair* associado à EC2; o acesso por SSH exigiria configurar `key_name`.
- **Comentários `# TODO:` no projeto:** não são tarefas pendentes. O teste do template (`tests/test_todo_comments.py`) exige ao menos um `# TODO:` em cada arquivo de configuração de `docker/` e `terraform/`. Nos arquivos que criei, usei o marcador no formato `# TODO: (produção) ...` para registrar melhorias necessárias fora do Learner Lab (backend remoto S3, Secrets Manager, volume EBS para o `moodledata`, ECR no lugar de build na EC2). Os demais `# TODO:` são instruções herdadas do template. O `docs/architecture-design.md` não tem nenhum bloco `<!-- TODO: -->` pendente.
- **Erros propositais do template corrigidos:** instalador web sem `config.php`, extensão `pgsql` ausente, `env_file` e volumes errados, `.gitignore` incompleto (ignorava `.kiro/`), `hadolint`, `terraform-plan.yml` stub e `hashFiles` inválido em `terraform-validate.yml`.
- **O `apply` real** revelou um erro que `plan` e `validate` não detectam (descrição do DB Subnet Group do RDS só aceita ASCII); corrigido. A infraestrutura foi destruída em seguida (`terraform destroy`).

## Ferramentas de IA utilizadas

**Kiro** e **Claude Code**.
- **Gerado pelo Kiro:** Spec do módulo `compute`; módulos `compute`, `database` e `networking`; `terraform-plan.yml`.
- **Gerado pelo Claude Code:** módulo raiz do Terraform, correções do Docker, `docker-compose.aws.yml`, `architecture-design.md`, README e testes de validação.
- **Ajustado por mim com o Claude Code, e por quê:** (1) regex com lookahead e comentários do `user_data.sh` — quebravam a validação e o `templatefile()`; (2) BOM e formatação do `database` — o `terraform fmt -check` falhava; (3) validação do CIDR de SSH — aceitava valores inválidos como `abc`; (4) caminho do `plan.txt` no workflow — o comentário no PR falharia; (5) descrição ASCII do RDS — o `apply` falhou.
