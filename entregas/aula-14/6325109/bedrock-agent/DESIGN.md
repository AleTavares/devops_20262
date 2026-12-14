# DevOps Agent — Design Document

## Visão Geral
Agente autônomo que governa o ciclo DevOps da TechNova via AWS Bedrock.

## Arquitetura

```
GitHub Event → GitHub Actions → Bedrock Agent → Action Groups (Lambda) → Response
                                      ↕
                              Knowledge Base (S3 + Embeddings)
```

## Action Groups

| Nome | Lambda | Trigger | Output |
|------|--------|---------|--------|
| PR Analyzer | analyze_pr | PR opened/updated | Comentário no PR |
| Drift Detector | detect_drift | Schedule/PR com label infra | Report no PR |
| Runbook Generator | generate_runbook | Issue com label runbook-needed | Commit no repo |

## Knowledge Base
- **Fonte:** S3 bucket com documentos
- **Conteúdo:** Runbooks existentes, padrões de arquitetura, histórico de incidentes
- **Embedding:** Amazon Titan Text Embeddings v2
- **Vector Store:** OpenSearch Serverless

## Modelo
- **Foundation Model:** Claude 3 Haiku (rápido e econômico para code review)
- **Fallback:** Análise regex local se Bedrock indisponível

## Permissões (Learner Lab)
- **Resource role:** LabRole (`arn:aws:iam::<ACCOUNT_ID>:role/LabRole`) — sem criar IAM

## Decisões de Design
1. Lambdas separadas por action group (responsabilidade única)
2. Fallback local para não bloquear pipelines se AWS falhar
3. Truncar diffs > 50KB para respeitar limites de contexto
4. Conventional commits verificados no título do PR

## Estado desta entrega
- Implementado e testado **localmente**: as 3 Lambdas (`lambdas/*/handler.py`) e `test_local.py`.
- Escrito, mas **não executado na AWS**: workflow `devops-agent-review.yml`, schema OpenAPI e Knowledge Base. A criação do agente, das Lambdas e da KB no Bedrock exige uma sessão ativa do Learner Lab.
- `detect_drift` é uma simulação (retorna um drift de exemplo). Em produção deveria executar `terraform plan -detailed-exitcode`.
