# Trabalho em Aula — Aula 13: Microserviço com Pipeline E2E

**Aluno:** Gabriel Reis Cunha
**RA:** 6325149
**Data:** 10/12/2026

## Contrato proposto para `technova-notifications`

| Método | Rota | Responsabilidade |
|--------|------|------------------|
| POST | `/notifications/send` | Validar `orderId`, `customerEmail`, `type` e `message`; registrar a notificação e responder `201` (ou `400` se faltar campo). |
| GET | `/notifications` | Listar as notificações registradas. |
| GET | `/notifications/:orderId` | Consultar as notificações de um pedido. |
| GET | `/health` | Informar a saúde do serviço (usado pelo health check do container e do CD). |

**Resiliência:** a `technova-api` chama o serviço por HTTP dentro de `try/catch` e com timeout. Se as notificações estiverem fora do ar, o pedido continua sendo criado e a resposta traz `notificationSent: false`, em vez de erro 500. O teste E2E cria um pedido e confirma a notificação com o mesmo `orderId`.

## O que consegui concluir

- [ ] Microserviço technova-notifications rodando com testes
- [ ] Container buildando e respondendo health check
- [ ] Pipeline CI publicando no Amazon ECR
- [ ] Terraform validado (EC2 + SG + LabInstanceProfile) — **feito para o Moodle, não para o microserviço** (ver abaixo)
- [ ] Pipeline CD + health check
- [ ] Integração technova-api → notifications
- [ ] Teste E2E do fluxo completo

## Evidências

Nenhum item do microserviço `technova-notifications` foi implementado ou executado. O que existe é a prática equivalente no desafio do Moodle, que usa as mesmas técnicas, em outro serviço:

- **CI com credenciais do Learner Lab** (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` e `AWS_SESSION_TOKEN`, com `aws-actions/configure-aws-credentials@v4`): [terraform-plan.yml](https://github.com/gabrielreis354/implement_Moodle/blob/b8a313600f89475697eabb4ad08a8b07bb4eadbe/.github/workflows/terraform-plan.yml)
- **Terraform com EC2, Security Groups e `LabInstanceProfile`**, validado e aplicado na AWS (14 recursos, depois `terraform destroy`): [terraform/modules/compute](https://github.com/gabrielreis354/implement_Moodle/blob/b8a313600f89475697eabb4ad08a8b07bb4eadbe/terraform/modules/compute)
- **Health check HTTP 200 após o deploy** na EC2: [moodle_terminal_aws.png](https://github.com/gabrielreis354/implement_Moodle/blob/b8a313600f89475697eabb4ad08a8b07bb4eadbe/screenshots/moodle_terminal_aws.png)
- **Testes automatizados:** `pytest -v` com 66 passando: [pytest_66_passed.png](https://github.com/gabrielreis354/implement_Moodle/blob/b8a313600f89475697eabb4ad08a8b07bb4eadbe/screenshots/pytest_66_passed.png)

## Observações

- **Não concluído:** o serviço de notificações, o Dockerfile e o Compose dele, o CI com push no Amazon ECR, o CD com health check, a integração `technova-api` → notifications e o E2E. O tempo foi dedicado ao desafio do Moodle (prova prática).
- **Lição da prática no Moodle que vale para este serviço:** `plan` e `validate` não detectam tudo (o `apply` real encontrou um erro que os dois deixaram passar), então o deploy precisa de health check. **Conceito da aula (não praticado):** publicar a imagem com tag por SHA, para permitir rollback.
- **Próximo passo:** implementar o serviço e os testes em um repositório de portfólio, configurar os secrets temporários do Lab, publicar no ECR, fazer o deploy e rodar o E2E, guardando as evidências reais. Nada disso é declarado concluído neste relatório.
