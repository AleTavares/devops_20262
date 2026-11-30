# Entrega — Aula 09: Docker Registry e IA no CI/CD

**Aluno:** Eloísa Brandão  
**RA:** 2325096  
**Data:** 30/11/2026

## Repositório

- URL: https://github.com/brandelas/unifaat-devops-portfolio
- Implementação da Aula 09: https://github.com/brandelas/unifaat-devops-portfolio/tree/main/aula-09
- Commit da aplicação publicada: `f5121b9` (tag Git [`v1.0.0`](https://github.com/brandelas/unifaat-devops-portfolio/tree/v1.0.0))

## Evidências

- [x] Script `ecr-push.sh` publicando no **Amazon ECR** com tags (sha, latest, semver) — [`ecr-push-ok.png`](https://github.com/brandelas/unifaat-devops-portfolio/blob/main/aula-09/screenshots/ecr-push-ok.png)
- [x] Repositório ECR `technova-api` criado no Learner Lab (`us-east-1`) — [`ecr-console.png`](https://github.com/brandelas/unifaat-devops-portfolio/blob/main/aula-09/screenshots/ecr-console.png)
- [x] Pull da imagem a partir do ECR funcionando (rollback por tag) — validado em 22/10/2026 (seção 2)
- [x] Workflow de AI Review disparando em PRs — [PR #4](https://github.com/brandelas/unifaat-devops-portfolio/pull/4), [execução](https://github.com/brandelas/unifaat-devops-portfolio/actions/runs/46523078273), [`ai-review-comment.png`](https://github.com/brandelas/unifaat-devops-portfolio/blob/main/aula-09/screenshots/ai-review-comment.png)
- [x] Quality gate (CRITICAL bloqueia o PR) — [PR #5](https://github.com/brandelas/unifaat-devops-portfolio/pull/5), [`quality-gate-block.png`](https://github.com/brandelas/unifaat-devops-portfolio/blob/main/aula-09/screenshots/quality-gate-block.png)
- [x] `ia-cicd-analise.md` preenchido — [link](https://github.com/brandelas/unifaat-devops-portfolio/blob/main/aula-09/ia-cicd-analise.md)
- [x] Screenshots (console ECR com as tags, AI review, execução do `ecr-push.sh`, gate bloqueando) — [`aula-09/screenshots/`](https://github.com/brandelas/unifaat-devops-portfolio/tree/main/aula-09/screenshots)

## Evidência do Pipeline Rodando

- AI Review no PR #4: https://github.com/brandelas/unifaat-devops-portfolio/pull/4 (0 CRITICAL, 3 WARNING, 6 checks aprovados)
- Quality gate bloqueando no PR #5: https://github.com/brandelas/unifaat-devops-portfolio/pull/5 (1 CRITICAL, checks reprovados, fechado sem merge)
- Capturas: https://github.com/brandelas/unifaat-devops-portfolio/tree/main/aula-09/screenshots

## 1. Validações locais

- [x] Testes automatizados da API: 9 testes passaram.
- [x] Imagem Docker `technova-api:aula09` construída localmente.
- [x] Contêiner executado localmente, com a porta 3001 do host mapeada para a porta 3000 do contêiner.
- [x] Endpoint `/health` respondeu com status `ok`.
- [x] Endpoint `/api/orders` retornou os pedidos de exemplo.
- [x] AI Review local: cinco padrões obrigatórios detectados, severidades CRITICAL/WARNING verificadas e diff limpo sem achados.
- [x] Proteção do `ecr-push.sh`: recusa publicar quando a árvore Git está suja.

## 2. Amazon ECR

O script `aula-09/ecr-push.sh` garante o repositório, autentica pelo AWS CLI, faz o build multi-stage e publica as tags `sha-<commit>`, `latest` e, quando o commit tem uma tag Git `vX.Y.Z`, as tags semânticas.

**Primeira publicação (22/10/2026, Learner Lab, `us-east-1`):**

- [x] Repositório `technova-api` criado e tags `sha-f5121b9`, `latest`, `1.0.0`, `1.0` e `1` publicadas.
- [x] Pull e execução das imagens pelas tags SHA e `1.0.0`; `/health` respondeu `ok` e `/api/orders` retornou três pedidos.
- [x] Pull de uma tag SHA anterior, validando a recuperação de uma versão específica para rollback.

**Republicação (30/11/2026):** o Learner Lab havia sido reiniciado e o repositório ECR não existia mais. Executei o `ecr-push.sh` novamente num worktree limpo na tag `v1.0.0` (mesmo commit `f5121b9`). O script recriou o repositório e publicou as cinco tags, que o console mostra associadas à mesma imagem. Como a imagem foi construída de novo, o digest é diferente do registrado em outubro. O pull e a execução não foram repetidos nessa data.

O workflow manual `build-push-ecr.yml` (publicação pelo GitHub Actions) não foi executado; a publicação foi feita pelo script local, que é o fluxo principal do laboratório.

## 3. Revisão automatizada no CI/CD

O workflow `ai-review.yml` coleta o diff do PR e aplica regras heurísticas para identificar possíveis credenciais expostas, uso de `eval()`, padrões de injeção, logs de depuração e blocos `catch` vazios. Achados `CRITICAL` reprovam o quality gate; `WARNING` e `INFO`, isoladamente, não reprovam. A solução é baseada em regras locais e não chama um modelo de linguagem externo; falsos positivos e falsos negativos são possíveis.

- [x] **PR #4** (integração da Aula 09 à `main`): o workflow comentou 3 achados `WARNING` (`console.log`) e 0 `CRITICAL`; os 6 checks passaram.
- [x] **PR #5** (demonstração com um `eval` de valor fictício): 1 `CRITICAL`, checks reprovados e mensagem de bloqueio no comentário. O PR foi fechado sem merge e a branch foi apagada.

**Falso positivo encontrado:** antes de abrir o PR #4, uma simulação local do workflow mostrou que ele seria bloqueado pela própria regra de detecção de `eval` em `security-scan.js` (o texto da expressão regular continha `eval(`). Reescrevi a regra como `/\be[v]al\s*\(/`, a mesma técnica já usada em `ai-review.js`. A detecção de `eval(` real continua funcionando, e os 16 testes dos scripts passaram.

## 4. Limitações

A API reutilizada da Aula 08 mantém os pedidos em memória; os dados de exemplo são reinicializados quando o processo reinicia.

A revisão automatizada não garante ausência de vulnerabilidades e depende de revisão humana. As credenciais do Learner Lab são temporárias e o laboratório pode ser reiniciado, removendo os recursos criados, como ocorreu com o repositório ECR entre outubro e novembro.
