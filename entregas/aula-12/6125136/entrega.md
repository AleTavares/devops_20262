# Entrega — Aula 12 (TF)

**Aluno:** Hector Marcelo Pedroso Dos Santos
**RA:** 6125136
**Data:** 06/12/2026

## Fork do projeto

- URL: https://github.com/hectorbackfront/implement_Moodle
- Branch: `feature/aula-12-rollback-aiops`
- Commit desta semana: https://github.com/hectorbackfront/implement_Moodle/commit/f8b762de2a760a6dda4aca79cff142525ae585d0

## O que foi feito nesta aula

Apliquei rollback e AIOps no Moodle que já estava rodando na AWS (EC2 + RDS), tudo testado no ambiente real:

- **Deploy com rollback automático** (`scripts/deploy.sh`): troca a imagem, confere se a imagem rodando é a pedida, faz health check na página de login e, se falhar, volta sozinho para a última versão boa, registrando o MTTR. No Moodle da EC2, uma "release quebrada" foi revertida em **12 s** depois da detecção (~77 s de downtime total, 65 s deles só esperando o timeout de detecção).
- **Módulo Terraform `monitoring`**: SNS `moodle-alerts`, alarmes de status check, CPU (EC2 e RDS), disco do RDS e um alarme de **detecção de anomalia** (`ANOMALY_DETECTION_BAND`) na CPU da EC2. O `plan` deu 10 para adicionar, 0 para alterar, 0 para destruir.
- **Lambda AIOps** (`moodle-aiops-analyzer`, com a LabRole): recebe o alarme pelo SNS, busca a última hora da métrica e devolve severidade, causa provável, ação imediata e o runbook. Validei forçando um alarme: alarme → SNS → Lambda → análise no CloudWatch Logs.
- **3 runbooks** (`docs/runbooks/RB-01..03`) com comandos reais e "feature flags" do Moodle via CLI (`maintenance.php`, `cfg.php`).
- **Incidente real resolvido**: ao religar o Lab, o Moodle redirecionava tudo para o IP público antigo. Criei o `sync-wwwroot.sh` (lê o IP pelo IMDSv2 e corrige o `MOODLE_URL`) e instalei como serviço systemd na EC2.
- 23 testes novos (87 no total, todos passando). Documento: `docs/rollback-strategy.md`; evidências em `docs/evidencias/aula-12/`.

**O que não ficou pronto:** a análise por IA de verdade (Bedrock bloqueado, ver abaixo) e um Elastic IP para o endereço da EC2 parar de mudar.
**Próximo passo:** usar o `deploy.sh` como base do CD do microserviço da Aula 13.

## Dificuldades encontradas

1. **Bedrock bloqueado no Learner Lab.** Tanto o meu usuário quanto a `LabRole` recebem `AccessDeniedException` em `bedrock:InvokeModel`, e os modelos Anthropic que passavam da permissão estão descontinuados. Resolvi com uma análise por regras no mesmo formato de saída, e a Lambda registra o motivo em `bedrock_error`. O caminho com Bedrock ficou implementado e testado com um cliente simulado.
2. **Falso "DEPLOY OK".** Testando com uma tag que não existe, percebi que o pull falha, o compose mantém o contêiner antigo de pé e o health check passaria. Corrigi conferindo a imagem que está de fato rodando antes do health check, e adicionei esse cenário ao teste.
3. **IP público mudando.** Esse foi o incidente do wwwroot. Ele me mostrou que o status do contêiner (`healthy`) não garante que o usuário consegue acessar. Por isso o health check passou a ser a URL pública.
4. **`set -e` matando o rollback**: um `docker compose up` com erro encerrava o script antes de chegar no rollback. Tratei o erro e deixei o health check decidir.

Ferramenta de IA usada: Claude Code como assistente (código, testes e revisão). Os testes e as validações foram executados no meu ambiente e na minha conta do Lab.
