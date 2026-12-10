# Entrega — Prova do Segundo Bimestre (Parte Prática)

**Aluno:** Lucas José Campos da Rocha  
**RA:** 6325123  
**Data:** 10/12/2026

## Fork do Desafio

- Repositório: https://github.com/crocodiles128/implement_Moodle
- Branch da solução: [feat/complete-moodle-aws-challenge](https://github.com/crocodiles128/implement_Moodle/tree/feat/complete-moodle-aws-challenge)
- Pull request do projeto: [AleTavares/implement_Moodle#10](https://github.com/AleTavares/implement_Moodle/pull/10)
- Commit final da solução: [80fe362](https://github.com/crocodiles128/implement_Moodle/commit/80fe3624324a8ef1eab0b849898ad9f1f2d390f3)
- Commit das capturas: [f1fe1a9](https://github.com/crocodiles128/implement_Moodle/commit/f1fe1a9)

## Evidências

### Entregável 1 — Docker Local

- [x] [Screenshot do Moodle em `localhost:8080`](https://github.com/crocodiles128/implement_Moodle/blob/feat/complete-moodle-aws-challenge/screenshots/moodle-local.png)
- Compose: [docker/docker-compose.yml](https://github.com/crocodiles128/implement_Moodle/blob/feat/complete-moodle-aws-challenge/docker/docker-compose.yml)

### Entregável 2 — Terraform

- Módulo `networking`: [terraform/modules/networking](https://github.com/crocodiles128/implement_Moodle/tree/feat/complete-moodle-aws-challenge/terraform/modules/networking)
- Módulo `compute` e `user_data.sh`: [terraform/modules/compute](https://github.com/crocodiles128/implement_Moodle/tree/feat/complete-moodle-aws-challenge/terraform/modules/compute)
- Módulo `database`: [terraform/modules/database](https://github.com/crocodiles128/implement_Moodle/tree/feat/complete-moodle-aws-challenge/terraform/modules/database)
- [x] [Screenshot de `terraform fmt -check -recursive`](https://github.com/crocodiles128/implement_Moodle/blob/feat/complete-moodle-aws-challenge/screenshots/terraform-fmt.png)
- [x] [Screenshot de `terraform validate`](https://github.com/crocodiles128/implement_Moodle/blob/feat/complete-moodle-aws-challenge/screenshots/terraform-validate.png)
- [ ] `terraform plan`: não executado nesta verificação; o AWS Learner Lab não foi reaberto.

### Entregável 3 — Documento de Arquitetura

- [x] [docs/architecture-design.md](https://github.com/crocodiles128/implement_Moodle/blob/feat/complete-moodle-aws-challenge/docs/architecture-design.md)
- Diagrama: [docs/img/diagrama.png](https://github.com/crocodiles128/implement_Moodle/blob/feat/complete-moodle-aws-challenge/docs/img/diagrama.png)

### Entregável 4 — CI/CD

- Workflow: [.github/workflows/terraform-plan.yml](https://github.com/crocodiles128/implement_Moodle/blob/feat/complete-moodle-aws-challenge/.github/workflows/terraform-plan.yml)
- [ ] Execução bem-sucedida do workflow na PR: não comprovada. [Histórico de execuções](https://github.com/crocodiles128/implement_Moodle/actions).

### Entregável 5 — Kiro e Kiro Workflows

- [ ] Spec do Kiro: não criada.
- [ ] Screenshot do Kiro Workflow: não disponível.
- O Kiro não foi utilizado neste desafio.

### Entregável 6 — Organização

- [x] Testes executados localmente: `47 passed` (`pytest -v`).
- [ ] Screenshot de `pytest -v`: não disponível.
- Histórico de commits: [branch da solução](https://github.com/crocodiles128/implement_Moodle/commits/feat/complete-moodle-aws-challenge).

## Observações

As capturas disponíveis foram publicadas no fork. Nesta nova validação, `docker compose config` passou e o PostgreSQL ficou saudável; o Moodle continuou instalando plugins por cinco minutos e não respondeu HTTP 200. A captura existente corresponde a uma execução anterior.

`terraform fmt`, `terraform init -backend=false` e `terraform validate` passaram localmente, assim como os 47 testes. `terraform plan`, execução bem-sucedida do workflow na PR, publicação/deploy ECR e evidências do Kiro/Bedrock não foram comprovados; esses itens permanecem pendentes. Não havia credenciais AWS Learner Lab ativas no ambiente.

## Relatório Final do Projeto

- Parti do template do Moodle Docker AWS Challenge e mantive a aplicação local em Docker Compose com PostgreSQL 15.
- Organizei a infraestrutura em módulos Terraform para networking, compute e database.
- A VPC separa EC2 pública e RDS privado; o acesso ao RDS é restrito ao security group da EC2.
- O `user_data.sh` instala Docker/Compose e configura o Moodle para iniciar no boot.
- O RDS foi fixado em PostgreSQL 15.17, com acesso privado e criptografia em repouso.
- Ajustei a região para `us-east-1`, conforme o AWS Academy Learner Lab.
- Completei o documento de arquitetura com componentes, decisões, segurança, escalabilidade e custos estimados.
- Corrigi o workflow Terraform para pular a validação sem configuração e alinhei o limiar do hadolint.
- `terraform fmt`, `terraform validate` e os 47 testes passaram localmente.
- A principal dificuldade desta verificação foi a longa instalação inicial do Moodle, que não terminou de responder dentro de cinco minutos.
- Sem credenciais temporárias, não pude executar `terraform plan/apply`, publicar no ECR nem validar a infraestrutura no Lab.
- Kiro/Bedrock e o workflow de IA não foram implementados; não alego integração de IA no projeto.
- O próximo passo é repetir os testes de inicialização e concluir a validação com uma sessão AWS ativa, registrando evidências reais.

## Ferramentas de IA utilizadas

GitHub Copilot CLI foi utilizado como apoio na implementação e preparação desta entrega. Kiro não foi utilizado.
