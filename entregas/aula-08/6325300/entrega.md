# Entrega — Aula 08: GitHub Actions e CI Pipelines

**Aluno:** Gabriel Carneiro da Silva
**RA:** 6325300
**Data:** 11/12/2026

## Repositório

- URL: https://github.com/gcdsofc/unifaat-devops-portfolio
- Pasta da aula: https://github.com/gcdsofc/unifaat-devops-portfolio/tree/main/aula-08
- Workflow: https://github.com/gcdsofc/unifaat-devops-portfolio/blob/main/.github/workflows/ci-aula08.yml
- Aplicação: https://github.com/gcdsofc/unifaat-devops-portfolio/tree/main/aula-08/technova-api
- Respostas do TA: https://github.com/gcdsofc/unifaat-devops-portfolio/blob/main/aula-08/RESPOSTAS.md

## Evidências

- [x] Workflow CI multi-stage funcional (lint → test → build) com `needs`
- [x] ESLint configurado e passando (`.eslintrc.json` com `semi`, `quotes`, `no-unused-vars`, `indent`)
- [x] 9 testes Jest passando com coverage (`/health` e `/api/orders`)
- [x] Docker build no CI sem erros (imagem taggeada com `${{ github.sha }}`)
- [x] Secret referenciado no workflow (`AWS_REGION: ${{ secrets.AWS_REGION }}`)
- [x] Badge de status no README (raiz e `aula-08/README.md`)
- [x] Screenshots do pipeline verde e do pipeline falhando

### Bônus implementados
- [x] B1: matrix com Node 18 e 20
- [x] B2: cache npm via `actions/setup-node` (`cache: npm`)
- [x] B3: comentário automático no PR com o resultado de cada job (atualiza, não duplica)
- [x] B4: `concurrency` com `cancel-in-progress`
- [x] B5: smoke test do container (`curl /health` com retry, container removido em `always()`)

## Evidência do Pipeline Rodando

- ✅ Pipeline verde (push na `main`): https://github.com/gcdsofc/unifaat-devops-portfolio/actions/runs/48763117631
- ✅ Pipeline verde no PR #1: https://github.com/gcdsofc/unifaat-devops-portfolio/actions/runs/48762680632
- ❌ Pipeline falhando (erro intencional de lint, PR #2 fechado sem merge): https://github.com/gcdsofc/unifaat-devops-portfolio/actions/runs/48762741704
- 💬 Comentário automático no PR: https://github.com/gcdsofc/unifaat-devops-portfolio/pull/2

Screenshots:
- [screenshot-pipeline-passing.png](https://github.com/gcdsofc/unifaat-devops-portfolio/blob/main/aula-08/screenshots/screenshot-pipeline-passing.png)
- [screenshot-pipeline-failing.png](https://github.com/gcdsofc/unifaat-devops-portfolio/blob/main/aula-08/screenshots/screenshot-pipeline-failing.png)
- [screenshot-pr-comment.png](https://github.com/gcdsofc/unifaat-devops-portfolio/blob/main/aula-08/screenshots/screenshot-pr-comment.png)

## Observações

- O workflow fica em `.github/workflows/` **na raiz** do portfólio (o GitHub só executa
  workflows ali) e usa `working-directory: aula-08/technova-api`.
- `screenshot-secrets-configured.png` ainda está pendente: o secret `AWS_REGION` precisa ser
  criado em Settings → Secrets and variables → Actions. Enquanto ele não existe, o job
  `build` emite um aviso (`::warning::`) em vez de falhar.

## Ferramentas de IA utilizadas

Claude Code (Anthropic) foi usado para gerar o workflow, o README e as respostas,
executar os testes locais e capturar os screenshots.
