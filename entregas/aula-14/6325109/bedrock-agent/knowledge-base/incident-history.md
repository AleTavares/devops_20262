# Histórico de Incidentes — TechNova

## INC-001: OOM Kill no technova-notifications
- **Data:** 2025-01-15
- **Causa:** Memory leak no serviço de notificações
- **Impacto:** Serviço indisponível por 45 segundos
- **Resolução:** Restart automático via Docker restart policy
- **Prevenção:** Adicionar limite de memória (256MB) e alertas

## INC-002: Drift no Security Group
- **Data:** 2025-02-03
- **Causa:** Desenvolvedor alterou SG manualmente via console
- **Impacto:** Porta exposta para 0.0.0.0/0 por 2 horas
- **Resolução:** terraform apply para restaurar
- **Prevenção:** Deny policy no AWS Organizations + drift check diário
