# Entrega — Prova do Segundo Bimestre (Parte Prática)

**Aluno:** Matheus Gabriel Correa Braga Viana
**RA:** 6325053
**Data de entrega:** 10/12/2026

## Fork do Desafio

- URL do fork: https://github.com/Matiasdocs/implement_Moodle
- Branch principal com a solução: main
- Histórico de commits: https://github.com/Matiasdocs/implement_Moodle/commits/main

## Evidências

### Entregável 1 — Docker Local
- [x] Moodle em localhost:8080: https://github.com/Matiasdocs/implement_Moodle/blob/main/screenshots/01-docker-moodle-localhost.png
- [x] Status dos containers (docker ps): https://github.com/Matiasdocs/implement_Moodle/blob/main/screenshots/01b-docker-ps.png

### Entregável 2 — Terraform
- [x] Módulo networking: https://github.com/Matiasdocs/implement_Moodle/tree/main/terraform/modules/networking
- [x] Módulo compute (com user_data.sh): https://github.com/Matiasdocs/implement_Moodle/tree/main/terraform/modules/compute
- [x] Módulo database (RDS privado): https://github.com/Matiasdocs/implement_Moodle/tree/main/terraform/modules/database
- [x] Screenshot terraform validate: https://github.com/Matiasdocs/implement_Moodle/blob/main/screenshots/02-terraform-validate.png
- [x] Screenshot terraform plan sem erros: https://github.com/Matiasdocs/implement_Moodle/blob/main/screenshots/03-terraform-plan.png
- [x] Screenshot terraform fmt -check: https://github.com/Matiasdocs/implement_Moodle/blob/main/screenshots/04-terraform-fmt.png

### Entregável 3 — Documento de Arquitetura
- [x] docs/architecture-design.md: https://github.com/Matiasdocs/implement_Moodle/blob/main/docs/architecture-design.md

### Entregável 4 — CI/CD
- [x] terraform-plan.yml: https://github.com/Matiasdocs/implement_Moodle/blob/main/.github/workflows/terraform-plan.yml
- [x] Execuções no GitHub Actions: https://github.com/Matiasdocs/implement_Moodle/actions
- [x] Screenshot do workflow verde (plan comentado na PR): https://github.com/Matiasdocs/implement_Moodle/blob/main/screenshots/05-github-actions-plan.png

### Entregável 5 — Kiro e Kiro Workflows
- [x] Spec do Kiro (requirements/design/tasks): https://github.com/Matiasdocs/implement_Moodle/tree/main/.kiro/specs/networking
- [x] Screenshot do Kiro Workflow: https://github.com/Matiasdocs/implement_Moodle/blob/main/screenshots/06-kiro-workflow.png
- [x] Descrição: Rodei o Kiro Workflow `investigate` (recipe oficial do Kiro) sobre o módulo `networking`. O agente `wf-planner` fez uma investigação read-only de `terraform/modules/networking`, usando a Spec em `.kiro/specs/networking` como referência, listou os arquivos, checou se havia segredos versionados (`.pem`, `.tfstate`, `.tfvars`) e gerou um relatório citado com riscos e recomendações, sem alterar nenhum arquivo. Ajudou a confirmar a aderência do módulo às restrições do Learner Lab e à regra de menor privilégio dos Security Groups.

### Entregável 6 — Organização
- [x] Screenshot pytest -v (64 passed): https://github.com/Matiasdocs/implement_Moodle/blob/main/screenshots/07-pytest.png
- [x] Commits semânticos: https://github.com/Matiasdocs/implement_Moodle/commits/main

## Relatório Final do Projeto

Comecei pegando o template implement_Moodle, que já vinha com o ambiente Docker funcionando localmente, e fui completando a parte que faltava: a infraestrutura na AWS. Pra deixar mais organizado, separei o Terraform em três módulos. No networking eu montei a VPC (10.0.0.0/16), duas subnets públicas e duas privadas em zonas de disponibilidade diferentes, o internet gateway, a route table e os dois security groups. No compute ficou a EC2 t3.micro com o Amazon Linux 2023, usando o LabInstanceProfile (porque o Learner Lab não deixa criar role de IAM) e um script user_data.sh que instala o Docker e sobe o Moodle sozinho quando a máquina liga. E no database coloquei o RDS PostgreSQL 15 em db.t3.micro, numa subnet privada pra não ficar exposto na internet. Na raiz eu junto os três módulos e passo o endereço do banco pra EC2 pelos outputs.

Minha preocupação o tempo todo foi deixar o ambiente seguro. O banco só aceita conexão que venha da aplicação (a porta 5432 é liberada apenas para o security group da EC2), o SSH só libera o meu IP e nenhuma senha fica escrita no código, tudo vai por variável e o terraform.tfvars nem chega a entrar no Git. O que me deu mais trabalho foi entender as limitações do Learner Lab, porque não dá pra usar IAM, Route 53 nem ACM, então no lugar de um domínio com HTTPS acabei acessando o Moodle pelo próprio DNS público da EC2 na porta 80 mesmo. Depois que ajustei isso, rodei o terraform fmt, o validate (deu Success) e o plan, que listou os 14 recursos sem nenhum erro. Também montei o workflow no GitHub Actions que roda o plan a cada pull request e comenta o resultado na própria PR, e deixei os 64 testes do pytest passando.

## Ferramentas de IA utilizadas

Usei o Kiro (IDE agêntica da AWS) para criar a Spec do módulo networking (.kiro/specs/networking) e para rodar o Workflow investigate. Também contei com a assistência do Claude Opus 4.8 para me apoiar na estruturação dos módulos Terraform, do documento de arquitetura e do workflow de CI. Revisei, executei e validei todas as saídas por conta própria (terraform validate/plan, GitHub Actions e pytest).
