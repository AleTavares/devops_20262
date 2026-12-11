# Trabalho em Aula — Aula 14: Chaos Engineering, Governance e DevOps Agent

**Aluno:** Sirlande Martins  
**RA:** 6325269  
**Data:** 11/12/2026

Fiz o trabalho em 11/12/2026, depois do prazo, só localmente e sem usar o Learner Lab. O código está no portfólio, em [`aula-14/`](https://github.com/Sir-Jr/unifaat-devops-portfolio/tree/f9f1a9df020445d80407b599d7cbe816da577d7b/aula-14) (commit `f9f1a9d`), e usa os serviços da [`aula-13/`](https://github.com/Sir-Jr/unifaat-devops-portfolio/tree/f9f1a9df020445d80407b599d7cbe816da577d7b/aula-13).

## Resultados dos 3 chaos experiments

Os experimentos rodaram em Docker local, com o [`docker-compose.chaos.yml`](https://github.com/Sir-Jr/unifaat-devops-portfolio/blob/f9f1a9df020445d80407b599d7cbe816da577d7b/aula-14/chaos-experiments/docker-compose.chaos.yml) (restart policy `unless-stopped` e health check a cada 5 s). O [`run-experiments.sh`](https://github.com/Sir-Jr/unifaat-devops-portfolio/blob/f9f1a9df020445d80407b599d7cbe816da577d7b/aula-14/chaos-experiments/run-experiments.sh) mediu os tempos, e a saída completa está em [`evidencias/chaos-experiments.txt`](https://github.com/Sir-Jr/unifaat-devops-portfolio/blob/f9f1a9df020445d80407b599d7cbe816da577d7b/aula-14/evidencias/chaos-experiments.txt).

**Experimento 1 — Container Kill + Recovery**

| Métrica | Valor |
|---------|-------|
| Hora da falha | 00:07:02 (`docker kill`, como no enunciado) |
| Hora da recuperação | não houve em 60 s (`exited`, `exitCode=137`, `restartCount=0`) |
| RTO medido | — |
| Hipótese validada? | Não |

O Docker trata o `docker kill` como parada manual, e a restart policy não vale para containers parados manualmente. Então repeti o experimento com um crash de verdade: um SIGKILL no processo, mandado de um container com `--pid=host`, sem passar pela API do Docker. Também tentei `docker exec ... kill -9 1`, mas o kernel ignora o sinal enviado ao PID 1 de dentro do próprio namespace.

| Métrica (1b — crash do processo) | Valor |
|---------|-------|
| Hora da falha | 00:08:04 |
| Hora da recuperação | 00:08:06 |
| RTO medido | 1,7 segundos (`restartCount` 0 → 1) |
| Hipótese validada? | Sim |

**Experimento 2 — Degradação Graceful (Notifications Down)**

| Métrica | Valor |
|---------|-------|
| API respondeu durante falha? | Sim |
| Status code retornado | 201 |
| Campo notification.sent | false (o campo se chama `notificationSent`, como no código da Aula 13) |
| Pedido foi criado? | Sim (`{"id":4,"product":"Teste Resilience",...,"notificationSent":false}`) |

**Experimento 3 — Full System Kill + Recovery**

| Métrica | Valor |
|---------|-------|
| Hora do kill | 00:08:12 |
| Hora recovery completo | 00:08:14 |
| RTO total | 2,0 segundos (inclui o `docker compose up -d`, logo após o kill) |
| Qual serviço voltou primeiro? | Os dois voltaram na mesma checagem (intervalo de 1 s) |

## Game Day report

O relatório completo está em [`chaos-experiments/game-day-report.md`](https://github.com/Sir-Jr/unifaat-devops-portfolio/blob/f9f1a9df020445d80407b599d7cbe816da577d7b/aula-14/chaos-experiments/game-day-report.md). Este é o resumo:

| Hipótese | Resultado | RTO Medido | Meta |
|----------|-----------|------------|------|
| H1: Container Recovery (`docker kill`) | ❌ | sem recuperação em 60 s | < 30s |
| H1b: Container Recovery (crash do processo) | ✅ | 1,7 s | < 30s |
| H2: Degradação Graceful | ✅ | N/A | API não falha |
| H3: Full System Recovery | ✅ | 2,0 s | < 60s |

Melhorias identificadas no relatório: não depender só da restart policy (ela não cobre parada manual nem falha do host), trocar o try/catch por um circuit breaker de verdade, guardar as notificações que falharam numa fila para reenvio e mostrar no `/health` da API o estado das dependências.

## Governance

- **CODEOWNERS:** [`.github/CODEOWNERS`](https://github.com/Sir-Jr/unifaat-devops-portfolio/blob/f9f1a9df020445d80407b599d7cbe816da577d7b/.github/CODEOWNERS), com os caminhos adaptados à estrutura do portfólio (`aula-13/`, `aula-14/bedrock-agent/`, workflows e Terraform).
- **PR template:** [`.github/pull_request_template.md`](https://github.com/Sir-Jr/unifaat-devops-portfolio/blob/f9f1a9df020445d80407b599d7cbe816da577d7b/.github/pull_request_template.md)
- **CONTRIBUTING.md:** [`CONTRIBUTING.md`](https://github.com/Sir-Jr/unifaat-devops-portfolio/blob/f9f1a9df020445d80407b599d7cbe816da577d7b/CONTRIBUTING.md)
- **Conventional commits:** [`commitlint.config.js`](https://github.com/Sir-Jr/unifaat-devops-portfolio/blob/f9f1a9df020445d80407b599d7cbe816da577d7b/commitlint.config.js) e o workflow [`conventional-commits.yml`](https://github.com/Sir-Jr/unifaat-devops-portfolio/blob/f9f1a9df020445d80407b599d7cbe816da577d7b/.github/workflows/conventional-commits.yml), que valida o título de todo PR para a `main`. Os commits desta entrega seguem o padrão (`feat(aula-13): ...`, `feat(aula-14): ...`).
- **Branch protection:** parcial. A `main` já tem proteção desde a Aula 09 (check `ai-review` obrigatório, sem force push e sem exclusão), mas não configurei a revisão obrigatória, o *dismiss stale approvals* nem a resolução de conversas. A evidência, no lugar do screenshot, é a saída da API do GitHub: [`evidencias/branch-protection.txt`](https://github.com/Sir-Jr/unifaat-devops-portfolio/blob/f9f1a9df020445d80407b599d7cbe816da577d7b/aula-14/evidencias/branch-protection.txt).

## Design do agente e teste local

O design está em [`bedrock-agent/DESIGN.md`](https://github.com/Sir-Jr/unifaat-devops-portfolio/blob/f9f1a9df020445d80407b599d7cbe816da577d7b/aula-14/bedrock-agent/DESIGN.md), com o [instruction prompt](https://github.com/Sir-Jr/unifaat-devops-portfolio/blob/f9f1a9df020445d80407b599d7cbe816da577d7b/aula-14/bedrock-agent/agent-instruction.md), o [schema OpenAPI](https://github.com/Sir-Jr/unifaat-devops-portfolio/blob/f9f1a9df020445d80407b599d7cbe816da577d7b/aula-14/bedrock-agent/schemas/api-schema.yaml) dos 3 action groups, as 3 Lambdas e a [knowledge base](https://github.com/Sir-Jr/unifaat-devops-portfolio/tree/f9f1a9df020445d80407b599d7cbe816da577d7b/aula-14/bedrock-agent/knowledge-base). Ampliei o `test_local.py` do enunciado para testar as 3 Lambdas, não só a `analyze_pr`. Saída completa em [`evidencias/test_local.txt`](https://github.com/Sir-Jr/unifaat-devops-portfolio/blob/f9f1a9df020445d80407b599d7cbe816da577d7b/aula-14/evidencias/test_local.txt). Trecho:

```
=== Teste: Analyze PR ===
  Findings: 2
  Risco: high
  Recomendação: request_changes
    [error] Possível senha hardcoded
    [info] Título não segue conventional commits: "update stuff"
=== Teste: Analyze PR (Dockerfile) ===
    [warning] Dockerfile sem USER — rodará como root
    [warning] Dockerfile sem HEALTHCHECK
=== Teste: Detect Drift ===
    aws_security_group.technova-notifications-sg ingress.cidr_blocks: ["10.0.0.0/16"] -> ["0.0.0.0/0"]
=== Teste: Generate Runbook ===
  Runbook: OOM Kill no technova-notifications (high, 4 passos)
✅ Testes locais OK!
```

## Checklist Final de Entrega

#### Parte 1 — Chaos + Governance
- [x] Chaos experiments (3 experimentos executados)
- [x] Game Day report com métricas de RTO
- [ ] Branch protection configurada (screenshot): só a proteção que já existia, sem revisão obrigatória
- [x] CODEOWNERS criado
- [x] PR template criado
- [x] CONTRIBUTING.md criado
- [x] Conventional commits workflow

#### Parte 2 — Bedrock Agent
- [x] Agent instruction prompt
- [x] Design document (DESIGN.md)
- [x] Schema OpenAPI dos action groups
- [x] Lambda analyze_pr implementada
- [x] Lambda detect_drift implementada (drift simulado, como no enunciado)
- [x] Lambda generate_runbook implementada
- [x] Teste local passando
- [ ] GitHub Actions workflow para PR review: escrito ([`workflows/devops-agent-review.yml`](https://github.com/Sir-Jr/unifaat-devops-portfolio/blob/f9f1a9df020445d80407b599d7cbe816da577d7b/aula-14/workflows/devops-agent-review.yml)), mas inativo, porque depende de um agente Bedrock que não foi criado
- [x] Knowledge base documentos criados (não enviados ao S3)
- [x] PR criado para `entregas/aula-14/6325269/`

Não criei o agente no Bedrock (agente, action groups e knowledge base na AWS), porque não usei o Learner Lab. As Lambdas foram testadas só localmente.
