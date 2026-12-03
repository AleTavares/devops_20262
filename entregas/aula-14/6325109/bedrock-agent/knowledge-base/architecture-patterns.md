# Padrões de Arquitetura — TechNova

## Microserviços
- Comunicação HTTP síncrona entre serviços
- Timeout: 5s para chamadas inter-serviço
- Resiliência: try/catch com fallback (não falhar por dependência)
- Health check em /health obrigatório

## Docker
- Multi-stage build obrigatório
- Imagem base: node:18-alpine
- Usuário non-root obrigatório
- HEALTHCHECK instruction obrigatório
- .dockerignore: excluir node_modules, tests, .git

## Terraform
- Tags obrigatórias: Name, Project, Environment, ManagedBy
- Variáveis tipadas com validation blocks
- Outputs para IP, URL, health check URL
- Security Groups: nunca 0.0.0.0/0 em produção
- Learner Lab: usar LabRole/LabInstanceProfile (sem criar IAM)
