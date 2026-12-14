# Entrega — Aula 14 (TF)

**Aluno:** Gabriel Carneiro da Silva
**RA:** 6325300
**Data:** 11/12/2026

## Fork do projeto

- URL: https://github.com/gcdsofc/implement_Moodle
- Commit desta semana: https://github.com/gcdsofc/implement_Moodle/commit/95d33ece261247cfee0a24dd24b60c42a1cf6205
- PR aprovado pela governança: https://github.com/gcdsofc/implement_Moodle/pull/5 (run https://github.com/gcdsofc/implement_Moodle/actions/runs/48777732156)
- PR de demonstração bloqueado: https://github.com/gcdsofc/implement_Moodle/pull/6 (run https://github.com/gcdsofc/implement_Moodle/actions/runs/48777847213)
- Documentação: https://github.com/gcdsofc/implement_Moodle/blob/main/docs/chaos-engineering.md

## O que foi feito nesta aula

**Chaos engineering:** criei o `scripts/chaos/chaos.sh` com 3 experimentos no ambiente local do Moodle. Cada um segue estado estável → hipótese → injeção → observação → RTO medido, e aborta se o sistema já estiver instável.
1. Crash do Apache do Moodle ativo: voltou em **4 s** pela restart policy.
2. Crash do microserviço de notificações: o Moodle não foi afetado e o serviço voltou em **3 s**.
3. PostgreSQL fora por 30 s: o health check HTTP do Moodle continuou **200** (falso saudável). Só o health check profundo que criei (conexão Moodle → PostgreSQL) detectou a falha. A recuperação levou 6 s após o banco voltar.

**Governança:**
- `CODEOWNERS`, template de PR (com checklist e plano de rollback), `CONTRIBUTING.md` com Conventional Commits e `docs/tech-debt.md` (8 itens priorizados por impacto × probabilidade, vários vindos dos próprios experimentos).
- Workflow `pr-governance.yml` que funciona como agente de revisão por regras:
  - valida título, descrição, arquivos proibidos (`.env`, `.tfstate`, chaves), padrões de segredo, tamanho e mudanças em Terraform;
  - comenta no PR e falha se houver erro.
- O PR real passou. O PR de demonstração (título "atualiza coisas" + `.env` falso) foi bloqueado com 2 erros e fechado sem merge.

Ainda não está pronto: ativar a branch protection exigindo o check "Governança do PR" (o comando está no doc). Também falta usar o health profundo no ALB e no `auto-rollback.sh` (débito TD-01).

## Dificuldades encontradas

- **O experimento 3 não saiu como eu esperava:** achei que o Moodle ia dar erro com o banco fora, mas ele seguiu respondendo 200.
  - Investigando, vi que o Moodle de teste não concluiu a instalação, então as páginas vêm do instalador, que não consulta o banco.
  - Isso mostrou o problema real: o health check só verifica se o Apache respondeu e é cego para as dependências.
  - Criei o health profundo, rodei o experimento de novo (as duas rodadas estão na evidência) e registrei como débito de prioridade alta.
- **Matar o processo para simular crash:** `docker kill` conta como parada manual e a restart policy não age. Usei `kill -TERM 1` dentro do container para simular o processo morrendo sozinho.
- **Agente Bedrock:** o Learner Lab nega `bedrock:InvokeModel` para a role `voclabs`. Implementei o agente como regras no GitHub Actions e documentei onde entraria a chamada ao Bedrock.

Uso de IA: o trabalho foi feito com o Claude Code (Anthropic), que gerou os scripts, workflows e documentação e executou os experimentos.
