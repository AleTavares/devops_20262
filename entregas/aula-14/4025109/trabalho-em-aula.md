# Trabalho em Aula — Aula 14: Chaos Engineering, Governance e Agente DevOps com Bedrock

**Aluno:** FERNANDA TAVARES
**RA:** 4025109
**Data:** 26/11/2026


---

## Parte 1 — Chaos Engineering + Governance

### 1.1 Setup do ambiente de chaos

**Status: não executado.** O `docker-compose.chaos.yml` do enunciado usa `build.context` em `../app-technova` e `../technova-notifications`. Esses diretórios não existem neste repositório (`c:\devops_Ale`), então o `docker-compose up --build` não tem o que construir. O Docker está instalado (v29.4.3), mas sem o código dos dois serviços não há como subir o ambiente.

### 1.2 Resultados dos 3 chaos experiments

Nenhum valor de RTO foi medido. As hipóteses e o que registrar continuam abertos:

| Experimento | Hipótese | Hora da falha | Hora da recuperação | RTO medido | Hipótese validada? |
|---|---|---|---|---|---|
| 1 — Container Kill + Recovery | RTO < 30 s via restart policy | não medido | não medido | não medido | não verificado |
| 2 — Degradação Graceful | API cria pedidos com notifications fora (`notification.sent = false`, sem erro 500) | não medido | não medido | N/A | não verificado |
| 3 — Full System Kill + Recovery | RTO < 60 s | não medido | não medido | não medido | não verificado |

**Análise esperada (a confirmar na execução, não é resultado):**
- **Exp. 1:** com `restart: unless-stopped`, o Docker reinicia o container sozinho após `docker kill`. O tempo tende a ser dominado pelo boot do Node e pelo `start_period` do healthcheck (10 s), o que cabe na meta de 30 s. Só a medição confirma.
- **Exp. 2:** a hipótese depende de a API tratar a falha da chamada HTTP a notifications com `try/catch` e responder 201 com `notification.sent = false`. Isso precisa ser verificado no código da `technova-api`, que não está disponível aqui.
- **Exp. 3:** os dois serviços são independentes no compose (sem `depends_on`), então devem subir em paralelo. A ordem de recuperação precisa ser observada no loop de monitoramento.

### 1.3 Governance

| Item | Status | Observação |
|---|---|---|
| Branch protection em `main` (screenshot) | **Pendente** | Configuração feita pela interface do GitHub (Settings → Branches). Sem screenshot, não é comprovável. |
| `.github/CODEOWNERS` | **Pendente** | Não criado nesta entrega. |
| `.github/pull_request_template.md` | **Pendente** | Não criado nesta entrega. |
| `CONTRIBUTING.md` | **Pendente** | Não criado nesta entrega. |
| Conventional commits (commitlint) | **Pendente** | Não instalado. O formato é seguido nos commits do repositório, mas isso não substitui o workflow. |

Observação: o repositório já tem a pasta `.github/`, mas não foi feita nenhuma alteração nela, pois esta entrega fica restrita a `entregas/aula-14/4025109/`.

### 1.4 Game Day Report

**Status: não gerado.** O relatório (`chaos-experiments/game-day-report.md`) depende dos RTOs medidos na seção 1.2. Sem execução, preenchê-lo seria inventar dados.

---

## Parte 2 — Bedrock DevOps Agent (DevOps Guardian)

### 2.1 Design do agente

Resumo do `DESIGN.md` do enunciado, que é a base do projeto:

- **Fluxo:** GitHub Event → GitHub Actions → Bedrock Agent → Action Groups (Lambda) → resposta. O agente consulta uma Knowledge Base (S3 + embeddings).
- **Action groups:**

| Nome | Lambda | Trigger | Saída |
|---|---|---|---|
| PR Analyzer | `analyze_pr` | PR aberto/atualizado | Comentário no PR |
| Drift Detector | `detect_drift` | Schedule / PR com label infra | Report no PR |
| Runbook Generator | `generate_runbook` | Issue com label `runbook-needed` | Commit no repositório |

- **Modelo:** Claude 3 Haiku (rápido e barato para code review), com fallback de análise por regex local se o Bedrock estiver indisponível.
- **Knowledge Base:** documentos no S3, embeddings Titan Text v2, vector store OpenSearch Serverless.
- **Permissões (Learner Lab):** uso da `LabRole` pré-existente, porque o Lab não permite criar roles IAM. O OIDC não está disponível no Lab; as credenciais vêm da sessão temporária (`us-east-1`) e expiram com ela.
- **Decisões de design:** (1) uma Lambda por action group (responsabilidade única); (2) fallback local para não bloquear pipelines se a AWS falhar; (3) diff truncado em 50 KB por causa do limite de contexto; (4) conventional commits verificados no título do PR.

**Arquivos do projeto (`bedrock-agent/`):** o código do enunciado foi usado para o teste local (2.3), mas os arquivos **não foram adicionados ao repositório** nesta entrega (instruction prompt, `api-schema.yaml`, `DESIGN.md`, workflow e documentos da knowledge base ficam pendentes).

### 2.2 Implementação das Lambdas

As três Lambdas do enunciado (`analyze_pr`, `detect_drift`, `generate_runbook`) foram extraídas do enunciado para um diretório temporário fora do repositório, apenas para executar o teste. Elas não estão versionadas nesta entrega.

Pontos técnicos observados na leitura do código:
- `detect_drift` **não executa** `terraform plan`: devolve um drift fixo (simulado) no Security Group `technova-notifications-sg`. Serve como contrato de resposta, não como detecção real.
- `analyze_pr` usa regex. Ela só avalia `USER` e `HEALTHCHECK` se a palavra `Dockerfile` aparecer no diff, e `FROM node:latest` não é sinalizado por nenhuma regra.
- `generate_runbook` usa `datetime.utcnow()`, que está obsoleto no Python 3.12 (o workflow usa 3.12); `datetime.now(timezone.utc)` seria o substituto.

### 2.3 Teste local — saída real do `python test_local.py`

Executado em Python 3.11.9 (Windows), com o código do enunciado, a partir de um diretório temporário:

```
=== Teste: Analyze PR ===
  Findings: 2
  Risco: high
  Recomendação: request_changes
    [error] Possível senha hardcoded
    [info] Título não segue conventional commits: "update stuff"
✅ Testes locais OK!
```

Interpretação:
- O diff `password = "admin123"` casou com o padrão de senha hardcoded (severidade `error`), o que eleva o risco para `high` e a recomendação para `request_changes`.
- O título `update stuff` não segue conventional commits (severidade `info`).
- Não houve finding de Docker porque o diff de teste não contém a palavra `Dockerfile`, mesmo tendo `FROM node:latest`.
- O teste só exercita `analyze_pr`; `detect_drift` e `generate_runbook` não são chamadas por ele.

### 2.4 GitHub Actions (PR review)

**Status: não executado.** O workflow `devops-agent-review.yml` precisa dos secrets `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_SESSION_TOKEN`, `BEDROCK_AGENT_ID` e `BEDROCK_AGENT_ALIAS_ID`, e de um agente criado no Learner Lab. Nada disso foi feito, então não há run de CI para mostrar.

### 2.5 Knowledge Base

**Status: não adicionada ao repositório.** Os três documentos propostos (`architecture-patterns.md`, `incident-history.md`, `deploy-policies.md`) não foram criados nesta entrega.

---

## Checklist Final de Entrega

### Parte 1 — Chaos + Governance
- [ ] Chaos experiments (3 experimentos executados): **não executado** (faltam `app-technova` e `technova-notifications` no repositório)
- [ ] Game Day report com métricas de RTO: **pendente**
- [ ] Branch protection configurada (screenshot): **pendente**
- [ ] CODEOWNERS criado: **pendente**
- [ ] PR template criado: **pendente**
- [ ] CONTRIBUTING.md criado: **pendente**
- [ ] Conventional commits workflow: **pendente**

### Parte 2 — Bedrock Agent
- [ ] Agent instruction prompt: **pendente** (apenas resumido na seção 2.1)
- [ ] Design document (DESIGN.md): **resumido na seção 2.1**, arquivo não adicionado ao repositório
- [ ] Schema OpenAPI dos action groups: **pendente**
- [ ] Lambda analyze_pr implementada: **executada localmente**, não versionada
- [ ] Lambda detect_drift implementada: **não testada** (simulada)
- [ ] Lambda generate_runbook implementada: **não testada**
- [x] Teste local passando: **sim**, saída na seção 2.3
- [ ] GitHub Actions workflow para PR review: **pendente**
- [ ] Knowledge base documentos criados: **pendente**
- [ ] PR criado para `entregas/aula-14/4025109/`: **pendente**

---

## Dificuldades e próximos passos

- Falta o código-fonte dos serviços `app-technova` e `technova-notifications` no repositório, o que bloqueia os experimentos de chaos e, por consequência, o Game Day report.
- Branch protection e screenshots dependem da interface do GitHub; o agente Bedrock e os secrets dependem de uma sessão ativa do Learner Lab.
- Próximos passos: copiar os serviços para o workspace, rodar os 3 experimentos registrando horários e RTO, criar `CODEOWNERS`, PR template e `CONTRIBUTING.md`, versionar a pasta `bedrock-agent/` e abrir o PR.
