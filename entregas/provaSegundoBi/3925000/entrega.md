
# Prova do Segundo Bimestre — DevOps 2026.2

## Identificação

- **Nome:** Carollini Godoy dos Santos Roque
- **RA:** 3925000
- **Curso:** Análise e Desenvolvimento de Sistemas
- **Professor:** Alexandre da Costa Tavares Jr.
- **Data:** 06/12/2026

## Repositório do projeto

- **Fork:** https://github.com/caroll143/implement_Moodle
- **Branch:** [feature/terraform-aws](https://github.com/caroll143/implement_Moodle/tree/feature/terraform-aws)
- **Commit final:** [7afc71d](https://github.com/caroll143/implement_Moodle/commit/7afc71d)
- **Pull Request de validação:** https://github.com/caroll143/implement_Moodle/pull/1

## Evidências dos entregáveis

### Entregável 1 — Ambiente Docker local (15%)

- [x] [Moodle instalado e funcionando localmente](https://github.com/caroll143/implement_Moodle/blob/feature/terraform-aws/screenshots/moodle-local.png)
- [x] [Containers Docker em execução](https://github.com/caroll143/implement_Moodle/blob/feature/terraform-aws/screenshots/docker-containers.png)
- [x] Arquivo `.env` protegido pelo `.gitignore`.
- [x] [Docker Compose](https://github.com/caroll143/implement_Moodle/blob/feature/terraform-aws/docker/docker-compose.yml)

### Entregável 2 — Infraestrutura Terraform (30%)

- [x] [Módulo networking](https://github.com/caroll143/implement_Moodle/tree/feature/terraform-aws/terraform/modules/networking)
- [x] [Módulo compute](https://github.com/caroll143/implement_Moodle/tree/feature/terraform-aws/terraform/modules/compute)
- [x] [Módulo database](https://github.com/caroll143/implement_Moodle/tree/feature/terraform-aws/terraform/modules/database)
- [x] [Script user_data.sh](https://github.com/caroll143/implement_Moodle/blob/feature/terraform-aws/terraform/modules/compute/user_data.sh)
- [x] [Terraform Format e Validate](https://github.com/caroll143/implement_Moodle/blob/feature/terraform-aws/screenshots/terraform-validate.png)
- [x] [Terraform Plan](https://github.com/caroll143/implement_Moodle/blob/feature/terraform-aws/screenshots/terraform-plan.png)

Resultado do planejamento:

`Plan: 17 to add, 0 to change, 0 to destroy.`

A infraestrutura foi planejada para a região us-east-1, utilizando VPC, duas subnets públicas, duas subnets privadas, EC2 t3.micro, LabInstanceProfile e RDS PostgreSQL 15 privado.

### Entregável 3 — Documento de arquitetura (15%)

- [x] [Documento architecture-design.md](https://github.com/caroll143/implement_Moodle/blob/feature/terraform-aws/docs/architecture-design.md)
- [x] [Diagrama da arquitetura](https://github.com/caroll143/implement_Moodle/blob/feature/terraform-aws/docs/img/architecture-moodle.png)
- [x] [Evidência da estimativa de custos AWS](https://github.com/caroll143/implement_Moodle/blob/feature/terraform-aws/screenshots/aws-pricing-calculator.png)

Custo estimado: US$ 28,28 mensais e US$ 339,36 anuais.

### Entregável 4 — Workflows de CI/CD (15%)

- [x] [Workflow terraform-plan.yml](https://github.com/caroll143/implement_Moodle/blob/feature/terraform-aws/.github/workflows/terraform-plan.yml)
- [x] [GitHub Actions executado com sucesso](https://github.com/caroll143/implement_Moodle/blob/feature/terraform-aws/screenshots/github-actions.png)
- [x] [Terraform Plan publicado no Pull Request](https://github.com/caroll143/implement_Moodle/blob/feature/terraform-aws/screenshots/terraform-plan-pr.png)
- [x] [Pull Request com verificações aprovadas](https://github.com/caroll143/implement_Moodle/pull/1)

O pipeline realiza a autenticação na AWS utilizando GitHub Secrets, inicializa o Terraform, verifica a formatação, valida a configuração, executa o planejamento e publica o resultado no Pull Request.

### Entregável 5 — Kiro (15%)

- [x] [Spec do módulo networking](https://github.com/caroll143/implement_Moodle/tree/feature/terraform-aws/.kiro/specs/networking)
- [x] [Requirements](https://github.com/caroll143/implement_Moodle/blob/feature/terraform-aws/.kiro/specs/networking/requirements.md)
- [x] [Design](https://github.com/caroll143/implement_Moodle/blob/feature/terraform-aws/.kiro/specs/networking/design.md)
- [x] [Tasks](https://github.com/caroll143/implement_Moodle/blob/feature/terraform-aws/.kiro/specs/networking/tasks.md)
- [x] [Screenshot da criação da Spec](https://github.com/caroll143/implement_Moodle/blob/feature/terraform-aws/screenshots/kiro-spec.png)
- [x] [Screenshot da tarefa concluída](https://github.com/caroll143/implement_Moodle/blob/feature/terraform-aws/screenshots/kiro-task.png)
- [x] [Screenshot do Kiro Workflow](https://github.com/caroll143/implement_Moodle/blob/feature/terraform-aws/screenshots/kiro-workflow.png)

**Descrição do Workflow:**

O fluxo Bug Fix do Kiro foi utilizado para revisar o módulo networking, analisando subnets, tabelas de rotas e Security Groups.
A ferramenta identificou a ausência de uma tabela de rotas privada explicitamente associada às subnets privadas.
A correção foi realizada manualmente, seguida de uma nova validação e execução do Terraform Plan.

### Entregável 6 — Organização e boas práticas (10%)

- [x] [README.md atualizado](https://github.com/caroll143/implement_Moodle/blob/feature/terraform-aws/README.md)
- [x] [.gitignore configurado](https://github.com/caroll143/implement_Moodle/blob/feature/terraform-aws/.gitignore)
- [x] [Screenshot pytest -v: 64 testes aprovados](https://github.com/caroll143/implement_Moodle/blob/feature/terraform-aws/screenshots/pytest.png)
- [x] [Histórico de commits semânticos](https://github.com/caroll143/implement_Moodle/commits/feature/terraform-aws)
- [x] Credenciais e arquivos sensíveis mantidos fora do versionamento.

## Observações

Durante o desenvolvimento, foram encontradas dificuldades relacionadas à instalação do Docker Desktop, ao espaço disponível em disco, à configuração do WSL2, à autenticação do PostgreSQL e à execução dos workflows do GitHub Actions.

Esses problemas foram corrigidos, permitindo a instalação local do Moodle, a aprovação dos 64 testes e a execução bem-sucedida do pipeline de CI/CD.

A infraestrutura AWS foi validada por meio do Terraform Format, Validate e Plan. Não foi executado o Terraform Apply, evitando o consumo desnecessário dos créditos do AWS Academy Learner Lab. Portanto, a implantação efetiva na AWS não foi testada.

O Pull Request no fork do implement_Moodle foi utilizado para validar o pipeline de CI/CD.

## Ferramentas de IA utilizadas

- **ChatGPT:** auxílio na implementação dos módulos Terraform, configuração do Docker, elaboração da documentação, diagnóstico de erros e configuração dos workflows de CI/CD.
- **Kiro:** geração da Spec do módulo networking, execução de tarefa e revisão da infraestrutura utilizando o fluxo Bug Fix.

As sugestões foram acompanhadas de ajustes manuais, execução de comandos, testes e validações durante o desenvolvimento.
