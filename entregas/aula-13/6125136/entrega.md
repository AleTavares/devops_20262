# Entrega — Aula 13 (TF)

**Aluno:** Hector Marcelo Pedroso Dos Santos
**RA:** 6125136
**Data:** 06/12/2026

## Fork do projeto

- URL: https://github.com/hectorbackfront/implement_Moodle
- Branch: `feature/aula-13-microservico-notifier` (criada a partir da branch da Aula 12)
- Commit desta semana: https://github.com/hectorbackfront/implement_Moodle/commit/63f47b98e1a4bbf84fe8598e09419e53924ab093

## O que foi feito nesta aula

Criei do zero o microserviço **`moodle-notifier`** (`services/moodle-notifier/`), que recebe os eventos operacionais do Moodle e diz se o Moodle está no ar do ponto de vista do usuário:

- **API** (Express): `/health`, `/status` (checa a página de login pública, sem seguir redirect), `POST /events` protegido por token, `GET /events` e `/events/summary` com change failure rate e MTTR médio.
- **Testes**: 29 testes com Jest + Supertest, 97% de cobertura de linhas (o CI exige no mínimo 80%), e ESLint.
- **Container**: Dockerfile multi-stage, roda como usuário `node` (sem root), com `HEALTHCHECK`.
- **CI** (`.github/workflows/notifier-ci.yml`): lint → testes → build + smoke test → push no ECR. No GitHub os três jobs passaram.
- **Terraform**: módulo `registry` com o repositório ECR (tags imutáveis, scan on push, retenção de 10 imagens). `plan`: 2 para adicionar, 0 para destruir.
- **CD** (`scripts/deploy-notifier.sh`): build com tag = SHA do commit, push no ECR e deploy na EC2 reaproveitando o `deploy.sh` da Aula 12 (health check + rollback automático). Na EC2 ele ouve só em `127.0.0.1:3001` e usa ~33 MB de RAM.
- **Integração entre serviços**: o `deploy.sh` e o `sync-wwwroot.sh` agora mandam eventos para o notifier. Na EC2, um redeploy do Moodle gerou `DEPLOY_STARTED` e `DEPLOY_OK` no notifier, e o `/status` viu o Moodle respondendo em 240 ms.
- **Teste E2E** (`scripts/test-e2e-notifier.sh`): deploy bom + deploy quebrado → o notifier registra os 5 eventos, calcula change failure rate de 0.5 e, com o Moodle fora, o `/status` responde 503 sem o `/health` cair. Todos os checks passaram.

**O que não ficou pronto:** os eventos ficam só em memória (um restart apaga o histórico), e a Lambda de AIOps ainda não manda alertas para o notifier (ela roda fora da VPC).
**Próximo passo:** usar o notifier e o deploy no Game Day da Aula 14.

## Dificuldades encontradas

1. **Push no ECR pelo GitHub Actions.** Os secrets AWS do repositório são do Learner Lab e vencem a cada sessão. Fiz o job de push avisar e pular quando as credenciais estão vencidas, em vez de marcar o pipeline inteiro como quebrado. Na execução de hoje ele pulou exatamente por isso; a imagem que está no ECR foi publicada pelo `deploy-notifier.sh`. Para o CI publicar, preciso atualizar os secrets com as credenciais da sessão.
2. **Projeto do Docker Compose no teste E2E**: o `deploy.sh` chamava o compose sem nome de projeto, então ele tentava criar um segundo contêiner na mesma porta. Resolvi fixando `name:` no compose de teste.
3. **Conflito de versões do ESLint** (`@eslint/js` 10 exige `eslint` 10): alinhei as duas versões.
4. **Espaço na EC2**: a t3.micro tem ~900 MB de RAM e já roda o Moodle, por isso o notifier ficou com `mem_limit: 128m` e sem porta pública.

Ferramenta de IA usada: Claude Code como assistente (código, testes e revisão). Os testes e o deploy foram executados no meu ambiente e na minha conta do Lab.
