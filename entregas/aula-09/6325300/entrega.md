# Entrega — Aula 09: Docker Registry e IA no CI/CD

**Aluno:** Gabriel Carneiro da Silva
**RA:** 6325300
**Data:** 11/12/2026

## Repositório

- URL: https://github.com/gcdsofc/unifaat-devops-portfolio
- Pasta da aula: https://github.com/gcdsofc/unifaat-devops-portfolio/tree/main/aula-09
- Script de push: https://github.com/gcdsofc/unifaat-devops-portfolio/blob/main/aula-09/ecr-push.sh
- AI review: https://github.com/gcdsofc/unifaat-devops-portfolio/blob/main/.github/workflows/ai-review.yml e https://github.com/gcdsofc/unifaat-devops-portfolio/blob/main/.github/scripts/ai-review.js
- CI com `amazon-ecr-login` (Parte 7): https://github.com/gcdsofc/unifaat-devops-portfolio/blob/main/.github/workflows/ci-aula09.yml
- Análise: https://github.com/gcdsofc/unifaat-devops-portfolio/blob/main/aula-09/ia-cicd-analise.md

## Evidências

- [x] Script `ecr-push.sh` publicando no **Amazon ECR** com tags `sha-XXXXXXX`, `latest` e semver (`1.0.1`, `1.0`, `1`) a partir da git tag `v1.0.1`
- [x] Repositório ECR `technova-api` criado no Learner Lab (`us-east-1`), de forma idempotente, com `scanOnPush`
- [x] Pull da imagem a partir do ECR funcionando (rollback para `1.0.0`: container sobe e `/health` responde)
- [x] Workflow de AI Review disparando em PRs (opened/synchronize/reopened), comentando uma tabela por severidade
- [x] Quality gate: CRITICAL bloqueia o PR (demo no PR #4)
- [x] `ia-cicd-analise.md` preenchido
- [x] Screenshots do AI review, do gate bloqueando e do pipeline verde

### Bônus
- [x] Lifecycle policy no ECR (expira `untagged` em 1 dia e mantém as 20 mais recentes)
- [x] Scan on push habilitado, com resultado usado de verdade: a `1.0.0` tinha **4 CRITICAL / 27 HIGH** (openssl/zlib do Alpine), corrigidos com `apk upgrade` na `1.0.1`, que ficou com **0 achados**
- [x] Comentário do AI review atualizado (não duplicado) em novos pushes
- [x] Badges de status no README
- [x] 16 padrões detectados pelo AI review (7 CRITICAL, 5 WARNING, 4 INFO)

## Evidência do Pipeline Rodando

- ✅ Saída real do `ecr-push.sh` (tags publicadas): https://github.com/gcdsofc/unifaat-devops-portfolio/blob/main/aula-09/evidencias/ecr-push-output.txt
- ✅ Pull/rollback por tag + scan antes/depois + lifecycle: https://github.com/gcdsofc/unifaat-devops-portfolio/blob/main/aula-09/evidencias/ecr-pull-rollback-scan.txt
- 🤖 Comentário do AI review com achados: https://github.com/gcdsofc/unifaat-devops-portfolio/pull/4
- ⛔ Quality gate bloqueando (CRITICAL): https://github.com/gcdsofc/unifaat-devops-portfolio/actions/runs/48767173586
- ✅ AI review aprovado no PR da feature: https://github.com/gcdsofc/unifaat-devops-portfolio/actions/runs/48767068647
- ✅ CI verde na tag `v1.0.1`: https://github.com/gcdsofc/unifaat-devops-portfolio/actions/runs/48767054893

Screenshots:
- [ai-review-comment.png](https://github.com/gcdsofc/unifaat-devops-portfolio/blob/main/aula-09/screenshots/ai-review-comment.png)
- [quality-gate-block.png](https://github.com/gcdsofc/unifaat-devops-portfolio/blob/main/aula-09/screenshots/quality-gate-block.png)
- [ci-pipeline-green.png](https://github.com/gcdsofc/unifaat-devops-portfolio/blob/main/aula-09/screenshots/ci-pipeline-green.png)

## Observações

- O screenshot do **console do ECR** está pendente. No lugar dele, os arquivos de
  `evidencias/` trazem a saída real do AWS CLI (`describe-images`, `describe-image-scan-findings`).
- O push pelo GitHub Actions (`ci-aula09.yml`) só acontece quando os secrets
  `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` e `AWS_SESSION_TOKEN` (credenciais
  temporárias do Lab) estão configurados. Sem eles, o workflow faz lint, test e build
  e apenas avisa. O fluxo principal é o `ecr-push.sh`.
- Foi preciso `docker build --provenance=false`: o Docker Desktop gera um índice OCI com
  atestados, e o scan básico do ECR rejeita esse formato (`UnsupportedImageTypeException`).

## Ferramentas de IA utilizadas

Claude Code (Anthropic): gerou os scripts, workflows e documentação, executou o push no
ECR com as credenciais da sessão do Lab e capturou os screenshots.
