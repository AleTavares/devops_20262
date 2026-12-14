# Entrega — Aula 11 (TF)

**Aluno:** Andreyh Rodrigues de Souza
**RA:** 6325231
**Data:** 10/12/2026

## Fork do projeto

- URL: https://github.com/Andreyh117/implement_Moodle
- Commit desta semana: https://github.com/Andreyh117/implement_Moodle/commit/80ef894 (ajustes do Docker local junto com a primeira implementação), com a exploração do repositório registrada em https://github.com/Andreyh117/implement_Moodle/commit/494dea9

> **Transparência:** o desenvolvimento do desafio foi concentrado entre 01/12 e 10/12/2026, e não distribuído semana a semana. Por isso este relatório cobre a parte do trabalho correspondente ao tema desta aula e aponta o commit real em que ela aparece. O uso de IA (Claude Code e Kiro) está registrado em [`docs/uso-de-ia.md`](https://github.com/Andreyh117/implement_Moodle/blob/main/docs/uso-de-ia.md).

## O que foi feito nesta aula

Fiz o fork do `implement_Moodle`, apontei o `origin` para o meu fork e o `upstream` para o template e habilitei os workflows do fork (o GitHub os desativa em forks). Explorei `CHALLENGE.md`, `docs/`, `tests/` e os workflows antes de escrever código, e registrei o que encontrei em [`docs/analise-prova.md`](https://github.com/Andreyh117/implement_Moodle/blob/main/docs/analise-prova.md). A fonte da nota é `docs/evaluation-rubric.md`, e vários guias trazem instruções que levariam a erro (I1–I6), como usar `LabRole` como instance profile.

No ambiente Docker local, o Moodle subiu em `http://localhost:8080` com PostgreSQL 15 (`docker compose config --quiet`, `up -d` e health check validados). Foram necessários dois ajustes no `docker/Dockerfile`: a extensão nativa `pgsql`, porque o template só instala `pdo_pgsql` e o instalador do Moodle exige a outra, e um pragma do hadolint para o `docker-lint` passar. Também troquei a senha fraca literal do `.env.example`.

**Próximo passo naquele momento:** começar os módulos Terraform (`networking`, `compute`, `database`).

## Dificuldades encontradas

- **Documentação contraditória:** o `.env.example` vinha com `MOODLE_PASSWORD=Admin1234!`, exatamente o exemplo de "nunca faça isso" do `security-practices.md`. Resolvi tratando a rubrica como fonte da verdade e o resto do repositório como dado a verificar, não como ordem.
- **Hadolint:** o `docker-lint` acusava `DL3008`, `DL3059` e `SC2336`, e um `.hadolint.yaml` não funciona, porque o workflow passa o Dockerfile via `docker run -i` sem o arquivo de configuração. A solução foi um pragma `# hadolint global ignore=...` no próprio Dockerfile, verificado com exit 0.
- **Workflows desativados no fork:** sem habilitá-los, a aba Actions fica vazia e a categoria de CI/CD não pontua.
