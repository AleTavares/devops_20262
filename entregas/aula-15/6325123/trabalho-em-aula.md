# Trabalho em Aula — Aula 15: Apresentação Final

**Aluno:** Lucas José Campos da Rocha
**RA:** 6325123
**Data:** 10/12/2026

## Minha Apresentação — preparação e estado real

- **Portfólio público:** [crocodiles128/implement_Moodle](https://github.com/crocodiles128/implement_Moodle), desafio Moodle; não é um repositório `unifaat-devops-portfolio`.
- **PR final existente:** [Prova P2 #426](https://github.com/AleTavares/devops_20262/pull/426).
- **Arquitetura:** [docs/architecture-design.md](https://github.com/crocodiles128/implement_Moodle/blob/feat/complete-moodle-aws-challenge/docs/architecture-design.md) descreve VPC, EC2, RDS PostgreSQL privado, subnets e security groups.
- **Pipeline:** `terraform fmt`, `terraform init -backend=false`, `terraform validate` e 47 testes passaram localmente; o workflow de validação e o lint foram corrigidos no [commit 80fe362](https://github.com/crocodiles128/implement_Moodle/commit/80fe3624324a8ef1eab0b849898ad9f1f2d390f3).
- **Amazon ECR/deploy:** não demonstrados; este challenge não contém pipeline de publicação de aplicação no ECR e não havia credenciais do Learner Lab.
- **Aplicação local:** o Compose validou e o banco ficou saudável, mas o bootstrap Moodle ainda processava plugins após cinco minutos e não retornou HTTP 200 nesta validação.
- **Integração de IA:** GitHub Copilot CLI foi usado como apoio neste trabalho; não há review automatizado, Kiro ou agente Bedrock demonstrado no projeto.
- **Maior lição:** diferenciar validação local de evidência de execução real em nuvem e registrar claramente o que ainda depende de credenciais/ambiente.

A apresentação ao vivo, o ensaio com cronômetro e a demonstração de ECR/Bedrock não foram realizados nesta interação. Este documento é um registro de preparação e do estado verificado, não afirma que houve apresentação presencial.

## Avaliação por Pares

| Apresentador | Pipeline | Portfólio | Demo Clara | Nota (1-5) | Feedback |
|--------------|----------|-----------|------------|------------|----------|
| Não avaliado | N/A | N/A | N/A | N/A | Apresentação de colega não foi acompanhada nesta interação. |
| Não avaliado | N/A | N/A | N/A | N/A | Apresentação de colega não foi acompanhada nesta interação. |
| Não avaliado | N/A | N/A | N/A | N/A | Apresentação de colega não foi acompanhada nesta interação. |

## Autoavaliação do TA

1. Ordem do pipeline: push → CI → build/push no Amazon ECR → deploy: **b**.
2. Registry e ambiente do curso: Amazon ECR no Learner Lab `us-east-1`: **b**.
3. Se a sessão AWS expirar, recorrer ao plano B: **c**.
4. Integração IA demonstrável: review de PR, IaC ou agente Bedrock: **c**.
5. Narrativa honesta do estado, evolução e desafios: **b**.

## Pendências antes de uma apresentação completa

1. Finalizar a inicialização do Moodle e guardar evidência HTTP 200 atual.
2. Executar `terraform plan` com credenciais temporárias e obter evidência de Actions.
3. Preparar e demonstrar o pipeline ECR/deploy e uma integração real de IA, ou declarar essas partes como não disponíveis.
4. Realizar a apresentação e preencher a avaliação de três colegas após assisti-los.
