# Trabalho em Aula — Aula 09: Tagging e AI Review

**Aluno:** Matheus Maciel de Paula
**RA:** 6325065
**Data:** 08/10/2026

## Parte 1 — Estratégia de Tagging

| Evento | Tag sugerida | Justificativa |
|--------|-------------|---------------|
| Push para `main` | `sha-<7 primeiros caracteres do commit>` (ex.: `sha-a1b2c3d`) + `main` | Com 5–10 commits por dia, cada imagem precisa de um identificador **único e imutável**. O SHA liga a imagem exatamente ao commit, então dá para saber o que está rodando e fazer rollback apontando para o SHA anterior. A tag `main` é só um ponteiro móvel para o ambiente de dev/staging. |
| Push para `develop` | `develop-<sha>` (+ `develop` móvel) | Permite ao QA testar uma versão específica de desenvolvimento e reproduzir um bug, sem confundir com imagens da `main`. |
| Git tag `v1.2.3` | `1.2.3`, `1.2` e `1` (SemVer) + o mesmo `sha-<commit>` | Releases oficiais a cada 2 semanas recebem versão semântica legível para negócio e clientes. A `1.2.3` é imutável e é a que vai para produção; o QA homologa exatamente essa tag antes do release. |
| Pull Request | `pr-<número>` (ex.: `pr-42`), opcionalmente `pr-42-<sha>` | Serve para testar o PR em um ambiente efêmero ou de preview. Fica claro que é uma imagem não revisada e pode ser apagada por política de lifecycle quando o PR fecha. |

- **Tags que NUNCA devem ir para produção (e por quê):**
  - **`latest`:** é mutável. Cada build sobrescreve, então hoje e amanhã ela aponta para imagens diferentes, não se sabe qual versão está rodando, um restart da máquina puxa outra versão sem ninguém pedir e o rollback fica impossível de garantir.
  - **`develop`, `main` (ponteiros móveis) e `develop-*`:** também mudam a cada push e contêm código que ainda não foi homologado como release.
  - **`pr-*`:** código não revisado nem aprovado; pode conter qualquer coisa, inclusive código de um fork.
  - **Tags manuais como `test`, `fix`, `final`, `teste-joao`:** sem rastreabilidade nenhuma.

  Em produção só entram tags **imutáveis e rastreáveis**: SemVer (`1.2.3`) ou `sha-<commit>`, de preferência com o ECR configurado com *tag immutability* ligado.

## Parte 2 — O que a IA deve revisar em um PR

| # | O que verificar | Severidade | Humano também revisa? |
|:-:|----------------|:----------:|:--------------------:|
| 1 | Secrets hardcoded (chaves AWS, senhas, tokens, `.env` commitado) | CRITICAL | Sim |
| 2 | SQL injection / concatenação de input do usuário em queries (usar queries parametrizadas no `pg`) | CRITICAL | Sim |
| 3 | Permissões excessivas em IaC (IAM com `"*"`, SG com 22/5432 abertos para `0.0.0.0/0`, bucket público) | CRITICAL | Sim |
| 4 | Dependências novas com vulnerabilidade conhecida ou licença incompatível | HIGH | Sim |
| 5 | Falta de validação de entrada e de tratamento de erro (promise sem `catch`, erro 500 vazando stack trace) | HIGH | Sim |
| 6 | Problemas de performance: query N+1, consulta dentro de loop, falta de paginação, loop sem condição de parada | MEDIUM | Sim |
| 7 | Código novo sem teste ou testes que não testam nada (sem `expect`) | MEDIUM | Sim |
| 8 | Dockerfile fora do padrão (rodando como root, imagem `latest`, sem multi-stage, sem `HEALTHCHECK`) | MEDIUM | Não (só se a IA apontar algo) |
| 9 | Code smells: função muito longa, complexidade alta, código duplicado, código morto ou `console.log` esquecido | LOW | Não |
| 10 | Padrões do time: nomes de variáveis/arquivos, Conventional Commits no título do PR, README/JSDoc atualizados quando a API muda | LOW | Não |

### Discussão
- **Itens em que a IA é melhor que humanos:** os repetitivos e de checklist: achar secrets e padrões perigosos em todos os arquivos, conferir convenções de nome, formato e estilo, apontar dependências vulneráveis, lembrar de teste, docs e healthcheck. A IA não se cansa, não pula arquivo no PR de 800 linhas e revisa em segundos, a qualquer hora.
- **Itens que só humanos revisam bem:** **regra de negócio** (o desconto de cupom está certo? o frete faz sentido?), **decisões de arquitetura** (vale criar um microserviço? essa tabela deveria existir?), trade-offs de custo e prazo, impacto em outros times, UX e se a mudança resolve o problema que o ticket pediu.
- **Cenário em que eu NÃO confiaria na IA:** em código com contexto que ela não enxerga: o módulo de pagamento, que depende de regras de contrato com o gateway, ou uma migração de banco que pode apagar dados. A IA pode dizer "LGTM" com confiança e estar errada, ou gerar muitos **falsos positivos**, e o time passa a ignorar os alertas. Também não confio nela para aprovar sozinha mudanças de segurança e IAM. A IA é a primeira camada de revisão, e o merge continua dependendo de aprovação humana.
