# Trabalho em Aula — Aula 14: Disaster Simulation, Governance e Bedrock

**Aluno:** Lucas José Campos da Rocha
**RA:** 6325123
**Data:** 10/12/2026

## Parte 1 — Disaster Simulation + Code Review

### Game Day

Os experimentos foram planejados, mas não executados: o ambiente TechNova com `technova-notifications` e `docker-compose.chaos.yml` não está implementado neste projeto. Por isso, não há horários, RTOs ou resultados observados a reportar.

| Hipótese | Resultado | RTO medido | Próximo passo |
|----------|-----------|------------|---------------|
| Container de notificações reinicia em menos de 30 s | Não executado | N/A | Preparar stack e medir do kill ao health check HTTP 200 |
| API cria pedido com notificações indisponíveis | Não executado | N/A | Executar POST com a dependência parada; validar status, `notification.sent` e idempotência |
| Sistema completo recupera em menos de 60 s | Não executado | N/A | Parar os dois serviços e medir até ambos responderem HTTP 200 |

### Governance

Não alterei configurações de proteção de branch no GitHub, CODEOWNERS ou PR template nesta entrega. A política recomendada é exigir uma aprovação, checks verdes, resolução de conversas e commits Conventional Commits; aplicar isso ao repositório de destino requer uma decisão explícita do mantenedor e configuração no GitHub.

## Parte 2 — Proposta do DevOps Guardian

| Action group | Entrada | Resultado esperado |
|--------------|---------|--------------------|
| `analyze_pr` | Título e diff da PR | Findings acionáveis de secrets, permissões, Dockerfile e padrão de commit |
| `detect_drift` | Diretório Terraform/saída de plan | Recursos divergentes e evidências, sem aplicar mudanças |
| `generate_runbook` | Incidente, sintomas e métricas | Runbook com diagnóstico, mitigação, verificação e escalação |

O fluxo proposto é GitHub Actions → Bedrock Agent → Lambdas sob `LabRole`; uma knowledge base armazenaria runbooks e padrões. O agente deve sugerir mudanças, sem executar rollback ou aplicar Terraform autonomamente. A implementação, schema OpenAPI, Lambdas, integração e teste local não foram criados; a sessão AWS necessária não está disponível.

## Autoavaliação do TA

1. RTO é o limite de indisponibilidade aceitável; MTTR é o tempo médio efetivamente medido: **b**.
2. Continuar atendendo pedidos sem notificação é degradação graceful: **b**.
3. No Learner Lab usa-se a role preexistente `LabRole`: **c**.
4. `fix(api): corrigir timeout na criação de pedidos` segue Conventional Commits: **c**.
5. Action group é uma ação concreta implementada por Lambda e descrita por OpenAPI: **b**.

## Conclusão

As validações locais do fork Moodle não substituem o Game Day da TechNova nem comprovam o agente. Essas práticas permanecem pendentes até o ambiente de aplicação e a sessão AWS estarem disponíveis.
