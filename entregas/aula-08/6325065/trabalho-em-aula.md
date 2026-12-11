# Trabalho em Aula — Aula 08: GitHub Actions e CI Pipelines

**Aluno:** Matheus Maciel de Paula
**RA:** 6325065
**Data:** 01/10/2026

## Parte 1 — Design de Pipeline CI

### Estágios do pipeline (em ordem)
| Estágio | O que verifica | Obrigatório? | Tempo estimado |
|---------|---------------|:------------:|:-------------:|
| 1. Checkout + setup Node 20 | Baixa o código do commit/PR e instala a versão fixa do Node (com cache de dependências) | Sim | ~15 s |
| 2. Install (`npm ci`) | Instala exatamente o que está no `package-lock.json`; falha se o lock estiver inconsistente | Sim | ~20–30 s |
| 3. Secret scan (gitleaks) | Procura chaves AWS, senhas e tokens commitados no código | Sim | ~10 s |
| 4. Lint (ESLint) | Padrão de código, variáveis não usadas, erros de sintaxe | Sim | ~15 s |
| 5. Testes unitários (`npm test` + cobertura) | Rotas, models e regras de negócio; cobertura mínima (ex.: 70%) | Sim | ~30–60 s |
| 6. Auditoria de dependências (`npm audit --audit-level=high`) | Vulnerabilidades conhecidas em express, pg e dotenv | Sim para high/critical; aviso para o resto | ~10 s |
| 7. Build da imagem Docker (multi-stage) | Garante que o Dockerfile builda; imagem com tag do SHA | Sim | ~1–2 min |
| 8. Scan da imagem (Trivy) | CVEs na imagem base e nas libs do sistema | Informativo no início, obrigatório para CRITICAL | ~30 s |
| 9. Push da imagem (só na `main`) | Publica no registry apenas o que passou em tudo | Só em push na main | ~30 s |

```
[push / PR] → [checkout+npm ci] → [secret scan] → [lint] → [testes] → [audit] → [docker build] → [trivy] → [push imagem (só main)] → ✅
                    │                  │             │          │          │            │              │
                falha→❌ bloqueia  falha→❌ bloqueia  ❌        ❌     high→❌/low→⚠️     ❌        critical→❌/resto→⚠️
                         (todas as falhas: PR fica vermelho, merge bloqueado, notificação ao autor)
```

Os estágios baratos e rápidos (lint, secret scan) vêm primeiro (*fail fast*): o dev recebe o erro em segundos, sem esperar o build da imagem.

### Respostas
- **O pipeline deve rodar em:** **ambos**. Em todo **Pull Request** para a `main`, para barrar o problema antes do merge, e em **push na `main`**, para validar o resultado do merge e gerar a imagem que vai para deploy. Também vale um `workflow_dispatch` para rodar manualmente.
- **Um PR deve ser bloqueado quando:** qualquer estágio obrigatório falhar (lint, testes, build, secret scan, vulnerabilidade high/critical), quando a cobertura cair abaixo do mínimo, quando não houver pelo menos 1 aprovação de revisor ou quando a branch estiver desatualizada com a `main`. Isso se configura com **branch protection** e **required status checks**.
- **Como o time fica sabendo que quebrou:** o check fica vermelho no PR, com link para o log do step que falhou; o GitHub manda e-mail ou notificação para o autor do commit; o badge de status no README fica vermelho; e opcionalmente um step `if: failure()` manda mensagem para o canal do time no Slack/Teams. A regra do time: **main quebrada é prioridade de todos**.

## Parte 2 — Análise de Segurança de Credenciais

### Cenário 1 — O `.env` esquecido
- **O que aconteceu:** o `.env` não estava no `.gitignore` e o dev usou `git add .`, que adiciona tudo. O commit de deleção **não resolve**: o arquivo continua no histórico (`git log -p`, `git show <sha>`), em forks e clones feitos nessas 2 horas. Robôs varrem o GitHub atrás de chaves AWS em minutos.
- **Impacto:** com as access keys, o atacante age na AWS **com as permissões daquele usuário**: sobe instâncias para minerar criptomoeda (conta de milhares de dólares), lê ou apaga buckets S3, copia dados de clientes, cria usuários IAM para manter acesso e apaga recursos.
- **Como prevenir:**
  - `.env` no `.gitignore` desde o primeiro commit, com um `.env.example` sem valores.
  - **Push protection** do GitHub Secret Scanning e/ou hook de pre-commit com `gitleaks`, que **recusam o push** quando há uma chave. É o que impede o cenário de verdade.
  - Evitar `git add .` e revisar `git status` antes de commitar.
  - No app, usar role/credenciais temporárias em vez de access key pessoal.
  - **Resposta ao incidente:** **revogar/rotacionar a chave imediatamente** no IAM; só depois limpar o histórico com `git filter-repo` ou BFG. Limpar o histórico sem revogar não adianta.
- **Como detectar:** alerta do GitHub Secret Scanning (a AWS também é avisada e pode colocar a chave em quarentena), `gitleaks` rodando no CI, AWS GuardDuty/CloudTrail mostrando chamadas de IPs ou regiões estranhos, e alerta de billing com gasto anormal.

### Cenário 2 — O workflow indiscreto
- **O que aconteceu:** um step de debug imprimiu os secrets no log do Actions. O GitHub mascara o valor **exato** com `***`, mas a máscara não é 100% segura.
- **Impacto:** qualquer pessoa com acesso de leitura aos logs (todo mundo, se o repo for público) pode ver um secret que escape da máscara. Também é comum o log ser copiado para tickets ou ferramentas externas. Com DB_PASS e AWS_KEY, o atacante acessa o banco e a conta AWS.
- **Situações que contornam a máscara:** imprimir o secret transformado (`echo $SECRET | base64`, `rev`, inverter, separar caractere por caractere com espaços), imprimir só uma substring, secrets com várias linhas (JSON/chave privada), erro de uma ferramenta que mostra o valor de outra forma, ou enviar o valor para fora (`curl`), onde a máscara não se aplica.
- **Como prevenir:** regra do time de **nunca dar `echo` em secret**, nem mascarado (para debug, `echo "DB_PASS está definido: ${DB_PASS:+sim}"`); revisão obrigatória de mudanças em `.github/workflows/` via **CODEOWNERS**; `permissions:` mínimas no workflow; preferir **OIDC** com a AWS no lugar de access key de longa duração; secrets em **environments** com aprovação.
- **Como detectar:** revisão do PR (step de `echo` com `secrets.` é sinal vermelho), linter de workflow (`actionlint`/`zizmor`) ou grep no CI que falha se encontrar `echo.*secrets\.`, e auditoria periódica dos logs. Se aconteceu, rotacionar os secrets e apagar os logs da execução.

### Cenário 3 — O PR do fork
- **O que aconteceu:** um contribuidor externo alterou o workflow no próprio PR tentando mandar os secrets para um servidor dele.
- **O GitHub passa secrets para PRs de fork?** **Não.** No evento `pull_request` vindo de fork, os secrets chegam vazios e o `GITHUB_TOKEN` é somente leitura. O `curl` enviaria strings vazias.
- **Como o atacante tentaria contornar:** explorando um workflow com **`pull_request_target`** (roda no contexto do repo base **com secrets**) que faça checkout e execute o código do PR (`ref: ${{ github.event.pull_request.head.sha }}`); escondendo o código malicioso em um script de teste ou no `package.json` (`postinstall`) que um workflow privilegiado executa; ou envenenando o cache ou artefatos consumidos depois por um workflow com secrets.
- **Impacto:** se der certo, vazam as chaves AWS (mesmo impacto do cenário 1) e o atacante pode publicar uma imagem ou pacote adulterado (ataque de supply chain).
- **Como prevenir:**
  - Nunca usar `pull_request_target` + checkout do código do PR.
  - Em Settings → Actions, exigir **aprovação manual para rodar workflows de contribuidores externos**.
  - `permissions: contents: read` por padrão.
  - Secrets de deploy apenas em **environments protegidos** (só a `main`, com revisores).
  - CODEOWNERS em `.github/workflows/`.
  - Fixar actions de terceiros por SHA.
- **Como detectar:** revisar todo PR que mexa em `.github/workflows/` ou em scripts de build antes de aprovar a execução; acompanhar no log do Actions chamadas de rede inesperadas (`curl` para domínios externos); monitorar o CloudTrail se algum secret puder ter vazado.
