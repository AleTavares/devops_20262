Resultados dos 3 chaos experiments
Experimento	Resultado	RTO / Observação
H1 — Container Kill	❌ Não validado	O container não reiniciou automaticamente; ficou Exited (137) após 40 segundos
H2 — Degradação graceful	✅ API respondeu	HTTP 201 em /api/orders com notification.sent ausente
H3 — Full System Kill	✅ Validado	RTO total: 1,253 segundos
Ordem da recuperação em H3:

technova-api: 1128 ms
technova-notifications: 1253 ms
Primeiro a recuperar: technova-api

Resposta observada em H2: {"id":4,"product":"Teste Resilience","quantity":1,"status":"pending"}


Link/trecho do Game Day report
| H1: Container Recovery | ❌ | Não recuperou em 40 s | < 30 s |
| H2: Degradação Graceful | ✅ | N/A | API não falha |
| H3: Full System Recovery | ✅ | 1,253 s | < 60 s |


Evidência de governance
Arquivos configurados:

CODEOWNERS
PR template
Workflow do agente

Exemplo de CODEOWNERS: /terraform/              @lipeco
/.github/workflows/      @lipeco
/docker-compose*.yml     @lipeco
/bedrock-agent/          @lipeco
*.md                     @lipeco


A configuração manual de branch protection precisa ser aplicada na interface do GitHub e evidenciada por screenshot. Não foi possível comprová-la apenas no repositório local.

Design do agente
DESIGN.md

Principais componentes:

PR Analyzer — Lambda analyze_pr
Drift Detector — Lambda detect_drift
Runbook Generator — Lambda generate_runbook
Knowledge Base — S3 + Amazon Titan Embeddings + OpenSearch Serverless
Modelo: Claude 3 Haiku
Permissões Learner Lab: LabRole

Saída de python test_local.py
=== Teste: Analyze PR ===
  Findings: 2
  Risco: high
  Recomendação: request_changes
    [error] Possível senha hardcoded
    [info] Título não segue conventional commits: "update stuff"

=== Teste: Detect Drift ===
  Drift detectado: True
  Recursos: 1

=== Teste: Generate Runbook ===
  Runbook: Runbook: notificações indisponíveis
  Passos: 4

✅ Testes locais OK!
