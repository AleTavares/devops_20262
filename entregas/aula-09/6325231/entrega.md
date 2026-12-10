# Entrega — Aula 09: Docker Registry e IA no CI/CD

**Aluno:** Andreyh Rodrigues de Souza
**RA:** 6325231
**Data:** 10/12/2026

## Repositório

- URL: https://github.com/Andreyh117/unifaat-devops-portfolio
- Projeto: https://github.com/Andreyh117/unifaat-devops-portfolio/tree/main/aula-09
- Análise: [`aula-09/ia-cicd-analise.md`](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/aula-09/ia-cicd-analise.md)
- Workflows (na raiz, onde o GitHub Actions os executa): [`ai-review.yml`](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/.github/workflows/ai-review.yml) · [`security-scan.yml`](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/.github/workflows/security-scan.yml)

## Evidências

- [x] Script [`ecr-push.sh`](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/aula-09/ecr-push.sh) publicando no **Amazon ECR** com tags `sha-XXXXXXX`, `latest` e semver (`1.2.1`, `1.2`, `1`) a partir de git tags `v*.*.*`
- [x] Repositório ECR `technova-api` criado no Learner Lab (`us-east-1`), de forma idempotente, com scan on push e lifecycle policy
- [x] Pull da imagem a partir do ECR funcionando: rollback por tag (`1.0.0`) com o `/health` respondendo a versão antiga
- [x] Workflow de AI Review disparando em PRs, com comentário em tabela por severidade, atualizado a cada push
- [x] Quality gate: CRITICAL faz o check falhar, e o check é obrigatório na proteção da `main` (PR #6 fica BLOCKED)
- [x] [`ia-cicd-analise.md`](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/aula-09/ia-cicd-analise.md) preenchido
- [x] Screenshots: console do ECR com as tags, AI review, execução do push e gate bloqueando
- [x] Bônus: lifecycle policy, scan on push com resultado, comentário atualizado sem duplicar, workflow de segurança separado (`npm audit`), 15 padrões detectados e badges no README

## Evidência do Pipeline Rodando

| O quê | Link |
|---|---|
| PR com problemas intencionais: AI review com 4 CRITICAL, check falhando, merge bloqueado | [PR #6](https://github.com/Andreyh117/unifaat-devops-portfolio/pull/6) · [run 48632151968](https://github.com/Andreyh117/unifaat-devops-portfolio/actions/runs/48632151968) |
| PR da aula: AI review aprovado (1 WARNING) e security scan verde | [PR #5](https://github.com/Andreyh117/unifaat-devops-portfolio/pull/5) |
| Saídas reais do ECR (push, rollback e scan) | [`aula-09/evidencias/`](https://github.com/Andreyh117/unifaat-devops-portfolio/tree/main/aula-09/evidencias) |

### Repositório `technova-api` no console do Amazon ECR

![Console ECR](https://raw.githubusercontent.com/Andreyh117/unifaat-devops-portfolio/main/aula-09/screenshots/ecr-console.png)

### Execução do `ecr-push.sh` e rollback por tag

![ecr-push concluído](https://raw.githubusercontent.com/Andreyh117/unifaat-devops-portfolio/main/aula-09/screenshots/ecr-push-ok.png)

### Comentário do AI review no PR

![AI review](https://raw.githubusercontent.com/Andreyh117/unifaat-devops-portfolio/main/aula-09/screenshots/ai-review-comment.png)

### Quality gate bloqueando o PR

![Quality gate](https://raw.githubusercontent.com/Andreyh117/unifaat-devops-portfolio/main/aula-09/screenshots/quality-gate-block.png)

## Destaques

- **O scan on push achou problemas reais:** a imagem `1.1.0` tinha 4 CRITICAL e 27 HIGH, todas em pacotes da base `node:20-alpine` (openssl, zlib, musl e busybox). Com `apk upgrade` no runtime, a `1.2.0` ficou com 0 achados. O `npm audit` também apontou `body-parser < 1.20.9` (HIGH), corrigido na `1.2.1`.
- **`--provenance=false`:** o BuildKit publicava um image index com atestação, que aparecia como imagens `<untagged>` no ECR.
- **Falsos positivos e negativos reais** encontrados ao testar o AI review estão documentados na seção 7 da análise.

## Uso de IA

O código, os workflows, os documentos e as evidências foram produzidos com o Claude Code (Anthropic), a meu pedido. O AI review do pipeline usa regras, porque o Bedrock não está disponível no Learner Lab.
