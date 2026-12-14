# technova-notifications

Microserviço de notificações da TechNova (Node.js + Express). Recebe notificações de pedidos enviadas pelo `technova-api`, guarda em memória e permite consultá-las.

## Endpoints

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/health` | Health check (`status`, `service`, `uptime`) |
| POST | `/notifications/send` | Registra notificação. Campos obrigatórios: `orderId`, `customerEmail`, `type`, `message` |
| GET | `/notifications` | Lista todas as notificações |
| GET | `/notifications/:orderId` | Lista as notificações de um pedido |

## Rodar localmente

```bash
npm install
npm start          # porta 3001 (variável PORT)
npm run lint
npm test           # Jest + cobertura mínima de 80%
```

## Container

```bash
docker build --target production -t technova-notifications:local .
docker run -d -p 3001:3001 --name notif-test technova-notifications:local
curl http://localhost:3001/health
```

O Dockerfile tem 3 estágios: `dependencies` (só dependências de produção), `test` (lint + testes, usado com `--target test`) e `production` (usuário não-root, `HEALTHCHECK`).

## Integração e E2E

Na pasta acima (`entregas/aula-13/6325109`) está o `docker-compose.integracao.yml`, que sobe `technova-api` e `technova-notifications` juntos.

```bash
bash scripts/run-e2e.sh                 # com Docker Compose
MODE=node bash scripts/run-e2e.sh       # sem Docker, processos Node locais
```

## Infraestrutura e pipelines

- `terraform/notifications/`: EC2 + Security Group + `LabInstanceProfile` (AWS Academy Learner Lab, `us-east-1`).
- `.github/workflows/notifications-ci.yml`: lint → testes → build e push da imagem no Amazon ECR.
- `.github/workflows/notifications-cd.yml`: deploy com Terraform + health check.

Para executar, os workflows precisam ser copiados para `.github/workflows/` na **raiz** de um repositório que contenha a pasta `technova-notifications/`. Eles também precisam dos secrets `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_SESSION_TOKEN`, `AMI_ID` e `KEY_NAME`.
