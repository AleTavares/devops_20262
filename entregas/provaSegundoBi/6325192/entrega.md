# Entrega — Prova do Segundo Bimestre (Parte Prática)

**Aluno:** Emar Cristian Silva Teruo Ito
**RA:** 6325192
**Data de entrega:** 09/12/2026

## Fork do Desafio

- URL do fork: https://github.com/iHawlKz7/implement_Moodle
- Branch principal com a solução: `feature/terraform-aws`
- Commit final: https://github.com/iHawlKz7/implement_Moodle/commit/b07a01c3e16b7ccf356b7d6ba998be8948f7f54e

## Evidências

Todas as evidências, códigos e documentos estão disponíveis no fork do projeto.

### Entregável 1 — Docker Local

- [x] [Evidência do Moodle local](https://github.com/iHawlKz7/implement_Moodle/blob/feature/terraform-aws/docs/img/docker-moodle.png)
- [x] [Status dos containers](https://github.com/iHawlKz7/implement_Moodle/blob/feature/terraform-aws/docs/img/docker-containers.png)

A instalação automatizada também foi validada localmente na porta 8082. A evidência específica da interface na porta 8080 não foi reconfirmada nesta revisão.

### Entregável 2 — Terraform

- [x] [Módulo networking](https://github.com/iHawlKz7/implement_Moodle/tree/feature/terraform-aws/terraform/modules/networking)
- [x] [Módulo compute](https://github.com/iHawlKz7/implement_Moodle/tree/feature/terraform-aws/terraform/modules/compute)
- [x] [Script user_data.sh](https://github.com/iHawlKz7/implement_Moodle/blob/feature/terraform-aws/terraform/modules/compute/user_data.sh)
- [x] [Módulo database](https://github.com/iHawlKz7/implement_Moodle/tree/feature/terraform-aws/terraform/modules/database)
- [x] [Screenshot terraform fmt e validate](https://github.com/iHawlKz7/implement_Moodle/blob/feature/terraform-aws/docs/img/terraform-validacoes.png)
- [ ] Screenshot original do Terraform Plan não recuperado.
- [x] [Registro das validações e do Terraform Plan](https://github.com/iHawlKz7/implement_Moodle/blob/feature/terraform-aws/docs/architecture-design.md)
- [x] [Evidência da implantação do Moodle na AWS](https://github.com/iHawlKz7/implement_Moodle/blob/feature/terraform-aws/docs/img/moodle-aws.png)

### Entregável 3 — Documento de Arquitetura

- [x] [Documento de arquitetura](https://github.com/iHawlKz7/implement_Moodle/blob/feature/terraform-aws/docs/architecture-design.md)
- [x] [Diagrama da arquitetura](https://github.com/iHawlKz7/implement_Moodle/blob/feature/terraform-aws/docs/img/diagrama.png)

O documento apresenta a arquitetura, os componentes, as justificativas de segurança, as limitações e a estimativa mensal de custos.

### Entregável 4 — CI/CD

- [x] [Workflow terraform-plan.yml](https://github.com/iHawlKz7/implement_Moodle/blob/feature/terraform-aws/.github/workflows/terraform-plan.yml)
- [ ] Execução integral do workflow com autenticação AWS não comprovada.

O workflow implementa formatação, inicialização, validação, autenticação com credenciais temporárias e execução do Terraform Plan. Por segurança, publica um resumo do plano na PR, evitando a exposição de informações sensíveis.

### Entregável 5 — Kiro e Kiro Workflows

- [x] [Kiro Spec — Requirements, Design e Tasks](https://github.com/iHawlKz7/implement_Moodle/tree/feature/terraform-aws/.kiro/specs/moodle-aws)
- [x] [Screenshot da Kiro Spec](https://github.com/iHawlKz7/implement_Moodle/blob/feature/terraform-aws/docs/img/kiro-spec.png)
- [x] [Evidência da execução do Agent Hook](https://github.com/iHawlKz7/implement_Moodle/blob/feature/terraform-aws/docs/img/kiro-workflow.jpg)
- [x] [Relatório de desenvolvimento com Kiro](https://github.com/iHawlKz7/implement_Moodle/blob/feature/terraform-aws/docs/kiro-development-report.md)

O Kiro foi utilizado no planejamento, na especificação dos módulos Terraform e no apoio ao desenvolvimento da infraestrutura.
Foi configurado e acionado um Agent Hook para auxiliar na revisão do Terraform.
A evidência disponível demonstra o uso do hook, sem confirmação adicional de um workflow como feature-pipeline ou investigate.

### Entregável 6 — Organização

- [x] [Screenshot dos testes automatizados](https://github.com/iHawlKz7/implement_Moodle/blob/feature/terraform-aws/docs/img/pytest-pass.jpg)
- [x] [Histórico de commits semânticos](https://github.com/iHawlKz7/implement_Moodle/commits/feature/terraform-aws/)
- [x] [README atualizado](https://github.com/iHawlKz7/implement_Moodle/blob/feature/terraform-aws/README.md)
- [x] [Gitignore](https://github.com/iHawlKz7/implement_Moodle/blob/feature/terraform-aws/.gitignore)

Os testes foram executados novamente em 09/12/2026, com 65 testes aprovados, nenhuma falha e nenhum erro.

## Observações

A infraestrutura foi provisionada anteriormente na AWS Academy Learner Lab, com registro da implantação do Moodle em 26/11/2026.

Durante a revisão final, o Terraform Format e o Terraform Validate foram executados novamente com sucesso, assim como os 65 testes automatizados.

A indisponibilidade atual do Learner Lab impediu uma nova execução autenticada do Terraform Plan e a comprovação integral do workflow no GitHub Actions.

Os resultados anteriores foram registrados na documentação. As evidências não recuperadas não foram recriadas artificialmente.

## Ferramentas de IA utilizadas

- **Kiro:** apoio ao planejamento, especificação, desenvolvimento e revisão da infraestrutura Terraform, conforme detalhado no relatório de desenvolvimento.
- **ChatGPT:** apoio à interpretação dos requisitos, diagnóstico de erros, comandos de terminal, validações, revisão do projeto, correções no workflow de CI/CD, atualização da documentação e preparação da entrega acadêmica.
