# Entrega — Aula 14 (TF)

**Aluno:** Hector Marcelo Pedroso Dos Santos
**RA:** 6125136
**Data:** 06/12/2026

## Fork do projeto

- URL: https://github.com/hectorbackfront/implement_Moodle
- Branch: `feature/aula-14-chaos-governance` (criada a partir da branch da Aula 13)
- Commit desta semana: https://github.com/hectorbackfront/implement_Moodle/commit/361ebe4ea44be510a95dab7f864ebb8fcfaa951d

## O que foi feito nesta aula

**Game Day** contra o ambiente real (EC2 + RDS), com o RTO medido do ponto de vista do usuário (`chaos/gameday.sh`, resumo em `docs/chaos-gameday.md`):

| Experimento | Hipótese | Resultado |
|---|---|---|
| E1 `kill -9` no notifier | RTO ≤ 30 s | 2 s, validada |
| E2 `docker kill` no notifier | RTO ≤ 30 s | **não voltou em 60 s, refutada** |
| E3 `kill -9` no Moodle | RTO ≤ 90 s | 5 s, validada |
| E4 notifier fora durante deploy | deploy segue | deploy OK, validada |
| E5 reboot do RDS | RTO ≤ 300 s | 16 s, validada |

O E2 mostrou que `restart: always` não religa contêiner derrubado manualmente. Criei um `watchdog.sh` com timer do systemd e testei localmente.

**Governança**: `CODEOWNERS`, template de PR, `CONTRIBUTING.md` (Conventional Commits, regras de revisão, configuração da branch protection), `docs/tech-debt.md` com 7 dívidas, e o workflow **PR Governance** (valida título e commits e bloqueia state, tfvars, .env e chaves).

**Agente DevOps Guardian** (`agent/`): três action groups (`analyze_pr`, `detect_drift`, `generate_runbook`) com contrato OpenAPI, loop de tool use com o Bedrock (Converse) e workflow que comenta a análise em todo PR. Validado no ambiente real: alterei à mão o tópico SNS, o Guardian detectou o drift (`display_name, tags`) e o `terraform apply` restaurou. O runbook RB-04 (reboot do RDS) foi gerado pelo agente com os dados do Game Day. 28 testes novos (115 no total, todos passando).

**O que não ficou pronto:** instalar o watchdog na EC2 e repetir o E2; ligar a branch protection no GitHub; o experimento de perda total da EC2 (não fiz porque troca o IP da EC2 da prova).
**Próximo passo:** fazer o merge das branches 12 a 14 no `main` via PR, já passando pelo PR Governance e pelo Guardian.

## Dificuldades encontradas

1. **Medição do reboot do RDS.** Na primeira rodada o Moodle "voltou" antes do evento `DB instance restarted` da AWS, e eu achei que a sonda (HTTP 200 + "Moodle") estava dando falso positivo. Endureci a sonda (formulário de login + 3 sucessos seguidos) e repeti tudo. O padrão se manteve: quem atrasa é o evento/status do RDS no painel (ficou `rebooting` mais de 1 minuto depois de o Moodle já ter voltado), não a sonda. Guardei a rodada 1 com a explicação, porque o processo também faz parte do aprendizado.
2. **Bedrock e Bedrock Agents no Lab.** `bedrock:InvokeModel` é negado e o Lab não permite criar a role que um Bedrock Agent exige. Por isso o agente tem o "modo regras": as ferramentas rodam direto e a saída informa o motivo. O loop com o modelo foi testado com um Bedrock simulado.
3. **Hipótese errada no E2**: eu esperava que o restart policy cobrisse qualquer parada. Fui ler o comportamento do Docker e confirmei que `docker kill`/`stop` contam como decisão do operador.
4. **Cuidado com a infra da prova**: todo `terraform plan` foi conferido antes do apply para não destruir nem recriar a EC2/RDS da prova.

Ferramenta de IA usada: Claude Code como assistente (código, testes e revisão). Os experimentos foram executados no meu ambiente e na minha conta do Lab.
