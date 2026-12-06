# Entrega — Aula 15 (TF): Relatório de Avanço e Entrega do Portfólio

**Aluno:** Hector Marcelo Pedroso Dos Santos
**RA:** 6125136
**Data:** 06/12/2026

## Fork do projeto

- URL: https://github.com/hectorbackfront/implement_Moodle
- Branch: `main` (as branches das aulas 12, 13 e 14 foram mescladas pelo PR #1 do fork)
- Commit final: https://github.com/hectorbackfront/implement_Moodle/commit/5fa29f8
- Entrega da prova (parte prática): PR #411, branch `prova2/5372812`

## Evidências

### Entregável 1 — Docker Local
- [x] Moodle em localhost:8080: https://github.com/hectorbackfront/implement_Moodle/blob/main/docs/img/moodle-local.png

### Entregável 2 — Terraform
- [x] Módulo `networking`: https://github.com/hectorbackfront/implement_Moodle/tree/main/terraform/modules/networking
- [x] Módulo `compute` (com `user_data.sh`): https://github.com/hectorbackfront/implement_Moodle/tree/main/terraform/modules/compute
- [x] Módulo `database` (RDS privado): https://github.com/hectorbackfront/implement_Moodle/tree/main/terraform/modules/database
- [x] `terraform plan` sem erros: https://github.com/hectorbackfront/implement_Moodle/blob/main/docs/img/terraform-plan.png
- [x] `terraform apply` concluído: https://github.com/hectorbackfront/implement_Moodle/blob/main/docs/img/terraform-apply.png
- [x] Módulos extras das aulas 12 e 13: [`monitoring`](https://github.com/hectorbackfront/implement_Moodle/tree/main/terraform/modules/monitoring) e [`registry`](https://github.com/hectorbackfront/implement_Moodle/tree/main/terraform/modules/registry)

### Entregável 3 — Documento de Arquitetura
- [x] https://github.com/hectorbackfront/implement_Moodle/blob/main/docs/architecture-design.md

### Entregável 4 — CI/CD
- [x] `terraform-plan.yml`: https://github.com/hectorbackfront/implement_Moodle/blob/main/.github/workflows/terraform-plan.yml
- [x] Execução no GitHub Actions: https://github.com/hectorbackfront/implement_Moodle/blob/main/docs/img/github-actions-terraform-plan.png
- [x] CI do microserviço com push no Amazon ECR: https://github.com/hectorbackfront/implement_Moodle/blob/main/.github/workflows/notifier-ci.yml

### Entregável 5 — Kiro e Kiro Workflows
- [x] Spec do Kiro: https://github.com/hectorbackfront/implement_Moodle/tree/main/.kiro/specs/compute
- [x] Kiro Workflow: https://github.com/hectorbackfront/implement_Moodle/blob/main/docs/img/kiro-workflow.png
- [x] O Kiro Workflow leu a Spec do módulo `compute` e implementou os módulos `compute` e `database`, os arquivos raiz e o `terraform-plan.yml`, respeitando as restrições do Learner Lab (sem criar roles IAM, usando o `LabInstanceProfile`). Depois rodou `terraform validate` e `pytest` para conferir o resultado.

### Entregável 6 — Organização
- [x] `pytest -v` passando: [parte 1](https://github.com/hectorbackfront/implement_Moodle/blob/main/docs/img/pytest-parte1.png) e [parte 2](https://github.com/hectorbackfront/implement_Moodle/blob/main/docs/img/pytest-parte2.png) (64 testes na prova; hoje são 117 com os das aulas 12 a 14)
- [x] Commits semânticos: https://github.com/hectorbackfront/implement_Moodle/commits/main

## Relatório Final do Projeto

O projeto começou com o Moodle rodando no Docker local. A imagem `bitnami/moodle` tinha sido descontinuada, então troquei pela `oksigenia/moodle:4.5`, compatível com PostgreSQL 15.

Na Aula 11 escrevi o documento de arquitetura e o módulo `networking`: VPC com subnets públicas e privadas em duas AZs, porque o RDS exige pelo menos duas. Para a prova usei uma Spec do Kiro e o Kiro Workflow para os módulos `compute` e `database` e o `terraform-plan.yml`. A parte mais difícil foi colocar o Moodle de pé na AWS:
- o RDS exigia SSL e precisei de um parameter group com `rds.force_ssl = 0`;
- o disco de 2 GB não comportava a imagem e aumentei para 20 GB;
- a senha com `@` era recusada pelo RDS.

Nas aulas seguintes o foco foi operar o sistema:
- **Aula 12:** criei um `deploy.sh` que confere a saúde da versão nova e volta sozinho para a anterior. Na EC2 ele restaurou o serviço em 12 s. Também fiz alarmes do CloudWatch com detecção de anomalia, que passam pelo SNS para uma Lambda que sugere a causa e o runbook.
- **Aula 13:** criei o microserviço `moodle-notifier`, que registra os eventos de deploy. O CI dele roda lint, testes com 80% de cobertura e smoke test, e publica a imagem no Amazon ECR com tag imutável.
- **Aula 14:** fiz um Game Day com cinco experimentos de caos, as regras de governança de PR e o agente DevOps Guardian, que revisa todo PR e detectou um drift real na infraestrutura.

A principal decisão foi tratar a IA como apoio, não como dependência: o Bedrock é negado no Learner Lab, então o Guardian e a Lambda usam regras quando o modelo não está disponível.

O que mais me ensinou foi o que deu errado:
- um falso "DEPLOY OK" quando o pull da imagem falhava (o contêiner antigo continuava respondendo 200);
- um `set -e` que encerrava o script antes do rollback;
- o IP da EC2 que muda a cada sessão do Lab;
- o experimento E2 do Game Day, que refutou minha hipótese de que o Docker religaria um contêiner derrubado à mão.

Aprendi a medir em vez de supor, a conferir cada `terraform plan` antes do apply e a nunca versionar credenciais.

**Ficou pendente:** instalar o watchdog na EC2 (só testado localmente) e ligar a branch protection no GitHub. **Próximos passos:** trocar as chaves estáticas por OIDC, usar ALB com Auto Scaling e RDS Multi-AZ e ativar o Bedrock numa conta AWS comum.

## Ferramentas de IA utilizadas

- **Kiro:** Spec do módulo `compute` e Kiro Workflow que implementou os módulos `compute` e `database` e o `terraform-plan.yml`.
- **Claude Code:** assistente nas aulas 12 a 14 (código, testes, revisão e documentação). Os testes e experimentos rodaram no meu ambiente e na minha conta do Learner Lab.
