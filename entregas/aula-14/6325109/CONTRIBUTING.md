# Contribuindo

## Fluxo

1. Crie uma branch a partir de `main` (`feat/...`, `fix/...`, `docs/...`).
2. Faça commits pequenos seguindo **Conventional Commits**.
3. Abra um Pull Request para `main` preenchendo o template.
4. O PR só é mesclado com 1 aprovação, status checks verdes e conversas resolvidas.

## Conventional Commits

Formato: `tipo(escopo): descrição`

| Tipo | Uso |
|------|-----|
| `feat` | nova funcionalidade |
| `fix` | correção de bug |
| `docs` | documentação |
| `ci` | pipelines |
| `chore` | tarefas de manutenção |
| `test` | testes |
| `refactor` | refatoração sem mudar comportamento |

Exemplos:

```bash
git commit -m "feat(chaos): adicionar script de game day"
git commit -m "docs(governance): criar CODEOWNERS e PR template"
git commit -m "ci(agent): workflow de review automático com Bedrock"
```

Validação local (opcional):

```bash
npm install --save-dev @commitlint/cli @commitlint/config-conventional
echo "feat(chaos): exemplo" | npx commitlint
```

## Antes de abrir o PR

```bash
npm run lint
npm test
docker build .
```

## Padrões TechNova

- Docker: multi-stage, usuário non-root, `HEALTHCHECK`.
- Terraform: tags `Name`, `Project`, `Environment`, `ManagedBy`.
- Testes: cobertura mínima de 80%.
- Nunca commitar credenciais; no Learner Lab os secrets da sessão expiram e são atualizados a cada sessão.
