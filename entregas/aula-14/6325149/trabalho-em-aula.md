# Trabalho em Aula — Aula 14: Disaster Simulation, Governance e Agente Bedrock

**Aluno:** Gabriel Reis Cunha
**RA:** 6325149
**Data:** 10/12/2026

## Parte 1 — Chaos + Governance

Como o ambiente de dois serviços (`technova-api` + `technova-notifications`) não foi montado (ver Aula 13), **nenhum experimento foi executado e nenhum RTO foi medido**. Registro abaixo o plano, que é o que eu conseguiria defender hoje:

| Experimento | Hipótese | Meta | Como medir | Situação |
|-------------|----------|------|-----------|----------|
| 1 — Container Kill | O container volta sozinho pela restart policy | RTO < 30 s | Matar o container e cronometrar até o `/health` voltar a 200 | Não executado |
| 2 — Degradação graceful | Com notifications fora, a API continua criando pedidos | API não falha | Parar notifications, criar pedido, conferir status 201 e `notificationSent: false` | Não executado |
| 3 — Full System Kill | O sistema completo se recupera | RTO < 60 s | Derrubar tudo, subir e cronometrar até os dois `/health` responderem | Não executado |

**Conceitos (da aula):** o RTO *medido* (resultado do experimento) é comparado com o RTO *meta* (o objetivo); o experimento segue o método científico (hipótese, experimento controlado, medição, conclusão) e começa com *blast radius* pequeno.

**Governance:** não configurei branch protection, `CODEOWNERS`, template de PR nem `CONTRIBUTING.md` para o portfólio nesta entrega. Na prática do Moodle apliquei a parte de convenções: commits semânticos e um workflow de PR (`terraform-plan.yml`) que roda em todo Pull Request.

## Parte 2 — Agente Bedrock (design)

Design que adotaria, seguindo o roteiro da aula (**não implementado**):

- **Agente:** "DevOps Guardian", com três action groups: analisar PR (segurança, padrões Docker/Terraform e conventional commits), detectar drift e gerar runbook. Cada um é uma Lambda separada (responsabilidade única), descrita por um schema OpenAPI.
- **Knowledge base:** runbooks, padrões de arquitetura e histórico de incidentes (RAG).
- **Permissões no Learner Lab:** `LabRole`, sem criar IAM.
- **Fallback:** análise por regras locais se o Bedrock estiver indisponível, para não bloquear o pipeline. Isso é relevante porque, em testes anteriores no Learner Lab, a listagem e a invocação de modelos do Bedrock retornaram *AccessDenied* nas regiões testadas.

## O que consegui concluir

- [ ] 3 experimentos de chaos com RTO medido
- [ ] Game Day report
- [ ] Branch protection, CODEOWNERS, PR template e CONTRIBUTING
- [x] Design do agente (descrito acima; sem Lambdas nem teste local)
- [ ] Lambdas, `test_local.py` e workflow de PR review
- [ ] Knowledge base

## Observações

Parte 2 ficou apenas no nível de design. Evidência da prática relacionada (Moodle): o `apply` e o `destroy` reais na AWS, com a infraestrutura removida em seguida: [evidencia-apply.txt](https://github.com/gabrielreis354/implement_Moodle/blob/b8a313600f89475697eabb4ad08a8b07bb4eadbe/screenshots/evidencia-apply.txt). **Próximo passo:** montar os dois serviços localmente, executar os três experimentos medindo o RTO e escrever o Game Day report com os números reais.
