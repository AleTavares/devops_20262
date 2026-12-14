# Entrega — Prova do Segundo Bimestre (Parte Prática)

**Aluno:** Eloísa Brandão
**RA:** 2325096
**Data de entrega:** 10/12/2026

## Fork do Desafio

- URL do fork: https://github.com/brandelas/implement_Moodle
- Branch principal com a solução: `main`
- Commit final: https://github.com/brandelas/implement_Moodle/commit/e20cccb276537e7bd8f665225c89eb403b542f3d

## Evidências

> Todas as evidências (screenshots, código, documentos) estão no fork acima.

### Entregável 1 — Docker Local
- [x] Screenshot do Moodle em localhost:8080: https://github.com/brandelas/implement_Moodle/blob/e20cccb276537e7bd8f665225c89eb403b542f3d/screenshots/01-docker-moodle-localhost.png
- [x] Status dos containers (`docker compose ps`: db healthy, moodle running): https://github.com/brandelas/implement_Moodle/blob/e20cccb276537e7bd8f665225c89eb403b542f3d/screenshots/02-docker-compose-ps.png

### Entregável 2 — Terraform
- [x] Módulo `networking`: https://github.com/brandelas/implement_Moodle/tree/e20cccb276537e7bd8f665225c89eb403b542f3d/terraform/modules/networking
- [x] Módulo `compute` (com `user_data.sh`): https://github.com/brandelas/implement_Moodle/tree/e20cccb276537e7bd8f665225c89eb403b542f3d/terraform/modules/compute
- [x] Módulo `database` (RDS privado): https://github.com/brandelas/implement_Moodle/tree/e20cccb276537e7bd8f665225c89eb403b542f3d/terraform/modules/database
- [x] Configuração raiz que integra os módulos: https://github.com/brandelas/implement_Moodle/tree/e20cccb276537e7bd8f665225c89eb403b542f3d/terraform
- [x] Screenshot `terraform fmt -check` + `terraform validate`: https://github.com/brandelas/implement_Moodle/blob/e20cccb276537e7bd8f665225c89eb403b542f3d/screenshots/03-terraform-fmt-validate.png
- [x] Screenshot `terraform plan` sem erros (`Plan: 15 to add, 0 to change, 0 to destroy`): https://github.com/brandelas/implement_Moodle/blob/e20cccb276537e7bd8f665225c89eb403b542f3d/screenshots/04-terraform-plan.png

### Entregável 3 — Documento de Arquitetura
- [x] `docs/architecture-design.md`: https://github.com/brandelas/implement_Moodle/blob/e20cccb276537e7bd8f665225c89eb403b542f3d/docs/architecture-design.md
- [x] Estimativa na AWS Pricing Calculator: https://calculator.aws/#/estimate?id=234b16dd6885e02d6bf40c21f1332ee99d90c122

### Entregável 4 — CI/CD
- [x] `terraform-plan.yml`: https://github.com/brandelas/implement_Moodle/blob/e20cccb276537e7bd8f665225c89eb403b542f3d/.github/workflows/terraform-plan.yml
- [x] Execução do Terraform Plan no GitHub Actions: https://github.com/brandelas/implement_Moodle/actions/runs/45548357561
- [x] Screenshot da execução: https://github.com/brandelas/implement_Moodle/blob/e20cccb276537e7bd8f665225c89eb403b542f3d/screenshots/05-actions-terraform-plan.png
- [x] Terraform Plan executado em Pull Request do fork, com o plano publicado como comentário: https://github.com/brandelas/implement_Moodle/pull/1 (execução: https://github.com/brandelas/implement_Moodle/actions/runs/48592913284)
- [x] Screenshot do comentário do plano na PR: https://github.com/brandelas/implement_Moodle/blob/e20cccb276537e7bd8f665225c89eb403b542f3d/screenshots/06-pr-comentario-plan.png
- [x] Terraform Validate e Docker Lint aprovados: https://github.com/brandelas/implement_Moodle/blob/e20cccb276537e7bd8f665225c89eb403b542f3d/screenshots/07-actions-validate-lint.png

### Entregável 5 — Kiro e Kiro Workflows
- [x] Specs do Kiro em `.kiro/specs/` (módulos `networking`, `compute` e `database`): https://github.com/brandelas/implement_Moodle/tree/e20cccb276537e7bd8f665225c89eb403b542f3d/.kiro/specs
- [x] Screenshot da Spec: https://github.com/brandelas/implement_Moodle/blob/e20cccb276537e7bd8f665225c89eb403b542f3d/screenshots/08-kiro-spec.png
- [x] Screenshot do Kiro Workflow: https://github.com/brandelas/implement_Moodle/blob/e20cccb276537e7bd8f665225c89eb403b542f3d/screenshots/09-kiro-workflow.png
- [x] Relatório gerado pelo workflow: https://github.com/brandelas/implement_Moodle/blob/e20cccb276537e7bd8f665225c89eb403b542f3d/.agents/tasks/investigate-userdata-al2023-t3micro.md
- [x] Descrição: executei o workflow **investigate** do Kiro (execução `investigate-userdata-al2023-t3micro`) para revisar, em modo somente leitura, a compatibilidade do `user_data.sh` com Amazon Linux 2023 numa `t3.micro`. O workflow gerou um relatório com 20 achados e confirmou como corretos a instalação do Docker e do Compose v2, o IMDSv2, o `format: raw` e o retry no download. Conferi cada alerta no código: o "crítico" C-01 era um falso positivo (`docker compose version` não depende do daemon), assim como A-01 e A-03, e o A-02 (`config.php` fora de volume) já estava documentado como limitação. Por isso nenhuma alteração foi necessária.

### Entregável 6 — Organização
- [x] Screenshot `pytest -v` passando (65 passed): https://github.com/brandelas/implement_Moodle/blob/e20cccb276537e7bd8f665225c89eb403b542f3d/screenshots/10-pytest.png
- [x] Commits semânticos presentes: https://github.com/brandelas/implement_Moodle/commits/main

## Observações

- **Divergências entre o enunciado da prova e o template, e como foram resolvidas** (prevaleceu o enunciado, que é o requisito mais específico):
  - **Tipo da EC2:** o enunciado exige `t3.micro`; a rubrica do template cita `t3.medium`. Usei `t3.micro`. Para compensar o 1 GB de RAM, o `user_data.sh` cria um swap de 2 GB e o disco raiz tem 16 GB.
  - **Perfil IAM:** `iam_instance_profile = "LabInstanceProfile"` (o instance profile que contém a role `LabRole`), sem nenhum recurso IAM.
  - **`terraform-plan.yml`:** o enunciado pede execução em Pull Request com o plano comentado; a rubrica pede `workflow_dispatch`. O workflow tem os dois gatilhos e falha se o `plan` falhar.
  - **Subnets públicas:** o template cita uma; o enunciado pede pelo menos duas em AZs diferentes. Implementei duas.
- **Correções em arquivos do template:** o `terraform-validate.yml` original usava `hashFiles()` no `if` do job, o que o GitHub rejeita ("Unrecognized function: 'hashFiles'"). O `docker-lint.yml` falhava no `hadolint` e na validação do Compose sem `.env`. Os dois foram corrigidos e estão verdes. No `pytest`, foi removido o limite de tempo do Hypothesis no `conftest.py` (o `git check-ignore` excedia 200 ms no Windows), sem alterar o que os testes verificam.
- **Segurança:** SSH validado como `/32` (`0.0.0.0/0` é rejeitado), RDS privado com `sg-db` aceitando a porta 5432 apenas do `sg-app`, IMDSv2 obrigatório, disco criptografado, credenciais `sensitive` e `terraform.tfvars`/state fora do Git. Os riscos residuais (state e user_data com credenciais) estão documentados na arquitetura. No CI, as credenciais da AWS e as variáveis sensíveis entram somente por GitHub Secrets. O backend do Terraform é local, e o state não é versionado (justificativa em docs/architecture-design.md).
- **Provisionamento:** a validação foi feita com `fmt`, `validate` e `plan` (local e no GitHub Actions, usando as credenciais temporárias do Learner Lab). **Não foi executado `terraform apply`**, portanto o Moodle não foi implantado na AWS.
- **Commits da aula 14:** os commits `e781044` (governança) e `28cda84` (chaos) também estão no histórico da `main`, mas não fazem parte da prova: só adicionam arquivos e não alteram nenhum arquivo da prova. Por isso os links deste documento estão fixados no commit final.

## Ferramentas de IA utilizadas

- **Kiro:** criação e revisão das Specs (requirements, design e tasks) dos três módulos; implementação do módulo `networking` e da base dos módulos `database` e `compute` a partir das Specs; relatório de auditoria inicial (`docs/audit-report-prova-pratica.md`); execução do workflow `investigate` descrito acima.
- **Claude (Anthropic):** auditoria comparando o fork com o enunciado oficial e a rubrica; configuração raiz do Terraform, `aws_instance`, `docker-compose.prod.yml`, outputs de conexão do banco e `terraform-plan.yml`; correção de bugs que só apareceriam no plan, no apply ou no CI (diretiva `%{` no `templatefile()`, fallback incompatível do Docker CE no AL2023, travessão não-ASCII nas descrições dos Security Groups, `hashFiles` no workflow, `hadolint`); revisão das Specs; atualização do `architecture-design.md`, do `README.md` e da estimativa na AWS Pricing Calculator; avaliação dos achados do Kiro.
- **Revisão manual:** Subi o ambiente Docker na minha máquina e conferi se os contêineres estavam funcionando e se o Moodle abria em `localhost:8080`. Rodei os testes e as validações do Terraform e, quando um teste falhou no Windows, entendi o motivo antes de aceitar a correção. Configurei o Learner Lab, criei a chave SSH, preenchi o `terraform.tfvars` com o meu IP e cadastrei os secrets no GitHub. Depois rodei o `terraform plan` no meu computador e no GitHub Actions e conferi os 15 recursos que seriam criados. Também testei o workflow numa Pull Request do meu fork e vi o plano publicado como comentário. Quando os workflows do template deram erro, acompanhei as correções e confirmei que passaram. Rodei o workflow `investigate` do Kiro e conferi cada alerta no código, descartando os que estavam errados. Nas diferenças entre o enunciado e o template, segui o enunciado da prova (`t3.micro`, `LabInstanceProfile` e os dois gatilhos do workflow). Por fim, decidi não rodar o `terraform apply`, para não criar recursos na AWS sem necessidade. Aprendi que a IA acelera a revisão, mas cada sugestão precisa ser checada.
