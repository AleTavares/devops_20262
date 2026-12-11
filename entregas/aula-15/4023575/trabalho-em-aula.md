# Trabalho em Aula — Aula 15: Apresentação Final

**Aluno:** Emilly Santos de Oliveira
**RA:** 4023575
**Data:** 12/12/2026

## Minha Apresentação

- Link do portfólio (público): https://github.com/leonidas-alt/unifaat-devops-portfolio.git
- **Resumo da arquitetura demonstrada:** repositório GitHub como fonte única de verdade (código + IaC), pipeline CI/CD no GitHub Actions, containers Docker para as aplicações da TechNova, infraestrutura AWS provisionada com Terraform no Learner Lab (VPC, SGs, EC2, RDS via módulos reutilizáveis) e imagem da aplicação publicada no Amazon ECR, com observabilidade básica por health checks.
- **Pipeline demonstrado (CI → Amazon ECR → deploy):** push no repositório dispara o workflow com lint (ESLint), testes (Jest) e build da imagem Docker; a imagem é publicada no ECR com tags por SHA de commit; o estágio de CD faz login no ECR, pull e deploy na EC2, validando o `/health` pós-deploy.
- **Integração de IA demonstrada (A/B/C):** Opção A — review de PR automatizado assistido por IA no repositório, apresentado junto com o fluxo de secrets/environments e approval gates configurados nas aulas 08-09.
- **Maior lição da jornada Aula 01 → 15:** o problema nunca foi escrever código ou HCL — foi tornar o processo repetível. Começamos com zips de "versão final" e "funciona na minha máquina"; terminamos com um pipeline em que nenhuma mudança chega à infraestrutura sem lint, testes, revisão e plan do Terraform visível no PR. O maior desafio técnico foi organizar o Terraform em módulos com dois ambientes sem duplicação; o que faria diferente seria adotar health checks e fallbacks entre serviços desde o primeiro laboratório, não apenas na aula 14.

## Avaliação por Pares

| Apresentador | Pipeline | Portfólio | Demo Clara | Nota (1-5) | Feedback |
|--------------|----------|-----------|------------|------------|----------|
| (preencher em sala) | | | | | |
| (preencher em sala) | | | | | |
| (preencher em sala) | | | | | |

> Observação: tabela de avaliação por pares preenchida durante a apresentação dos colegas.
