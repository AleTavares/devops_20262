# Trabalho em Aula — Aula 13: Microserviço e Pipeline E2E

**Aluno:** Lucas José Campos da Rocha
**RA:** 6325123
**Data:** 10/12/2026

## Contrato proposto para `technova-notifications`

| Método | Rota | Responsabilidade |
|--------|------|------------------|
| POST | `/notifications/send` | Validar pedido e registrar uma notificação com resposta `201`. |
| GET | `/notifications` | Listar notificações registradas. |
| GET | `/notifications/:orderId` | Consultar notificações de um pedido. |
| GET | `/health` | Informar a saúde do serviço. |

O payload de envio contém `orderId`, `customerEmail`, `type` e `message`. O serviço de pedidos deve tratar a falha de notificação como degradação controlada, sem criar pedido duplicado nem retornar sucesso de pagamento não confirmado. A validação E2E deve criar um pedido e confirmar a notificação associada ao mesmo `orderId`.

## Registro honesto da prática

| Etapa | Situação nesta entrega |
|-------|------------------------|
| Criar serviço Express, rotas e testes Jest/Supertest | Não implementado neste fork. |
| Dockerfile, Compose local e health check | Não implementado para `technova-notifications`. |
| Pipeline lint/test/build e publicação no Amazon ECR | Não executado; exige implementação e credenciais temporárias AWS. |
| Terraform EC2/SG com `LabInstanceProfile` | O Terraform disponível é do desafio Moodle, não do serviço de notificações. |
| CD, comunicação entre serviços e testes E2E | Não executados. |

O projeto Moodle do fork foi validado separadamente: 47 testes passaram e `terraform validate` passou. Isso não substitui nem comprova os itens do microserviço desta aula. O Moodle local continuou inicializando plugins e não retornou HTTP 200 no intervalo observado.

## Autoavaliação do TA

1. Microserviços separam responsabilidades e permitem deploy independente: **b**.
2. O envio usa `POST /notifications/send`: **c**.
3. A API deve continuar criando pedidos se notificações falhar, com degradação resiliente: **b**.
4. No Learner Lab, usar `LabInstanceProfile` e autenticar no ECR via perfil, sem credenciais IAM permanentes: **c**.
5. Pipeline E2E cobre commit, CI, imagem, deploy, health check e teste de integração: **b**.

## Próximo passo

Implementar e testar o serviço e sua integração em um repositório de portfólio; em seguida, configurar secrets temporários do Lab, validar ECR/deploy e guardar evidências reais. Nenhum desses passos é declarado concluído neste relatório.
