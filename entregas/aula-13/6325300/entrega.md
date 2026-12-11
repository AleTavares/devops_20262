# Entrega — Aula 13 (TF)

**Aluno:** Gabriel Carneiro da Silva
**RA:** 6325300
**Data:** 11/12/2026

## Fork do projeto

- URL: https://github.com/gcdsofc/implement_Moodle
- Commit desta semana: https://github.com/gcdsofc/implement_Moodle/commit/d7a4a87ffcc0ed9bf57ea7e1d7a7d42569dd5101
- PR no fork (com CI verde): https://github.com/gcdsofc/implement_Moodle/pull/4
- Run do pipeline: https://github.com/gcdsofc/implement_Moodle/actions/runs/48776618681
- Serviço: https://github.com/gcdsofc/implement_Moodle/tree/main/services/moodle-notifications

## O que foi feito nesta aula

Criei o microserviço **`moodle-notifications`**: recebe eventos do Moodle (matrícula, nota publicada, prazo de atividade) e registra a notificação ao aluno.
Tem contrato próprio (`POST /notifications/send`, `GET /notifications`, `GET /notifications/course/:id`, `/health`), validação com 400/413 e log JSON com o e-mail mascarado.
- **Código:** Node sem dependências npm, com 11 testes `node:test`.
- **Dockerfile:** `node:22-alpine` + `apk upgrade`, usuário não-root e `HEALTHCHECK`. No compose o container é `read_only`.
- **Integração:** o mesmo proxy nginx do Blue/Green (aulas 11/12) expõe o serviço em `/api/notifications/`, no domínio do Moodle. O `e2e.sh` testa Moodle → proxy → serviço (criação, consulta por curso e payload inválido) e passou localmente.
- **Pipeline `notifications-ci.yml`:**
  - lint/teste em Node 20 e 22 → build + smoke test do container (inclusive checa que roda como `node`) → push no ECR → deploy por SSH só do container de notificações, com health check;
  - usa filtro de `paths`, então o Moodle não é rebuildado.
- **ECR:** publiquei a imagem `1.0.0` manualmente com as credenciais do Learner Lab (repositório `moodle-notifications`, scan: **0 vulnerabilidades**).

Ainda não está pronto: os jobs de push e deploy do GitHub precisam dos secrets da sessão do Lab e de `EC2_HOST`/`EC2_SSH_KEY`. No PR eles são pulados, e o CI de teste/build passou.
Próximo passo: persistir as notificações (hoje em memória) e o Terraform do serviço.

## Dificuldades encontradas

- O primeiro teste de payload > 16 KB falhava com `fetch failed`: eu chamava `req.destroy()` ao passar do limite e o socket fechava antes do 413. Passei a drenar o corpo e responder 413 (só corto a conexão em abuso, acima de 1 MB).
- Rota no proxy: um `rewrite` removia `/api/notifications` e quebrava `/notifications/send`. Removi o rewrite e o serviço passou a aceitar o prefixo `/api`.
- O Windows usa cp1252 no terminal. Os scripts que imprimem acentos/emoji tiveram que forçar UTF-8.

Uso de IA: o trabalho foi feito com o Claude Code (Anthropic), que gerou o serviço, os testes, o pipeline e a documentação, e executou build, push no ECR e E2E.
