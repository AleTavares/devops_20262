# Trabalho em Aula — Aula 08: GitHub Actions e CI Pipelines

**Aluno:** Denise Maider Batista de Macedo
**RA:** 6325028
**Data da aula:** A confirmar

## Parte 1 — Design de Pipeline CI

| Estágio | O que verifica | Obrigatório? | Tempo estimado |
|---|---|---|---|
| Instalação (npm ci) | Lockfile e dependências reproduzíveis | Sim | 30–60 s |
| Lint | Sintaxe e padrões JavaScript | Sim | 10–30 s |
| Testes | Comportamento da API e regressões | Sim | 30–90 s |
| Segurança | Secrets e vulnerabilidades críticas | Sim | 30–60 s |
| Build Docker | Imagem multi-stage construível | Sim | 1–3 min |
| Smoke test | Container inicia e responde /health | Sim | 20–60 s |
| Relatório de cobertura | Tendência da cobertura | Não, salvo limite acordado | 10–20 s |

Push/PR → npm ci → lint → testes → segurança → build → smoke test → resultado. Falha obrigatória interrompe o fluxo e bloqueia merge; relatório informativo gera aviso. Tempos são estimativas, não medições.

### Respostas
- Executar em PRs para main e pushes em main. Proteger main com checks obrigatórios e revisão.
- Bloquear merge quando qualquer check obrigatório falhar ou faltar aprovação.
- Notificar pelo status do PR, logs do Actions e canal de alertas da equipe.

## Parte 2 — Análise de Segurança de Credenciais

### Cenário 1 — O `.env` esquecido
- Causa: credenciais versionadas por git add .; apagar em outro commit não elimina o histórico.
- Impacto: acesso indevido a recursos AWS conforme permissões, custos e exposição de dados.
- Prevenção: .gitignore, .env.example sem valores reais, scanner pré-commit e push protection. Nenhuma medida isolada garante 100%.
- Detecção: secret scanning, auditoria do histórico e CloudTrail. Revogar/rotacionar imediatamente e investigar uso; limpar histórico conforme procedimento da equipe.

### Cenário 2 — O workflow indiscreto
- Causa: impressão de secrets em logs de debug.
- Impacto: exposição de credenciais; mascaramento não é garantia, especialmente para valores transformados ou logs externos.
- Prevenção: proibir echo de secrets, limitar permissões e revisar workflows.
- Detecção: auditoria dos logs e alterações de workflow, scanners e alertas de acesso anômalo. Revogar credenciais expostas.

### Cenário 3 — O PR do fork
- Causa: workflow não confiável tenta acessar secrets.
- Impacto: comprometimento de recursos se receber credenciais privilegiadas.
- Prevenção: PRs de forks normalmente não recebem secrets do repositório; usar token somente leitura, aprovar workflows externos e não executar código não confiável em contexto privilegiado (especialmente pull_request_target).
- Detecção: revisar diffs de workflows, logs, conexões externas e CloudTrail.
