# Trabalho em Aula — Aula 15: Apresentação Final

**Aluno:** Matheus Maciel de Paula
**RA:** 6325065
**Data:** 19/11/2026

> **Observação:** não apresentei ao vivo em sala e não participei da avaliação por pares. Abaixo registro o que foi preparado para a apresentação, com links para as evidências no portfólio.

## Minha Apresentação
- Link do portfólio (público): https://github.com/mtmaciel1/unifaat-devops-portfolio
- Resumo da arquitetura demonstrada: dois microserviços Node/Express em containers Docker (multi-stage, non-root, HEALTHCHECK): `technova-api` (pedidos) chama `technova-notifications` via HTTP com timeout e fallback. Imagens no Amazon ECR, infraestrutura em EC2 criada com Terraform no Learner Lab (state remoto em S3, ambientes staging e production) e testes E2E com docker compose.

      [Push] → [GitHub Actions CI: lint → test → build] → [Amazon ECR] → [CD: Terraform staging → production] → [EC2 + health check]
                                    ↓
                   [PR: Conventional Commits + DevOps Agent Review]

- Pipeline demonstrado (CI → Amazon ECR → deploy): `notifications-ci.yml` (lint, 9 testes com 95% de cobertura, build e push da imagem no ECR) → `notifications-cd.yml` (Terraform apply em staging e production com health check). Execuções: CI https://github.com/mtmaciel1/unifaat-devops-portfolio/actions/runs/48716993055 e CD https://github.com/mtmaciel1/unifaat-devops-portfolio/actions/runs/48718149943. Os ambientes foram destruídos depois com `notifications-destroy.yml` para não gastar créditos do Lab.
- Integração de IA demonstrada (A/B/C): **A + C**: o workflow `devops-agent-review.yml` revisa cada PR com o agente DevOps Guardian (Lambdas analyze_pr, detect_drift e generate_runbook, testadas com `test_local.py`). Como o agente não foi criado no console do Bedrock, a revisão usou o fallback local e comentou no PR https://github.com/mtmaciel1/unifaat-devops-portfolio/pull/4.
- Disaster Recovery (bônus): chaos experiments com RTO de 2 s (crash de container) e 3 s (sistema inteiro), além de degradação graceful da API sem o serviço de notificações; ver `chaos-experiments/game-day-report.md`.
- Maior lição da jornada Aula 01 → 15: Esta matéria está sendo uma das melhores experiências que já vivi. Saí de conceitos soltos para um pipeline completo funcionando, do código ao deploy na AWS, com testes, chaos engineering e IA. O esforço do professor fica nítido em cada conteúdo que ele traz, e sou muito grato por todo o trabalho duro dele ao longo do semestre.

## Avaliação por Pares
Não realizada: não estive presente nas apresentações dos colegas, então não tenho avaliações para registrar.

| Apresentador | Pipeline | Portfólio | Demo Clara | Nota (1-5) | Feedback |
|--------------|----------|-----------|------------|------------|----------|
| — | — | — | — | — | Não participei da sessão de apresentações |
