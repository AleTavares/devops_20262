# Entrega — Aula 14 (TF)

**Aluno:** Eloísa Brandão
**RA:** 2325096
**Data:** 08/12/2026

## Fork do projeto

- URL: https://github.com/brandelas/implement_Moodle
- Commit desta semana: https://github.com/brandelas/implement_Moodle/commit/28cda84f27a9ddc864ba68ef28e8ffb43e7619f9
- Commit de governance da mesma semana: https://github.com/brandelas/implement_Moodle/commit/e78104479dd30ae8d884e16ba04c8d35f228d660

## O que foi feito nesta aula

- **Governance:** adicionei `.github/CODEOWNERS` (Terraform, workflows, Docker, testes e `*.md`), `.github/pull_request_template.md` com checklist do projeto (`terraform fmt -check`/`validate`, `pytest`, `docker compose config` e "nenhum segredo/.env/tfvars/tfstate no diff") e um `CONTRIBUTING.md` com o fluxo branch → PR → revisão e Conventional Commits usando exemplos do próprio histórico.
- **Chaos Engineering:** criei `scripts/chaos-kill-moodle.sh`, que faz `docker kill` no serviço `moodle`, consulta `/login/index.php` a cada 2 s e calcula o RTO, e documentei tudo em [`docs/chaos-experiment.md`](https://github.com/brandelas/implement_Moodle/blob/main/docs/chaos-experiment.md) com print em [`11-chaos-experiment.png`](https://github.com/brandelas/implement_Moodle/blob/main/screenshots/11-chaos-experiment.png).
- **Hipótese:** "o Moodle volta em menos de 30 s pela restart policy `unless-stopped`". Resultado: **refutada**. Falha às 13:06:06; não houve recuperação automática.
- O `docker kill` travou o Docker Desktop/WSL2: foi preciso reiniciar o Docker Desktop e o serviço do WSL. Quando o engine voltou, o `db` subiu sozinho, mas o `moodle` ficou `Exited (255)` com `RestartCount=0`.
- Recuperação manual com `docker compose up -d`: HTTP 200 em **8,0 s** (14:13:30 → 14:13:38). Indisponibilidade total: **67 min 32 s**.
- Os 65 testes do `pytest` continuam passando.
- **Não feito:** a branch protection da `main` não foi configurada no fork e o agente Bedrock (DevOps Guardian) não foi implementado. Também não rodei a variação do experimento que simula um crash do processo principal, por risco de travar o WSL de novo.
- **Próximo passo:** entrega final da prova P2.

## Dificuldades encontradas

A principal dificuldade foi o próprio experimento de chaos. Eu esperava medir alguns segundos de RTO, mas o comando `docker kill` nunca retornou: o processo do Moodle morreu (HTTP 000), porém o Docker continuava mostrando o container como `Up`, e `docker inspect` e `docker info` passaram a travar. O `docker desktop restart` parou o Docker mas ele não voltou, e o log mostrou `Wsl/CommandTimedOut`. O `wsl --shutdown` também travou; só destravou depois de encerrar o `wslservice` em um PowerShell de administrador (o processo `vmmem` da VM antiga nem pôde ser encerrado). Com o engine de volta, descobri a segunda parte do problema: o `unless-stopped` não religou o `moodle`, porque o Docker trata `docker kill` como parada manual. Registrei a hipótese como refutada, medi a recuperação manual separadamente e anotei como próximos passos colocar `timeout` nas chamadas `docker` do script e repetir o teste simulando um crash real do processo.

Outra dificuldade foi de medição: `http://localhost:8080` ficava sem resposta no Windows porque `localhost` resolvia primeiro para IPv6 (`::1`), enquanto `http://127.0.0.1:8080` respondia na hora. Troquei a URL padrão do script para `127.0.0.1` antes de rodar o experimento, senão o RTO medido seria de timeouts do curl e não do Moodle.
