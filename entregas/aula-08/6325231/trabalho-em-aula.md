# Trabalho em Aula — Aula 08: GitHub Actions e CI Pipelines

**Aluno:** Andreyh Rodrigues de Souza
**RA:** 6325231
**Data:** Aula 08 (entregue em 10/12/2026)

## Parte 1 — Design de Pipeline CI

### Estágios do pipeline (em ordem)

| Estágio | O que verifica | Obrigatório? | Tempo estimado |
|---------|---------------|:------------:|:-------------:|
| 1. Checkout + install | `actions/checkout` e `npm ci` com cache: o `package-lock.json` é respeitado e as dependências instalam | Sim | ~30 s |
| 2. Lint | ESLint (`--max-warnings=0`) e formatação: erros de sintaxe, variáveis não usadas, padrões do time | Sim | ~20 s |
| 3. Testes | `npm test` com cobertura (Jest); matriz Node 18/20; cobertura mínima (ex.: 70%) | Sim | ~1 min |
| 4. Segurança | `npm audit --omit=dev --audit-level=high` e secret scanning (gitleaks) | Sim para HIGH/CRITICAL; aviso para o resto | ~30 s |
| 5. Build da imagem | `docker build` do multi-stage: o Dockerfile constrói | Sim | ~1–2 min |
| 6. Smoke test | Sobe o container e chama `GET /health` (espera HTTP 200) | Sim | ~30 s |
| 7. Scan da imagem | Trivy/ECR scan: vulnerabilidades do SO e das libs | Informativo no início, depois bloqueia CRITICAL | ~1 min |

Total: ~5 min, contra os 32 minutos do deploy manual atual, e com verificação de verdade.

```
[push/PR] → [install] → [lint] ─┬─→ [test 18/20] ─┬─→ [build imagem] → [smoke /health] → [scan] → ✅ check verde
                │          │    └─→ [npm audit]  ─┘         │                 │             │
            falha →     falha →     falha →                falha →          falha →     CRITICAL →
            ❌ para     ❌ para     ❌ para e anota          ❌ para          ❌ para      ❌ (senão ⚠️ aviso)
            tudo        tudo        o PR com o erro
```

Lint e testes rodam em paralelo, para ter feedback mais rápido. O build só roda se os dois passarem (`needs:`), para não gastar minutos de CI em código quebrado.

### Respostas
- **O pipeline deve rodar em:** **ambos**. Em `pull_request` para validar antes do merge (o objetivo principal: impedir que código quebrado entre) e em `push` para `main` para confirmar o resultado após o merge e gerar o artefato/imagem oficial. Também com `workflow_dispatch`, para rodar manualmente. Usar `concurrency` para cancelar execuções antigas do mesmo PR.
- **Um PR deve ser bloqueado quando:** qualquer estágio obrigatório falhar: lint com erro, teste falhando ou cobertura abaixo do mínimo, vulnerabilidade HIGH/CRITICAL, build ou smoke test quebrado. Também quando não tiver a aprovação de pelo menos 1 revisor ou estiver desatualizado com a `main`. Isso é configurado em **branch protection** (required status checks + required reviews), senão o check vermelho é só decorativo.
- **Como o time fica sabendo que quebrou:**
  - status vermelho no PR e no commit;
  - e-mail ou notificação do GitHub para o autor;
  - comentário automático no PR com o resumo da falha;
  - badge do workflow no README;
  - opcionalmente, mensagem no Slack/Teams quando a `main` quebra (`if: failure()`).

## Parte 2 — Análise de Segurança de Credenciais

### Cenário 1 — O `.env` esquecido
- **O que aconteceu:** não havia `.env` no `.gitignore`, e o `git add .` incluiu tudo. O commit de deleção só remove o arquivo das **próximas** versões: as credenciais continuam no histórico (`git log -p`, `git show <commit>`), em forks e clones feitos nessas 2 horas. Bots varrem o GitHub público em segundos atrás de chaves AWS, então **não estão seguras**.
- **Impacto:** com as access keys, o atacante age como o desenvolvedor na AWS, com todas as permissões dele. Pode:
  - subir dezenas de instâncias para minerar criptomoedas (contas de milhares de dólares em horas);
  - ler e baixar dados de buckets S3 (vazamento de dados de clientes, LGPD);
  - apagar recursos e backups;
  - criar usuários IAM para manter acesso.
- **Como prevenir:**
  - `.env` no `.gitignore` desde o primeiro commit, com `.env.example` versionado;
  - hook de pre-commit com gitleaks/git-secrets, que barra o commit antes de sair da máquina;
  - **push protection** do GitHub secret scanning, que bloqueia o push;
  - não usar access keys de longa duração: SSO, credenciais temporárias e OIDC no CI.
  - Combinadas, essas medidas eliminam o cenário. A medida "100%" é **não existir chave permanente para vazar**.
- **Como detectar:**
  - alerta do GitHub secret scanning (a AWS é parceira e recebe o aviso);
  - e-mail da AWS informando chave exposta;
  - CloudTrail com chamadas de IPs ou regiões estranhas;
  - GuardDuty;
  - alerta de billing/budget com gasto anormal.
  - **Resposta:** revogar ou rotacionar a chave **imediatamente** na IAM (apagar do código não basta), revisar o CloudTrail e limpar o histórico com `git filter-repo`/BFG.

### Cenário 2 — O workflow indiscreto
- **O que aconteceu:** um step de debug imprime secrets nos logs. O GitHub substitui o valor **exato** por `***`, mas isso é só uma rede de segurança, não uma garantia.
- **Impacto:** quem tem acesso aos logs do Actions (colaboradores, ou qualquer pessoa em repositório público) pode recuperar o segredo, se a máscara for contornada. Situações que escapam da máscara:
  - `echo $SECRET | base64`, `rev`, inserir espaços ou caracteres entre as letras, imprimir substrings ou caractere por caractere;
  - segredos estruturados (JSON) em que só partes aparecem;
  - valores derivados (uma URL de conexão montada com a senha);
  - ferramentas de terceiros que gravam o valor em arquivos de log ou artefatos (artefatos **não** são mascarados).
- **Como prevenir:**
  - **nunca** dar `echo` em secrets, nem mascarados: proibir isso em code review e no linter de workflows;
  - passar secrets só via `env:` para os comandos que precisam;
  - debug com `ACTIONS_STEP_DEBUG` sem segredos, imprimindo apenas se a variável está definida (`[ -n "$DB_PASS" ] && echo "DB_PASS definido"`);
  - `::add-mask::` para valores derivados;
  - permissões mínimas e environments com secrets separados por ambiente.
- **Como detectar:**
  - revisão obrigatória de mudanças em `.github/workflows/` (CODEOWNERS);
  - busca por `echo.*secrets\.` no PR, por exemplo pelo AI review / quality gate;
  - auditoria de logs;
  - se aconteceu, tratar o segredo como vazado e **rotacioná-lo**.

### Cenário 3 — O PR do fork
- **O que aconteceu:** um contribuidor externo alterou o workflow no próprio PR para mandar os secrets para um servidor dele (exfiltração).
- **Impacto:** se funcionasse, o atacante teria as chaves AWS da empresa. Mas, no evento `pull_request` vindo de **fork**, o GitHub **não passa secrets** (exceto o `GITHUB_TOKEN`, que fica **somente leitura**). O `curl` enviaria valores vazios. É uma proteção de design.
- **Como o atacante tentaria contornar:**
  - explorar workflows com `pull_request_target` ou `workflow_run`, que rodam com secrets e permissões do repositório base. Se esses workflows fizerem checkout e executarem o código do PR (`ref: ${{ github.event.pull_request.head.sha }}`), o código malicioso roda com acesso aos segredos;
  - injeção de script via títulos, branches ou corpo de PR interpolados com `${{ }}` dentro de `run:`;
  - envenenar o cache de dependências;
  - um PR "inofensivo" que, depois de mergeado, passa a ter acesso.
- **Como prevenir:**
  - exigir **aprovação manual** para workflows de contribuidores de primeira vez ou externos (configuração do repositório);
  - evitar `pull_request_target` com checkout do código do PR;
  - `permissions:` mínimas no workflow;
  - secrets em **environments** com revisores obrigatórios;
  - OIDC com role restrita à branch `main`, em vez de chaves;
  - actions de terceiros fixadas por SHA;
  - CODEOWNERS em `.github/workflows/`.
- **Como detectar:**
  - revisar todo diff em `.github/workflows/` antes de aprovar a execução;
  - alertas de egress (ferramentas como StepSecurity Harden-Runner bloqueiam e registram `curl` para domínios desconhecidos);
  - CloudTrail com uso das credenciais fora dos IPs esperados.
