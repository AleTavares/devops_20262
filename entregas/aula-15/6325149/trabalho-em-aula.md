# Trabalho em Aula — Aula 15: Apresentação Final

**Aluno:** Gabriel Reis Cunha
**RA:** 6325149
**Data:** 10/12/2026

## Minha Apresentação

- **Link do portfólio (público):** https://github.com/gabrielreis354/implement_Moodle (commit final: [b8a3136](https://github.com/gabrielreis354/implement_Moodle/commit/b8a313600f89475697eabb4ad08a8b07bb4eadbe)). Código dos serviços das aulas 13 e 14: [portfolio/technova](https://github.com/gabrielreis354/devops_20262/tree/b07446dd9aaf07a20c53eb00b9b57b4f607676d5).
- **Resumo da arquitetura:** o usuário acessa a EC2 (`t3.micro`, Amazon Linux 2023, subnet pública) pela porta 80, onde o Moodle roda em Docker. A EC2 conversa com um RDS PostgreSQL 15 em subnets privadas pela porta 5432, liberada só para o `sg-app`. A VPC `10.0.0.0/16` tem 2 subnets públicas, 2 privadas e Internet Gateway. Tudo é provisionado com Terraform (módulos `networking`, `compute` e `database`) no Learner Lab. Documento: [architecture-design.md](https://github.com/gabrielreis354/implement_Moodle/blob/b8a313600f89475697eabb4ad08a8b07bb4eadbe/docs/architecture-design.md).
- **Pipeline demonstrado:** Push/PR → GitHub Actions (`terraform-plan`, `terraform-validate`, `Docker Lint`) → `terraform plan` comentado no PR; depois `terraform apply`, health check HTTP 200 na EC2 e `terraform destroy`. **Publicação no Amazon ECR:** feita no microsserviço `technova-notifications` (Aula 13): imagem com as tags `sha-…` e `latest`, puxada pela EC2 com o `LabInstanceProfile`, com health check 200 — manualmente, e não pelo workflow no Actions (escrito, mas não executado). O Moodle, por sua vez, é construído na própria EC2.
- **Integração de IA demonstrada:** **Kiro** (Spec do módulo `compute` e Workflow `feature-pipeline`) para gerar o código dos módulos, e **Claude Code** para validar com comandos reais, corrigir defeitos e documentar. Na Aula 14, um agente de PR review com Lambdas, testado localmente (sem implantação no Bedrock).
- **Maior lição da jornada Aula 01 → 15:** validar de verdade, com medição. `terraform validate` e `plan` passaram, mas o `apply` real revelou um erro que eles não detectam (descrição do DB Subnet Group aceita só ASCII). E no chaos da Aula 14, a hipótese "a restart policy recupera sozinha" foi **refutada** pela medição. Hipótese que não foi testada é só opinião.

## Avaliação por Pares

Não tenho registro das avaliações feitas em sala, então a tabela abaixo não foi preenchida, para não inventar notas e feedbacks.

| Apresentador | Pipeline | Portfólio | Demo Clara | Nota (1-5) | Feedback |
|--------------|----------|-----------|------------|------------|----------|
| — | — | — | — | — | Sem registro |
