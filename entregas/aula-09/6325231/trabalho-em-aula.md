# Trabalho em Aula — Aula 09: Tagging e AI Review

**Aluno:** Andreyh Rodrigues de Souza
**RA:** 6325231
**Data:** Aula 09 (entregue em 10/12/2026)

## Parte 1 — Estratégia de Tagging

Estratégia proposta: **SHA do commit para rastreabilidade + SemVer para releases**, com tags imutáveis no registry (ECR com `imageTagMutability = IMMUTABLE` para tags `sha-*` e semver).

| Evento | Tag sugerida | Justificativa |
|--------|-------------|---------------|
| Push para `main` | `sha-<7 chars>` (ex.: `sha-1d6ddae`) + `main` (móvel) | Com 5–10 commits por dia, cada build precisa de uma tag única e imutável que aponte para o commit exato: o QA testa essa versão, e o rollback volta para uma tag conhecida. A tag `main` só indica "o último build da main" para ambientes de teste |
| Push para `develop` | `dev-sha-<7 chars>` + `develop` (móvel) | Separa claramente os builds de integração dos da main; o prefixo evita confundir com candidatos a release |
| Git tag `v1.2.3` | `1.2.3` + `1.2` + `1` (e `latest`, se for o release estável mais novo) | É a versão oficial do release quinzenal. `1.2.3` é imutável e vai para produção; `1.2`/`1` permitem a consumidores acompanhar patches; o mesmo digest do `sha-*` já testado é retagueado, sem rebuild |
| Pull Request | `pr-<número>-sha-<7 chars>` (ou nem publicar no registry, só build local) | Permite testar o PR num ambiente efêmero sem poluir as tags oficiais; a lifecycle policy apaga essas imagens após poucos dias |

- **Tags que NUNCA devem ir para produção (e por quê):**
  - **`latest`:** é móvel. Aponta para a imagem que foi publicada por último, não necessariamente a testada. Dois servidores podem rodar versões diferentes com a "mesma" tag, e o rollback para `latest` é impossível (ela é a versão com problema).
  - **`main`/`develop`:** também são móveis e representam builds não liberados.
  - **`pr-*` e `dev-*`:** código não revisado ou não mergeado.
  - **Qualquer tag sem release aprovado** (`test`, `temp`, `debug`).
  - Em produção, o certo é usar uma tag imutável (`1.2.3` ou `sha-*`), de preferência fixando também o **digest** (`@sha256:...`).

## Parte 2 — O que a IA deve revisar em um PR

| # | O que verificar | Severidade | Humano também revisa? |
|:-:|----------------|:----------:|:--------------------:|
| 1 | Secrets hardcoded (senhas, tokens, chaves AWS, chaves privadas) | CRITICAL | Sim |
| 2 | SQL/command injection: concatenação de input do usuário em queries, `exec`, `eval` | CRITICAL | Sim |
| 3 | Permissões excessivas: IAM `"Action": "*"`, SG com 22/5432 para `0.0.0.0/0`, `permissions: write-all` em workflows | CRITICAL | Sim |
| 4 | Dockerfile inseguro: `USER root`, imagem `:latest`, `ADD` de URL, secrets em `ENV`/`ARG` | WARNING | Sim |
| 5 | Dependências novas com vulnerabilidade conhecida ou não fixadas no lock file | WARNING | Sim |
| 6 | Tratamento de erros: `catch` vazio, promises sem `await`/`catch`, stack trace devolvido ao cliente | WARNING | Não (amostragem) |
| 7 | Performance: queries N+1 dentro de loops, loops sem limite, leitura de arquivo inteiro em memória | WARNING | Sim |
| 8 | `console.log`/código de debug esquecido e dados pessoais em logs (LGPD) | INFO (WARNING com dados pessoais) | Não |
| 9 | Qualidade: funções longas ou complexas demais, código duplicado, nomes fora do padrão do projeto | INFO | Não |
| 10 | Testes e documentação: mudança de lógica sem teste correspondente; endpoint novo sem atualizar README/JSDoc | INFO | Sim |

Política do gate: **CRITICAL bloqueia o merge**; WARNING aparece no comentário e exige justificativa; INFO é só sugestão. O comentário é atualizado a cada push, sem gerar spam no PR.

### Discussão
- **Itens em que a IA é melhor que humanos:** checklists longos e repetitivos aplicados em **todo** PR sem cansaço: busca de secrets e padrões perigosos (`eval`, `0.0.0.0/0`, `:latest`), `console.log` esquecido, convenções de nome, dependências desatualizadas. Ela não "pula" itens num PR de 2 mil linhas na sexta-feira à tarde e responde em segundos.
- **Itens que só humanos revisam bem:**
  - se a mudança resolve o problema de negócio certo;
  - regras de domínio (ex.: um pedido pode ser cancelado depois de faturado?);
  - decisões de arquitetura e trade-offs (custo × complexidade);
  - impacto em outros times e na experiência do usuário;
  - se o teste testa o comportamento certo, e não só se ele existe;
  - contexto histórico ("já tentamos isso e deu problema").
- **Cenário em que eu NÃO confiaria na IA:**
  - código com contexto que ela não vê: uma "senha" que na verdade é um placeholder de teste (falso positivo), ou uma falha de autorização que depende de outro arquivo fora do diff (falso negativo);
  - mudanças críticas de segurança, criptografia ou pagamento, em que um "aprovado" da IA não pode substituir um especialista;
  - quando a regra é por heurística/regex: no meu AI review (TF da aula 09), `dbPassword` passou sem ser detectado e `js-tokens` foi acusado como segredo até eu ajustar as regras.

  A IA é a primeira linha, não a última: o humano continua responsável pelo merge.
