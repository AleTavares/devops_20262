# Prova Prática — Segundo Bimestre — DevOps

**Aluno:** Denise Maider Batista de Macedo
**RA:** 6325028
**Data de entrega:** 10/12/2026

## Fork do Desafio

- URL do fork: https://github.com/Denisemayder/implement_Moodle
- Branch da solução: prova-devops-6325028
- Commit final: https://github.com/Denisemayder/implement_Moodle/commit/90cf7d58116844419e94baf3fd7654e577579e8d

## Evidências

### Entregável 1 — Docker Local

- [x] [Moodle local](https://github.com/Denisemayder/implement_Moodle/blob/90cf7d58116844419e94baf3fd7654e577579e8d/screenshots/moodle-local.png)
- [x] [Containers Docker](https://github.com/Denisemayder/implement_Moodle/blob/90cf7d58116844419e94baf3fd7654e577579e8d/screenshots/docker-containers.png)
- [x] [Moodle na porta 8081](https://github.com/Denisemayder/implement_Moodle/blob/90cf7d58116844419e94baf3fd7654e577579e8d/screenshots/moodle-porta-8081.png)

### Entregável 2 — Terraform

- [x] [Módulo Networking](https://github.com/Denisemayder/implement_Moodle/tree/90cf7d58116844419e94baf3fd7654e577579e8d/terraform/modules/networking)
- [x] [Módulo Compute](https://github.com/Denisemayder/implement_Moodle/tree/90cf7d58116844419e94baf3fd7654e577579e8d/terraform/modules/compute)
- [x] [Módulo Database](https://github.com/Denisemayder/implement_Moodle/tree/90cf7d58116844419e94baf3fd7654e577579e8d/terraform/modules/database)
- [x] [Terraform Validate — execução CI](https://github.com/Denisemayder/implement_Moodle/actions/runs/48685903749)
- [x] [Terraform Plan](https://github.com/Denisemayder/implement_Moodle/blob/90cf7d58116844419e94baf3fd7654e577579e8d/screenshots/terraform-plan.png)
- [x] [Terraform Apply](https://github.com/Denisemayder/implement_Moodle/blob/90cf7d58116844419e94baf3fd7654e577579e8d/screenshots/terraform-apply.png)
- [x] [EC2 e outputs](https://github.com/Denisemayder/implement_Moodle/blob/90cf7d58116844419e94baf3fd7654e577579e8d/screenshots/aws-ec2-outputs.png)
- [x] [Cloud-init](https://github.com/Denisemayder/implement_Moodle/blob/90cf7d58116844419e94baf3fd7654e577579e8d/screenshots/aws-cloud-init.png)
- [x] [Moodle funcionando na AWS](https://github.com/Denisemayder/implement_Moodle/blob/90cf7d58116844419e94baf3fd7654e577579e8d/screenshots/moodle-aws.png)

### Entregável 3 — Documento de Arquitetura

- [x] [Documento de arquitetura](https://github.com/Denisemayder/implement_Moodle/blob/90cf7d58116844419e94baf3fd7654e577579e8d/docs/architecture-design.md)
- [x] [Diagrama de arquitetura](https://github.com/Denisemayder/implement_Moodle/blob/90cf7d58116844419e94baf3fd7654e577579e8d/docs/img/arquitetura-moodle-aws.png)

### Entregável 4 — CI/CD

- [x] [Workflow Terraform Plan](https://github.com/Denisemayder/implement_Moodle/blob/90cf7d58116844419e94baf3fd7654e577579e8d/.github/workflows/terraform-plan.yml)
- [x] [Workflow Terraform Validate](https://github.com/Denisemayder/implement_Moodle/blob/90cf7d58116844419e94baf3fd7654e577579e8d/.github/workflows/terraform-validate.yml)
- [x] [Execução bem-sucedida do Terraform Plan](https://github.com/Denisemayder/implement_Moodle/actions/runs/48685903844)
- [x] [Screenshot dos três workflows aprovados](https://github.com/Denisemayder/implement_Moodle/blob/90cf7d58116844419e94baf3fd7654e577579e8d/screenshots/github-actions-success.png)
- [x] [Pull Request de validação](https://github.com/Denisemayder/implement_Moodle/pull/1)
- [x] [Resumo automático do Terraform Plan](https://github.com/Denisemayder/implement_Moodle/blob/90cf7d58116844419e94baf3fd7654e577579e8d/docs/terraform-plan-ci.md)

### Entregável 5 — Kiro e Kiro Workflows

- [x] [Kiro Spec — Compute](https://github.com/Denisemayder/implement_Moodle/tree/90cf7d58116844419e94baf3fd7654e577579e8d/.kiro/specs/compute)
- [x] [Requirements](https://github.com/Denisemayder/implement_Moodle/blob/90cf7d58116844419e94baf3fd7654e577579e8d/.kiro/specs/compute/requirements.md)
- [x] [Design](https://github.com/Denisemayder/implement_Moodle/blob/90cf7d58116844419e94baf3fd7654e577579e8d/.kiro/specs/compute/design.md)
- [x] [Tasks](https://github.com/Denisemayder/implement_Moodle/blob/90cf7d58116844419e94baf3fd7654e577579e8d/.kiro/specs/compute/tasks.md)
- [x] [Screenshot da Kiro Spec](https://github.com/Denisemayder/implement_Moodle/blob/90cf7d58116844419e94baf3fd7654e577579e8d/screenshots/kiro-spec-compute.png)
- [x] [Relatório da investigação](https://github.com/Denisemayder/implement_Moodle/blob/90cf7d58116844419e94baf3fd7654e577579e8d/docs/kiro-workflow-investigate.md)
- [ ] Screenshot do Workflow Investigate nativo.

O agente do Kiro auxiliou na investigação da falha do
Terraform Validate, identificando o uso inadequado de
hashFiles no nível do job e analisando a correção existente.
O recurso Workflow Investigate nativo não foi localizado.

### Entregável 6 — Organização

- [x] [Histórico de commits](https://github.com/Denisemayder/implement_Moodle/commits/prova-devops-6325028)
- [x] [Gitignore](https://github.com/Denisemayder/implement_Moodle/blob/90cf7d58116844419e94baf3fd7654e577579e8d/.gitignore)
- [x] [Testes](https://github.com/Denisemayder/implement_Moodle/tree/90cf7d58116844419e94baf3fd7654e577579e8d/tests)
- [x] [README](https://github.com/Denisemayder/implement_Moodle/blob/90cf7d58116844419e94baf3fd7654e577579e8d/README.md)
- [ ] Screenshot específico do pytest -v.

Foram executados 64 testes com sucesso.

## Observações

- O Moodle local utiliza a porta 8081, conforme autorização do professor.
- A infraestrutura possui duas subnets públicas e duas privadas,
  distribuídas em duas zonas de disponibilidade.
- O diagrama não representa a segunda subnet pública, adicionada
  posteriormente e documentada no README.
- Foi utilizada uma instância EC2 t3.medium.
- O RDS PostgreSQL foi configurado como privado.
- As senhas são protegidas por parâmetros SecureString no SSM.
- O Terraform Apply criou 23 recursos com sucesso.
- O Moodle foi acessado pelo DNS público da EC2.
- O Terraform Destroy removeu os 23 recursos provisionados.
- Os três workflows do GitHub Actions foram aprovados.
- O Terraform Plan automatizado publicou um resumo de 23 recursos,
  sem provisionar infraestrutura.
- As credenciais temporárias do Learner Lab precisam ser renovadas
  para novas execuções do Terraform Plan.
- A investigação com Kiro foi realizada pelo chat do agente,
  sem utilização do Workflow Investigate nativo.

## Ferramentas de IA utilizadas

- Kiro IDE: criação de Spec, planejamento, validação e investigação.
- Claude Code: auxílio na implementação e revisão técnica.
- ChatGPT: orientação técnica, diagnóstico de erros, revisão,
  testes e organização da documentação e da entrega.
