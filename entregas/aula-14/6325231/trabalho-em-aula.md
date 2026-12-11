# Trabalho em Aula — Aula 14: Chaos Engineering, Governance e DevOps Agent

**Aluno:** Andreyh Rodrigues de Souza
**RA:** 6325231
**Data:** Aula 14 (executado e entregue em 10/12/2026)

Tudo está no portfólio, em [aula-14/](https://github.com/Andreyh117/unifaat-devops-portfolio/tree/main/aula-14) ([README](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/aula-14/README.md)), e no [PR #12](https://github.com/Andreyh117/unifaat-devops-portfolio/pull/12).

## Parte 1 — Chaos Experiments (executados em 10/12/2026, RTO medido em ms)

Ambiente: technova-api + technova-notifications (da aula 13) em `docker compose`, com `restart: unless-stopped` e health checks de 5 s. Script: [`run-chaos.sh`](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/aula-14/chaos-experiments/run-chaos.sh).

### Experimento 1 — Container Kill + Recovery

| Métrica | `docker kill` (1a) | Crash do processo node — `kill -9` (1b) |
|---------|-------|-------|
| Hora da falha | 22:33:04.602 | 22:33:08.899 |
| Hora da recuperação | só após `docker compose start` (822 ms depois do comando) | 22:33:09.777 |
| RTO medido | não se recupera sozinho | **0,88 segundo** (RestartCount 0 → 1) |
| Hipótese validada (< 30 s)? | **Não** | **Sim** |

Achado: o Docker trata `docker kill` como parada **manual**, e a policy `unless-stopped` não reinicia o container. Ela só reinicia quando o processo cai sozinho (crash, OOM). Na primeira tentativa, o `kill -9` no PID 1 foi ignorado pelo kernel e a medição saiu inválida (registrei isso). Corrigi com `init: true`.

### Experimento 2 — Degradação Graceful (notifications parado)

| Métrica | Valor |
|---------|-------|
| API respondeu durante a falha? | Sim |
| Status code retornado | **201** (em 2,02 s, igual ao timeout da chamada) |
| Campo `notificationSent` | **false** (depois de restaurar o serviço: `true`) |
| Pedido foi criado? | Sim (aparece em `GET /orders`) |

### Experimento 3 — Full System Kill + Recovery

| Métrica | Valor |
|---------|-------|
| Hora do kill | 22:33:12.842 |
| Hora recovery completo | 22:33:14.205 |
| RTO total | **1,36 segundo** (meta: < 60 s) |
| Qual serviço voltou primeiro? | technova-notifications (1,12 s); a API voltou em 1,36 s |

Evidência: [screenshot](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/aula-14/screenshots/01-chaos-experiments.png) · [saída bruta](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/aula-14/chaos-experiments/evidencias/chaos-run.txt)

## Game Day Report

Relatório completo: [game-day-report.md](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/aula-14/chaos-experiments/game-day-report.md). Trecho:

| Hipótese | Resultado | RTO Medido | Meta |
|----------|-----------|------------|------|
| H1: Container Recovery (crash do processo) | ✅ | 0,88 s | < 30 s |
| H1': Recovery após `docker kill` | ❌ | só com ação manual | < 30 s |
| H2: Degradação Graceful | ✅ (resposta em 2 s) | N/A | API não falha |
| H3: Full System Recovery | ✅ | 1,36 s | < 60 s |

Principais melhorias identificadas:
1. Circuit breaker com estado, para não pagar 2 s de timeout em cada pedido.
2. Fila (outbox) para reenviar as notificações perdidas.
3. Não confiar só na restart policy: orquestrador com estado desejado e alarmes.
4. Persistência em banco: o RTO foi de 1,4 s, mas o RPO foi total, porque os dados estavam em memória.

## Governance

- **Branch protection da `main`:**
  - 1 aprovação, revisão do CODEOWNER e descarte de aprovações antigas;
  - checks obrigatórios `AI Review (quality gate)` e `Conventional Commits`, com a branch atualizada;
  - conversas resolvidas, sem force-push e sem exclusão.

  Com os 3 checks verdes, o PR #12 ficou `BLOCKED / REVIEW_REQUIRED` até haver uma aprovação. [Screenshot](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/aula-14/screenshots/03-branch-protection.png).
- **CODEOWNERS:** [.github/CODEOWNERS](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/.github/CODEOWNERS)
- **PR template:** [.github/pull_request_template.md](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/.github/pull_request_template.md), usado no PR #12.
- **CONTRIBUTING.md:** [CONTRIBUTING.md](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/CONTRIBUTING.md)
- **Conventional commits:** [commitlint.config.js](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/commitlint.config.js) + workflow [commitlint.yml](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/.github/workflows/commitlint.yml), que valida o título e os commits do PR (passou no PR #12).

## Parte 2 — DevOps Guardian (Bedrock Agent)

- **Instruction prompt:** [agent-instruction.md](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/aula-14/bedrock-agent/agent-instruction.md)
- **Design document:** [DESIGN.md](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/aula-14/bedrock-agent/DESIGN.md)
- **Schema OpenAPI dos action groups:** [api-schema.yaml](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/aula-14/bedrock-agent/schemas/api-schema.yaml)
- **Lambdas:** [analyze_pr, detect_drift, generate_runbook](https://github.com/Andreyh117/unifaat-devops-portfolio/tree/main/aula-14/bedrock-agent/lambdas).
  - `analyze_pr` interpreta o diff e cita arquivo e linha;
  - `detect_drift` lê o JSON de um `terraform plan -refresh-only` real (sem plan, devolve o exemplo marcado como `simulated`).
- **Terraform do agente** (Lambdas + agente + 3 action groups + alias com `LabRole`): `terraform validate` OK. [terraform/](https://github.com/Andreyh117/unifaat-devops-portfolio/tree/main/aula-14/bedrock-agent/terraform)
- **Knowledge base:** [knowledge-base/](https://github.com/Andreyh117/unifaat-devops-portfolio/tree/main/aula-14/bedrock-agent/knowledge-base). Inclui os achados reais do Game Day no histórico de incidentes.
- **Workflow de review em PR:** [devops-agent-review.yml](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/.github/workflows/devops-agent-review.yml). Comentou de verdade no PR #12 ([screenshot](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/aula-14/screenshots/04-pr-devops-guardian.png)).

### Saída do `python test_local.py`

```
=== Teste 1: Analyze PR (diff com problemas) ===
  Findings: 7 | Risco: high | Recomendação: request_changes
    [error] app/config.js:2 — Possível senha hardcoded
    [error] app/config.js:3 — Access key da AWS no código
    [warning] Dockerfile:1 — Imagem base sem versão fixa (latest)
    [warning] Dockerfile:1 — Dockerfile sem USER — rodará como root
    [warning] Dockerfile:1 — Dockerfile sem HEALTHCHECK
    [warning] main.tf:11 — CIDR aberto — acesso irrestrito
    [info] - — Título não segue conventional commits: "update stuff"
=== Teste 2: Analyze PR (diff limpo) ===
  Findings: 0 | Risco: low | Recomendação: approve
=== Teste 2b: Analyze PR (CIDR citado em documentação não é finding) ===
=== Teste 3: Detect Drift (plan JSON real com SG alterado no console) ===
    aws_security_group.notifications · ingress.cidr_blocks: esperado ["10.0.0.0/16"] → atual ["0.0.0.0/0"]
=== Teste 4: Generate Runbook ===
  Runbook: OOM kill no technova-notifications após deploy | severidade high | 5-15 minutos | 6 passos
✅ Testes locais OK!   (19 verificações, todas ✓)
```

Saída completa: [test_local-output.txt](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/aula-14/bedrock-agent/evidencias/test_local-output.txt) · [screenshot](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/aula-14/screenshots/02-test-local.png)

## Observações (com transparência)

- **Bedrock indisponível no meu Learner Lab:** `bedrock:ListFoundationModels` retorna `AccessDeniedException` para a role `voclabs`. Por isso o agente **não foi implantado** (só `terraform validate`), e o workflow de review rodou no **fallback local**, que é a mesma Lambda `analyze_pr`, previsto no DESIGN.
- **Na primeira execução real, o agente deu 10 falsos positivos** (`0.0.0.0/0` citado em documentação). Corrigi a regra e adicionei um teste para isso.
- Usei IA (Claude Code) como apoio para escrever o código e os documentos; os experimentos, os testes e os workflows foram executados de verdade, como mostram os links.
