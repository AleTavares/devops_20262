# **Trabalho em Aula — Aula 14: Chaos Engineering, Governance e DevOps Guardian**

**Aluno:** Luiza Carneiro Rolfsen  
**RA:** 6325257  
**Data:** 10/12/2026  
**Ambiente previsto:** Docker local, GitHub e AWS Academy Learner Lab (`us-east-1`)

> **Importante sobre os resultados:** os RTOs, horários, status HTTP, screenshots, links de PR e resultados de execução dependem de testes reais no ambiente. Como esses registros não foram fornecidos, os campos correspondentes permanecem identificados como pendentes. Não foram inventados resultados nem declaradas configurações como já aplicadas.

---

# **Parte 1 — Disaster Simulation \+ Code Review**

## **1.1. Setup do ambiente de Chaos**

O ambiente de testes utiliza dois serviços:

* `technova-api`, publicado localmente na porta `3000`;  
* `technova-notifications`, publicado localmente na porta `3001`.

Os serviços são conectados pela rede Docker `chaos-net`. Ambos possuem health check e política de reinicialização `unless-stopped`.

Arquivo previsto: `chaos-experiments/docker-compose.chaos.yml`.

```
version: '3.8'

services:
  technova-api:
    build:
      context: ../app-technova
    ports:
      - "3000:3000"
    environment:
      - PORT=3000
      - NOTIFICATIONS_URL=http://technova-notifications:3001
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "wget", "--no-verbose", "--spider", "http://localhost:3000/health"]
      interval: 5s
      timeout: 3s
      start_period: 10s
      retries: 3
    networks:
      - chaos-net

  technova-notifications:
    build:
      context: ../technova-notifications
    ports:
      - "3001:3001"
    environment:
      - PORT=3001
      - NODE_ENV=production
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "wget", "--no-verbose", "--spider", "http://localhost:3001/health"]
      interval: 5s
      timeout: 3s
      start_period: 10s
      retries: 3
    networks:
      - chaos-net

networks:
  chaos-net:
    driver: bridge
```

Comandos de inicialização e validação:

```
docker-compose -f docker-compose.chaos.yml up -d --build
sleep 10
curl http://localhost:3000/health | jq .
curl http://localhost:3001/health | jq .
```

**Condição inicial esperada:** os dois endpoints `/health` devem responder HTTP 200 antes de iniciar os experimentos.

## **1.2. Chaos experiments**

### **Experimento 1 — Container Kill \+ Recovery**

**Hipótese:** o container `technova-notifications` será reiniciado pela política `unless-stopped` e voltará a responder em menos de 30 segundos.

**Procedimento:**

1. Monitorar continuamente `http://localhost:3001/health`.  
2. Registrar o horário da falha.  
3. Executar `docker kill` no container de notificações.  
4. Continuar monitorando até o endpoint voltar a responder HTTP 200\.  
5. Calcular o RTO pela diferença entre o horário de recuperação e o horário da falha.

Comandos:

```
# Terminal 1
watch -n 2 'curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3001/health'

# Terminal 2
echo "Timestamp falha: $(date +%H:%M:%S)"
docker kill "$(docker-compose -f docker-compose.chaos.yml ps -q technova-notifications)"

# Após observar o retorno do health check:
echo "Timestamp recovery: $(date +%H:%M:%S)"
```

**Registro do experimento:**

| Métrica | Resultado |
| ----- | ----- |
| Hora da falha | Pendente de execução |
| Hora da recuperação | Pendente de execução |
| RTO medido | Pendente — calcular em segundos |
| Meta | Menor que 30 segundos |
| Hipótese validada? | Pendente de execução |

**Interpretação:** a política `unless-stopped` solicita a reinicialização de um container que encerrou inesperadamente. O resultado precisa ser medido; a política, por si só, não comprova que o RTO será inferior a 30 segundos.

### **Experimento 2 — Degradação Graceful (Notifications Down)**

**Hipótese:** a API continuará criando pedidos mesmo quando o serviço de notificações estiver indisponível.

**Procedimento:**

1. Parar `technova-notifications`.  
2. Enviar uma requisição para criar um pedido na API.  
3. Verificar se o pedido foi criado e se a falha de notificação foi tratada sem retornar erro 500\.  
4. Iniciar novamente o serviço de notificações.

Comandos:

```
docker-compose -f docker-compose.chaos.yml stop technova-notifications

curl -i -X POST http://localhost:3000/orders \
  -H "Content-Type: application/json" \
  -d '{"product":"Teste Resilience","quantity":1}'

docker-compose -f docker-compose.chaos.yml start technova-notifications
```

**Registro do experimento:**

| Métrica | Resultado |
| ----- | ----- |
| API respondeu durante a falha? | Pendente de execução |
| Status code retornado | Pendente de execução |
| `notification.sent` / indicador equivalente | Pendente de execução |
| Pedido foi criado? | Pendente de execução |
| Resultado esperado | Pedido criado; notificação marcada como não enviada |

**Interpretação:** o teste verifica a degradação graceful. A indisponibilidade de uma dependência secundária não deve impedir a criação do pedido. O tratamento de exceção deve preservar o resultado da operação principal e registrar a falha de notificação.

### **Experimento 3 — Full System Kill \+ Recovery**

**Hipótese:** os dois serviços voltarão a responder em menos de 60 segundos após a interrupção completa.

**Procedimento:**

1. Registrar o horário do kill.  
2. Interromper os containers com `docker-compose kill`.  
3. Subir novamente os serviços.  
4. Monitorar os dois endpoints de health check até ambos responderem HTTP 200\.  
5. Registrar o horário em que o sistema inteiro estiver recuperado.

Comandos:

```
echo "Kill: $(date +%H:%M:%S)"
docker-compose -f docker-compose.chaos.yml kill

docker-compose -f docker-compose.chaos.yml up -d

while true; do
  API=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/health 2>/dev/null)
  NOTIF=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3001/health 2>/dev/null)
  echo "$(date +%H:%M:%S) | API: $API | Notifications: $NOTIF"
  if [ "$API" = "200" ] && [ "$NOTIF" = "200" ]; then
    echo "RECOVERED: $(date +%H:%M:%S)"
    break
  fi
  sleep 2
done
```

**Registro do experimento:**

| Métrica | Resultado |
| ----- | ----- |
| Hora do kill | Pendente de execução |
| Hora da recuperação completa | Pendente de execução |
| RTO total | Pendente — calcular em segundos |
| Serviço que voltou primeiro | Pendente de execução |
| Meta | Menor que 60 segundos |

**Interpretação:** o RTO total só é atingido quando ambos os serviços estiverem saudáveis. A ordem de recuperação deve ser observada durante o teste, sem ser presumida.

## **1.3. Governance setup**

### **Branch protection para `main`**

Configuração prevista em GitHub → Settings → Branches → Add branch protection rule:

* Exigir pull request antes do merge, com pelo menos uma aprovação.  
* Descartar aprovações antigas quando novos commits forem enviados.  
* Exigir que os status checks configurados passem.  
* Exigir resolução das conversas de revisão antes do merge.

**Evidência:** screenshot da regra salva no GitHub — pendente de captura.

### **CODEOWNERS**

Arquivo `.github/CODEOWNERS`:

```
# Infraestrutura
/terraform/              @luizarolfsen
/.github/workflows/      @luizarolfsen
/docker-compose*.yml     @luizarolfsen

# Backend
/app-technova/           @luizarolfsen
/technova-notifications/ @luizarolfsen

# Agente DevOps
/bedrock-agent/          @luizarolfsen

# Documentação
*.md                     @luizarolfsen
```

O usuário `@luizarolfsen` deve ser substituído caso o repositório utilize outro proprietário ou organização. O CODEOWNERS só produz a exigência de revisão por proprietário quando a regra de proteção e a configuração de revisores estiverem corretamente habilitadas.

### **Pull Request template**

Arquivo `.github/pull_request_template.md`:

````
## Descrição

<!-- O que este PR faz? -->

## Tipo de Mudança

- [ ] Bug fix
- [ ] Nova feature
- [ ] Breaking change
- [ ] Infraestrutura
- [ ] Documentação

## Checklist

- [ ] Lint passa (`npm run lint`)
- [ ] Testes passam (`npm test`)
- [ ] Container builda (`docker build`)
- [ ] Revisei meu próprio código

## Como Testar

```bash
# Instruções para o reviewer
````

## **Screenshots / Evidências**

\<\!-- Adicionar se aplicável \--\>

````

### Conventional Commits

A convenção de commits padroniza mensagens com tipo, escopo opcional e descrição. Exemplos:

```bash
git commit -m "feat(chaos): adicionar script de game day"
git commit -m "docs(governance): criar CODEOWNERS e PR template"
git commit -m "ci(agent): workflow de review automático com Bedrock"
````

Configuração local opcional com Commitlint:

```
npm install --save-dev @commitlint/cli @commitlint/config-conventional
```

Arquivo `commitlint.config.js`:

```
module.exports = {
  extends: ['@commitlint/config-conventional']
};
```

Para validar automaticamente mensagens em cada commit, é necessário também configurar um hook, por exemplo com Husky, ou uma verificação equivalente no CI. A instalação do Commitlint isoladamente não ativa a validação automática.

### **CONTRIBUTING.md**

Arquivo sugerido `CONTRIBUTING.md`:

```
# Contribuindo com a TechNova

## Fluxo de contribuição

1. Crie uma branch a partir da `main`.
2. Faça alterações pequenas e com escopo definido.
3. Execute os testes e o lint aplicáveis ao projeto.
4. Verifique a construção do container quando houver alterações Docker.
5. Abra um Pull Request descrevendo a mudança e como testá-la.
6. Aguarde as revisões obrigatórias e a aprovação dos status checks.

## Padrão de commits

Utilize Conventional Commits:

- feat: nova funcionalidade
- fix: correção
- docs: documentação
- style: formatação
- refactor: refatoração
- test: testes
- chore: manutenção
- ci: pipeline

Formato: tipo(escopo): descrição

## Qualidade e segurança

- Não inclua credenciais, tokens ou arquivos `.env` no repositório.
- Prefira imagens Docker multi-stage e usuário non-root.
- Inclua health checks nos serviços.
- Restrinja permissões e regras de rede ao necessário.
- Documente alterações de infraestrutura e seus riscos.
```

## **1.4. Game Day Report**

Arquivo previsto: `chaos-experiments/game-day-report.md`.

# **Game Day Report — TechNova**

**Data:** 10/12/2026 (ajustar para a data real da execução)  
**Participante:** Luiza Carneiro Rolfsen — RA 6325257  
**Ambiente:** Docker local (docker-compose)  
**Serviços testados:** `technova-api` e `technova-notifications`

### **Resumo executivo**

| Hipótese | Resultado | RTO medido | Meta |
| ----- | ----- | ----- | ----- |
| H1: Container Recovery | Pendente de execução | Pendente | Menor que 30 s |
| H2: Degradação Graceful | Pendente de execução | N/A | API não falha |
| H3: Full System Recovery | Pendente de execução | Pendente | Menor que 60 s |

### **Detalhes dos experimentos**

**H1 — Container Kill Recovery**

* Política de restart: `unless-stopped`.  
* Intervalo do health check Docker: 5 segundos.  
* RTO medido: preencher após execução.  
* Comportamento observado: preencher com os horários e a resposta do endpoint.

**H2 — Degradação Graceful**

* Comportamento da API durante a indisponibilidade de notifications: preencher após execução.  
* Resiliência esperada: tratamento da chamada HTTP com `try/catch`, sem impedir a criação do pedido.  
* Resultado observado e status HTTP: preencher após execução.

**H3 — Full System Recovery**

* Ordem de recuperação: preencher após observação.  
* Dependência entre serviços: a API utiliza notifications para o envio de notificações; o teste verifica a recuperação dos dois serviços.  
* RTO total: preencher após execução.

### **Melhorias identificadas**

1. Registrar métricas e logs de disponibilidade e recuperação para facilitar a medição do RTO.  
2. Implementar e testar timeout e circuit breaker na comunicação entre os serviços.  
3. Avaliar limites de CPU e memória, alertas e procedimentos de recuperação.

### **Lições aprendidas**

* Hipóteses de resiliência precisam ser verificadas por experimentos controlados e métricas observáveis.  
* A recuperação de um container não é necessariamente igual à recuperação funcional do serviço; o health check ajuda a validar a disponibilidade.  
* A falha de uma dependência secundária não deve derrubar uma operação principal quando o requisito de negócio permite degradação graceful.  
* Os resultados devem ser registrados com evidências reais, incluindo horários, respostas HTTP e logs.

---

# **Parte 2 — Building the Bedrock DevOps Agent**

## **2.1. Design do agente**

### **Estrutura do projeto**

```
bedrock-agent/
├── schemas/
│   └── api-schema.yaml
├── lambdas/
│   ├── analyze_pr/
│   │   └── handler.py
│   ├── detect_drift/
│   │   └── handler.py
│   └── generate_runbook/
│       └── handler.py
├── terraform/
├── knowledge-base/
│   ├── architecture-patterns.md
│   ├── incident-history.md
│   └── deploy-policies.md
├── agent-instruction.md
├── DESIGN.md
└── test_local.py
```

### **Agent Instruction Prompt**

Arquivo `bedrock-agent/agent-instruction.md`:

```
Você é o DevOps Guardian da TechNova — um engenheiro DevOps sênior virtual.

## Suas capacidades

1. Analisar Pull Requests: segurança, padrões Docker/Terraform e Conventional Commits.
2. Detectar drift: comparar infraestrutura real com infraestrutura declarada.
3. Gerar runbooks: documentar procedimentos operacionais para incidentes.

## Regras

- Sempre cite arquivo e linha específicos nos findings, quando essas informações estiverem disponíveis.
- Priorize segurança, especialmente credenciais expostas e permissões excessivas.
- Responda em português brasileiro.
- Seja acionável: cada problema deve incluir uma sugestão de correção.
- Consulte a knowledge base para obter contexto histórico e padrões da TechNova.
- Não invente evidências, resultados de execução ou estado da infraestrutura.
- Diferencie problemas confirmados de suspeitas e recomendações.

## Padrões TechNova

- Docker: multi-stage, usuário non-root e HEALTHCHECK.
- Terraform: tags Name, Project, Environment e ManagedBy.
- Commits: Conventional Commits (feat, fix, docs, chore, entre outros tipos aceitos).
- Testes: cobertura mínima de 80%.
```

### **Schema OpenAPI dos Action Groups**

Arquivo `bedrock-agent/schemas/api-schema.yaml`:

```
openapi: 3.0.1
info:
  title: TechNova DevOps Guardian API
  version: 1.0.0
  description: Ações de análise de PR, detecção de drift e geração de runbooks.
paths:
  /analyze-pr:
    post:
      summary: Analisa um Pull Request
      operationId: analyzePR
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                diff:
                  type: string
                  description: Diff do Pull Request.
                prTitle:
                  type: string
                  description: Título do Pull Request.
                prNumber:
                  type: string
                repoName:
                  type: string
              required: [diff, prTitle]
      responses:
        "200":
          description: Findings e recomendação da análise.
          content:
            application/json:
              schema:
                type: object
                properties:
                  summary:
                    type: string
                  riskLevel:
                    type: string
                  findings:
                    type: array
                    items:
                      type: object
                  recommendation:
                    type: string

  /detect-drift:
    post:
      summary: Detecta drift de infraestrutura
      operationId: detectDrift
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                terraformDir:
                  type: string
                environment:
                  type: string
              required: [terraformDir]
      responses:
        "200":
          description: Resultado da análise de drift.
          content:
            application/json:
              schema:
                type: object
                properties:
                  hasDrift:
                    type: boolean
                  driftedResources:
                    type: array
                    items:
                      type: object
                  remediationSteps:
                    type: array
                    items:
                      type: string

  /generate-runbook:
    post:
      summary: Gera runbook para um cenário de incidente
      operationId: generateRunbook
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                scenario:
                  type: string
                severity:
                  type: string
                affectedServices:
                  type: string
              required: [scenario]
      responses:
        "200":
          description: Runbook gerado.
          content:
            application/json:
              schema:
                type: object
                properties:
                  title:
                    type: string
                  severity:
                    type: string
                  estimatedTime:
                    type: string
                  steps:
                    type: array
                    items:
                      type: object
```

### **Design Document**

Arquivo `bedrock-agent/DESIGN.md`:

```
# DevOps Agent — Design Document

## Visão geral

O DevOps Guardian é um agente de apoio ao ciclo DevOps da TechNova,
utilizando AWS Bedrock para interpretar solicitações e acionar funções
especializadas por meio de Action Groups implementados com AWS Lambda.

## Arquitetura

GitHub Event → GitHub Actions → Bedrock Agent
             → Action Groups (Lambda) → Response
                         ↕
              Knowledge Base (S3 + Embeddings)

## Action Groups

| Nome | Lambda | Trigger | Output |
|---|---|---|---|
| PR Analyzer | analyze_pr | PR opened/updated | Comentário no PR |
| Drift Detector | detect_drift | Schedule/PR com label infra | Relatório no PR |
| Runbook Generator | generate_runbook | Issue com label runbook-needed | Runbook para revisão e possível commit |

## Knowledge Base

- Fonte: bucket S3 com documentos operacionais.
- Conteúdo: runbooks, padrões de arquitetura e histórico de incidentes.
- Embedding: Amazon Titan Text Embeddings v2.
- Vector Store: OpenSearch Serverless.

## Modelo

- Foundation Model: Claude 3 Haiku, conforme disponibilidade e acesso habilitado na região.
- Fallback: análise local por regras/expressões regulares se Bedrock estiver indisponível.

## Permissões — Learner Lab

- Utilizar a role pré-existente LabRole.
- Não criar novas roles IAM, pois o Learner Lab não permite essa operação.
- Utilizar credenciais temporárias da sessão na região us-east-1.
- O OIDC é uma referência para produção, mas não está disponível como solução de identidade do laboratório descrito.

## Decisões de design

1. Separar as Lambdas por responsabilidade.
2. Prever fallback local para que indisponibilidade do Bedrock não bloqueie toda a análise.
3. Truncar diffs acima de 50 KB para respeitar o limite definido no exercício.
4. Verificar Conventional Commits no título do PR.
5. Tratar resultados do agente como recomendações sujeitas à revisão humana, especialmente quando envolverem infraestrutura ou segurança.
6. Não executar alterações destrutivas ou aplicar Terraform automaticamente com base apenas em uma recomendação gerada por IA.
```

### **Action Groups**

| Action Group | Lambda | Finalidade |
| ----- | ----- | ----- |
| PR Analyzer | `analyze_pr` | Identificar riscos e oportunidades de melhoria no diff |
| Drift Detector | `detect_drift` | Apontar diferenças entre infraestrutura declarada e real |
| Runbook Generator | `generate_runbook` | Produzir procedimentos operacionais para incidentes |

## **2.2. Implementação das Lambdas**

As funções abaixo seguem a estrutura de resposta esperada pelo formato de Action Group do agente. Os resultados de drift apresentados pela atividade são demonstrativos: uma implementação real precisa executar a comparação com a infraestrutura e o estado Terraform efetivos.

### **Lambda 1 — analyze\_pr**

Arquivo `bedrock-agent/lambdas/analyze_pr/handler.py`:

```
"""Análise automatizada de Pull Requests."""
import json
import re


def extract_parameters(event):
    props = (
        event.get("requestBody", {})
        .get("content", {})
        .get("application/json", {})
        .get("properties", [])
    )
    return {item["name"]: item["value"] for item in props}


def format_response(event, result):
    return {
        "messageVersion": "1.0",
        "response": {
            "actionGroup": event.get("actionGroup", ""),
            "apiPath": event.get("apiPath", ""),
            "httpMethod": event.get("httpMethod", "POST"),
            "httpStatusCode": 200,
            "responseBody": {
                "application/json": {
                    "body": json.dumps(result, ensure_ascii=False)
                }
            }
        }
    }


def lambda_handler(event, context):
    """Analisa diff de PR buscando problemas conhecidos."""
    parameters = extract_parameters(event)
    diff = parameters.get("diff", "")
    pr_title = parameters.get("prTitle", "")

    findings = []

    security_patterns = [
        (r'password\s*=\s*["\'].+["\']', "Possível senha hardcoded"),
        (r'(api_key|secret|token)\s*=\s*["\'].+["\']',
         "Possível secret hardcoded"),
        (r"0\.0\.0\.0/0", "CIDR aberto — acesso irrestrito"),
    ]

    for pattern, message in security_patterns:
        if re.search(pattern, diff, re.IGNORECASE):
            findings.append({
                "type": "security",
                "severity": "error",
                "message": message,
                "suggestion": (
                    "Use variáveis de ambiente ou AWS Secrets Manager "
                    "e restrinja permissões de rede."
                )
            })

    if "Dockerfile" in diff:
        if not re.search(r"^\+\s*USER\s+", diff, re.MULTILINE):
            findings.append({
                "type": "security",
                "severity": "warning",
                "message": "Dockerfile sem instrução USER no trecho adicionado",
                "suggestion": "Adicionar usuário non-root."
            })

        if not re.search(r"^\+\s*HEALTHCHECK\b", diff, re.MULTILINE):
            findings.append({
                "type": "improvement",
                "severity": "warning",
                "message": "Dockerfile sem HEALTHCHECK no trecho adicionado",
                "suggestion": "Adicionar instrução HEALTHCHECK."
            })

    valid_prefixes = (
        "feat|fix|docs|style|refactor|test|chore|ci|build|perf|revert"
    )
    if pr_title and not re.match(
        rf"^({valid_prefixes})(\(.+\))?: .+",
        pr_title
    ):
        findings.append({
            "type": "style",
            "severity": "info",
            "message": f'Título não segue Conventional Commits: "{pr_title}"',
            "suggestion": "Formato: tipo(escopo): descrição."
        })

    risk_level = (
        "high"
        if any(item["severity"] == "error" for item in findings)
        else "low"
    )
    recommendation = (
        "request_changes" if risk_level == "high" else "approve"
    )

    result = {
        "summary": f"{len(findings)} finding(s). Risco: {risk_level}",
        "riskLevel": risk_level,
        "findings": findings,
        "recommendation": recommendation
    }

    return format_response(event, result)
```

### **Lambda 2 — detect\_drift**

Arquivo `bedrock-agent/lambdas/detect_drift/handler.py`:

```
"""Detecção de drift de infraestrutura."""
import json


def extract_parameters(event):
    props = (
        event.get("requestBody", {})
        .get("content", {})
        .get("application/json", {})
        .get("properties", [])
    )
    return {item["name"]: item["value"] for item in props}


def format_response(event, result):
    return {
        "messageVersion": "1.0",
        "response": {
            "actionGroup": event.get("actionGroup", ""),
            "apiPath": event.get("apiPath", ""),
            "httpMethod": event.get("httpMethod", "POST"),
            "httpStatusCode": 200,
            "responseBody": {
                "application/json": {
                    "body": json.dumps(result, ensure_ascii=False)
                }
            }
        }
    }


def lambda_handler(event, context):
    """Exemplo didático de resposta de drift."""
    parameters = extract_parameters(event)
    terraform_dir = parameters.get("terraformDir", "")
    environment = parameters.get("environment", "staging")

    # Demonstração baseada no cenário descrito na atividade.
    # Em produção, executar terraform plan -detailed-exitcode
    # com diretório, backend, workspace e credenciais controlados.
    drifted_resources = [
        {
            "resourceType": "aws_security_group",
            "resourceName": "technova-notifications-sg",
            "attribute": "ingress.cidr_blocks",
            "expected": '["10.0.0.0/16"]',
            "actual": '["0.0.0.0/0"]'
        }
    ]

    remediation = [
        "Executar terraform plan para confirmar o drift.",
        "Verificar no CloudTrail quem realizou a alteração manual.",
        "Revisar a configuração declarada antes de aplicar qualquer correção.",
        "Restringir a regra de entrada ao CIDR autorizado."
    ]

    result = {
        "terraformDir": terraform_dir,
        "environment": environment,
        "hasDrift": bool(drifted_resources),
        "driftedResources": drifted_resources,
        "remediationSteps": remediation
    }

    return format_response(event, result)
```

**Limitação declarada:** essa função demonstra o formato de saída e um cenário de drift. Ela não executa `terraform plan` nem consulta a AWS. Portanto, não deve ser apresentada como detector real de drift até que essa integração seja implementada e validada.

### **Lambda 3 — generate\_runbook**

Arquivo `bedrock-agent/lambdas/generate_runbook/handler.py`:

```
"""Geração automática de runbooks."""
import json
from datetime import datetime, timezone


def extract_parameters(event):
    props = (
        event.get("requestBody", {})
        .get("content", {})
        .get("application/json", {})
        .get("properties", [])
    )
    return {item["name"]: item["value"] for item in props}


def format_response(event, result):
    return {
        "messageVersion": "1.0",
        "response": {
            "actionGroup": event.get("actionGroup", ""),
            "apiPath": event.get("apiPath", ""),
            "httpMethod": event.get("httpMethod", "POST"),
            "httpStatusCode": 200,
            "responseBody": {
                "application/json": {
                    "body": json.dumps(result, ensure_ascii=False)
                }
            }
        }
    }


def lambda_handler(event, context):
    """Gera runbook baseado em cenário de incidente."""
    parameters = extract_parameters(event)
    scenario = parameters.get("scenario", "Indisponibilidade do serviço")
    severity = parameters.get("severity", "medium")
    services = parameters.get(
        "affectedServices", "technova-notifications"
    )

    if isinstance(services, str):
        services = [item.strip() for item in services.split(",") if item.strip()]

    service = services[0] if services else "technova-notifications"

    runbook = {
        "title": f"Runbook: {scenario}",
        "severity": severity,
        "estimatedTime": "5-15 minutos",
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "steps": [
            {
                "order": 1,
                "action": "Verificar status do serviço",
                "command": f"docker ps -a --filter name={service}",
                "expectedResult": "Identificar o estado atual do container",
                "rollback": "N/A"
            },
            {
                "order": 2,
                "action": "Verificar logs recentes",
                "command": f"docker logs --tail 50 {service}",
                "expectedResult": "Identificar mensagens relacionadas à causa do incidente",
                "rollback": "N/A"
            },
            {
                "order": 3,
                "action": "Reiniciar serviço, se aprovado pelo responsável",
                "command": f"docker restart {service}",
                "expectedResult": "Container em estado Running",
                "rollback": f"docker stop {service}"
            },
            {
                "order": 4,
                "action": "Validar health check",
                "command": "curl -f http://localhost:3001/health",
                "expectedResult": "HTTP 200 — status healthy",
                "rollback": "Escalar para a equipe responsável se a validação falhar"
            }
        ],
        "prevention": [
            "Configurar alertas de memória e disponibilidade.",
            "Implementar graceful shutdown.",
            "Manter health checks e monitoramento.",
            "Documentar causa raiz e ações no postmortem."
        ]
    }

    return format_response(event, runbook)
```

**Cuidado operacional:** os comandos do runbook são exemplos para ambiente Docker local. Em outro ambiente, devem ser adaptados ao serviço, à plataforma e às permissões disponíveis. A IA não deve executar reinicializações ou alterações de infraestrutura sem autorização.

## **2.3. Teste local do agente**

Arquivo `bedrock-agent/test_local.py`:

```
"""Teste local das Lambda functions."""
import importlib.util
import json
from pathlib import Path


BASE_DIR = Path(__file__).parent


def make_event(action_group, api_path, params):
    return {
        "actionGroup": action_group,
        "apiPath": api_path,
        "httpMethod": "POST",
        "requestBody": {
            "content": {
                "application/json": {
                    "properties": [
                        {"name": key, "value": value}
                        for key, value in params.items()
                    ]
                }
            }
        }
    }


def load_handler(folder):
    handler_path = BASE_DIR / "lambdas" / folder / "handler.py"
    spec = importlib.util.spec_from_file_location(
        f"{folder}_handler", handler_path
    )
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def response_body(result):
    body = result["response"]["responseBody"]["application/json"]["body"]
    return json.loads(body)


def test_analyze_pr():
    module = load_handler("analyze_pr")
    event = make_event("pr-analyzer", "/analyze-pr", {
        "prNumber": "1",
        "repoName": "test/repo",
        "diff": 'password = "admin123"\n',
        "prTitle": "update stuff"
    })

    result = response_body(module.lambda_handler(event, None))
    assert result["riskLevel"] == "high"
    assert result["recommendation"] == "request_changes"
    assert len(result["findings"]) >= 1
    print("OK — analyze_pr")


def test_detect_drift():
    module = load_handler("detect_drift")
    event = make_event("drift-detector", "/detect-drift", {
        "terraformDir": "terraform/notifications",
        "environment": "staging"
    })

    result = response_body(module.lambda_handler(event, None))
    assert result["hasDrift"] is True
    assert len(result["driftedResources"]) >= 1
    print("OK — detect_drift (cenário demonstrativo)")


def test_generate_runbook():
    module = load_handler("generate_runbook")
    event = make_event("runbook-generator", "/generate-runbook", {
        "scenario": "Container indisponível",
        "severity": "high",
        "affectedServices": "technova-notifications"
    })

    result = response_body(module.lambda_handler(event, None))
    assert result["title"].startswith("Runbook:")
    assert len(result["steps"]) >= 1
    print("OK — generate_runbook")


if __name__ == "__main__":
    test_analyze_pr()
    test_detect_drift()
    test_generate_runbook()
    print("Todos os testes locais passaram.")
```

Execução:

```
cd bedrock-agent
python test_local.py
```

**Resultado esperado quando o código acima estiver salvo e executado:** três mensagens `OK`, uma para cada Lambda, seguidas de `Todos os testes locais passaram.`

Esse resultado é uma expectativa derivada das verificações do script, não uma evidência de execução já realizada.

## **2.4. GitHub Actions Integration**

Arquivo `.github/workflows/devops-agent-review.yml`:

```
name: DevOps Agent — PR Review

on:
  pull_request:
    branches: [main]
    types: [opened, synchronize]

permissions:
  contents: read
  pull-requests: write

jobs:
  agent-review:
    name: AI Code Review
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - uses: actions/setup-python@v5
        with:
          python-version: '3.12'

      - name: Instalar dependências
        run: pip install boto3

      - name: Configurar AWS
        uses: aws-actions/configure-aws-credentials@v4
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-session-token: ${{ secrets.AWS_SESSION_TOKEN }}
          aws-region: us-east-1

      - name: Obter diff
        run: |
          git diff "origin/${{ github.base_ref }}...HEAD" > /tmp/pr_diff.txt
          echo "Diff size: $(wc -c < /tmp/pr_diff.txt) bytes"

      - name: Invocar Bedrock Agent
        env:
          AGENT_ID: ${{ secrets.BEDROCK_AGENT_ID }}
          AGENT_ALIAS: ${{ secrets.BEDROCK_AGENT_ALIAS_ID }}
          PR_TITLE: ${{ github.event.pull_request.title }}
        run: |
          python <<'PY'
          import boto3
          import os
          import uuid

          diff = open('/tmp/pr_diff.txt', encoding='utf-8').read()[:50000]
          pr_title = os.environ.get('PR_TITLE', '')

          try:
              client = boto3.client('bedrock-agent-runtime')
              response = client.invoke_agent(
                  agentId=os.environ['AGENT_ID'],
                  agentAliasId=os.environ['AGENT_ALIAS'],
                  sessionId=str(uuid.uuid4()),
                  inputText=f"Analise este PR '{pr_title}':\n{diff}"
              )
              result = ""
              for event in response['completion']:
                  if 'chunk' in event:
                      result += event['chunk']['bytes'].decode('utf-8')
              with open('/tmp/review.md', 'w', encoding='utf-8') as file:
                  file.write(result)
          except Exception as error:
              with open('/tmp/review.md', 'w', encoding='utf-8') as file:
                  file.write(f"Agente indisponível: {error}")
          PY

      - name: Comentar no PR
        uses: actions/github-script@v7
        with:
          script: |
            const fs = require('fs');
            const review = fs.readFileSync('/tmp/review.md', 'utf8');
            await github.rest.issues.createComment({
              owner: context.repo.owner,
              repo: context.repo.repo,
              issue_number: context.issue.number,
              body: `## DevOps Agent Review\n\n${review}`
            });
```

**Secrets necessários no GitHub:**

* `AWS_ACCESS_KEY_ID`  
* `AWS_SECRET_ACCESS_KEY`  
* `AWS_SESSION_TOKEN`  
* `BEDROCK_AGENT_ID`  
* `BEDROCK_AGENT_ALIAS_ID`

No Learner Lab, as credenciais AWS são temporárias e expiram ao encerrar a sessão. Devem ser atualizadas a cada nova sessão. O agente e as Lambdas devem utilizar a role pré-existente `LabRole`; o laboratório não permite criar roles IAM. O OIDC é apenas uma referência de produção, não uma opção disponível no cenário do Lab descrito na atividade.

O workflow apresentado é uma base de integração. A invocação real depende de o agente Bedrock e seu alias terem sido criados e de a role possuir as permissões necessárias. O tratamento de indisponibilidade não deve ocultar silenciosamente falhas: o comentário no PR deve deixar claro quando a análise não foi executada.

## **2.5. Knowledge Base**

Documentos previstos em `bedrock-agent/knowledge-base/`.

### **architecture-patterns.md**

```
# Padrões de Arquitetura — TechNova

## Microserviços
- Comunicação HTTP síncrona entre serviços.
- Timeout: 5 segundos para chamadas inter-serviço.
- Resiliência: try/catch com fallback, sem falhar a operação principal por dependência secundária.
- Health check em /health obrigatório.

## Docker
- Multi-stage build obrigatório.
- Imagem base: node:18-alpine.
- Usuário non-root obrigatório.
- HEALTHCHECK obrigatório.
- .dockerignore deve excluir node_modules, tests e .git.

## Terraform
- Tags obrigatórias: Name, Project, Environment e ManagedBy.
- Variáveis tipadas com validações.
- Outputs para IP, URL e health check URL.
- Security Groups: nunca utilizar 0.0.0.0/0 em produção.
- Learner Lab: utilizar LabRole/LabInstanceProfile, sem criar IAM.
```

### **incident-history.md**

```
# Histórico de Incidentes — TechNova

## INC-001: OOM Kill no technova-notifications
- Data: 2025-01-15
- Causa: memory leak no serviço de notificações.
- Impacto: serviço indisponível por 45 segundos.
- Resolução: restart automático via Docker restart policy.
- Prevenção: adicionar limite de memória (256 MB) e alertas.

## INC-002: Drift no Security Group
- Data: 2025-02-03
- Causa: desenvolvedor alterou Security Group manualmente via console.
- Impacto: porta exposta para 0.0.0.0/0 por 2 horas.
- Resolução: terraform apply para restaurar a configuração declarada.
- Prevenção: controle de alterações e verificação diária de drift.
```

### **deploy-policies.md**

```
# Políticas de Deploy — TechNova

## Pipeline obrigatória
1. Lint
2. Test
3. Build
4. Push
5. Deploy Staging
6. Health Check
7. Deploy Production

## Regras
- Nunca realizar deploy direto para produção; staging deve ser executado primeiro.
- Health check obrigatório após deploy, com no máximo 10 tentativas.
- Prever rollback se o health check falhar.
- Conventional Commits obrigatórios.
- Pull Request com review obrigatório para a branch main.
```

**Observação:** os incidentes INC-001 e INC-002 são os exemplos didáticos fornecidos no material da atividade, não registros de incidentes reais verificados.

---

# **Checklist final de entrega**

## **Parte 1 — Chaos \+ Governance**

* Três experimentos de Chaos executados.  
* RTO medido nos experimentos 1 e 3\.  
* Resultado de degradação graceful registrado no experimento 2\.  
* Game Day Report atualizado com resultados reais.  
* Branch protection configurada e screenshot capturado.  
* CODEOWNERS criado e revisado.  
* PR template criado.  
* CONTRIBUTING.md criado.  
* Conventional Commits configurado e validado.

## **Parte 2 — Bedrock Agent**

* Agent instruction prompt criado.  
* Design document (`DESIGN.md`) criado.  
* Schema OpenAPI dos três Action Groups criado.  
* Lambda `analyze_pr` implementada.  
* Lambda `detect_drift` implementada.  
* Lambda `generate_runbook` implementada.  
* Testes locais executados e saída registrada.  
* Workflow GitHub Actions para PR review criado.  
* Documentos da knowledge base criados.  
* Agente Bedrock e alias configurados no Learner Lab.  
* PR criado para `entregas/aula-14/6325257/`.

## **Evidências a anexar**

* **Repositório / PR:** \[inserir link\]  
* **Experimento 1 — Container Kill:** \[inserir horários, RTO e evidência\]  
* **Experimento 2 — Notifications Down:** \[inserir status HTTP e resposta do pedido\]  
* **Experimento 3 — Full System Kill:** \[inserir horários, RTO e evidência\]  
* **Branch protection:** \[inserir screenshot\]  
* **CODEOWNERS e PR template:** \[inserir link ou screenshot\]  
* **Teste local das Lambdas:** \[inserir saída real de `python test_local.py`\]  
* **GitHub Actions — AI Code Review:** \[inserir link da execução\]  
* **Bedrock Agent:** \[inserir evidência da configuração, se executada\]

## **Conclusão**

A atividade reúne três frentes complementares de DevOps: validar resiliência por experimentos controlados e medição de RTO; estabelecer governança por proteção de branches, revisão de código e padrões de contribuição; e projetar um agente DevOps com AWS Bedrock e Lambdas para apoiar análise de PRs, detecção de drift e geração de runbooks.

A documentação e os exemplos de implementação estão organizados neste relatório. A conclusão prática depende de executar os experimentos, medir os tempos reais, aplicar as configurações no GitHub e validar a integração com o Bedrock no Learner Lab. Após os testes na AWS, encerrar os recursos criados e conferir que não permaneceram recursos ativos desnecessários.

