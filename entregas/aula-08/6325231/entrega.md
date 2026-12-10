# Entrega — Aula 08: GitHub Actions e CI Pipelines

**Aluno:** Andreyh Rodrigues de Souza
**RA:** 6325231
**Data:** 10/12/2026

## Repositório

- URL: https://github.com/Andreyh117/unifaat-devops-portfolio
- Projeto: https://github.com/Andreyh117/unifaat-devops-portfolio/tree/main/aula-08
- Workflow: [`.github/workflows/ci-aula08.yml`](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/.github/workflows/ci-aula08.yml) (na raiz do repositório, onde o GitHub Actions procura os workflows; os passos rodam em `aula-08/technova-api`)
- Respostas do TA: [`aula-08/RESPOSTAS.md`](https://github.com/Andreyh117/unifaat-devops-portfolio/blob/main/aula-08/RESPOSTAS.md)

## Evidências

- [x] Workflow CI multi-stage funcional (lint → test → build, com `needs`), gatilhos em `push` (main) e `pull_request`
- [x] ESLint configurado (`semi`, `quotes`, `no-unused-vars`) e passando com `--max-warnings=0`
- [x] 9 testes Jest passando com coverage, cobrindo `/health` e `/api/orders`
- [x] Docker build no CI sem erros, imagem `technova-api:${{ github.sha }}`
- [x] Secret `AWS_REGION` configurado e referenciado com `${{ secrets.AWS_REGION }}` (mascarado no log)
- [x] Badge de status no README (passing)
- [x] Screenshots do pipeline verde, falhando e do secret
- [x] Bônus: matrix Node 18/20, cache npm com cache hit, comentário automático no PR, concurrency e smoke test do container

## Evidência do Pipeline Rodando

| Execução | Resultado |
|---|---|
| [Push no `main` após o merge — run 48628051405](https://github.com/Andreyh117/unifaat-devops-portfolio/actions/runs/48628051405) | ✅ lint, testes Node 18 e 20, build + smoke test |
| [Erro de lint intencional (aspas duplas) — run 48627431681](https://github.com/Andreyh117/unifaat-devops-portfolio/actions/runs/48627431681) | ❌ lint falhou; test e build pulados por causa do `needs` |
| [Correção no PR — run 48627721578](https://github.com/Andreyh117/unifaat-devops-portfolio/actions/runs/48627721578) | ✅ verde de novo; comentário do PR atualizado |
| [PR #4](https://github.com/Andreyh117/unifaat-devops-portfolio/pull/4) | Comentário automático do CI (bônus B3) |

### Pipeline verde

![Pipeline verde](https://raw.githubusercontent.com/Andreyh117/unifaat-devops-portfolio/main/aula-08/screenshots/screenshot-pipeline-passing.png)

### Pipeline falhando (erro intencional)

![Pipeline falhando](https://raw.githubusercontent.com/Andreyh117/unifaat-devops-portfolio/main/aula-08/screenshots/screenshot-pipeline-failing.png)

### Secret configurado e mascarado

![Secret configurado](https://raw.githubusercontent.com/Andreyh117/unifaat-devops-portfolio/main/aula-08/screenshots/screenshot-secrets-configured.png)

> A tela Settings → Secrets só abre com login. Por isso esta evidência foi gerada com `gh secret list` (nome e data, sem valor) e com o trecho do log em que o valor aparece como `***`.

### Comentário automático no PR

![Comentário no PR](https://raw.githubusercontent.com/Andreyh117/unifaat-devops-portfolio/main/aula-08/screenshots/screenshot-pr-comment.png)

## Uso de IA

O pipeline, os documentos e as evidências foram produzidos com o Claude Code (Anthropic), a meu pedido.
