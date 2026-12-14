# Políticas de Deploy — TechNova

## Pipeline Obrigatória
1. Lint → Test → Build → Push → Deploy Staging → Health Check → Deploy Prod

## Regras
- Nunca deploy direto para produção (staging primeiro)
- Health check obrigatório pós-deploy (máx 10 retries)
- Rollback automático se health check falhar
- Conventional commits obrigatórios
- PR com review obrigatório para main
