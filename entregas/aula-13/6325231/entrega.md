# Entrega — Aula 13 (TF)

**Aluno:** Andreyh Rodrigues de Souza
**RA:** 6325231
**Data:** 10/12/2026

## Fork do projeto

- URL: https://github.com/Andreyh117/implement_Moodle
- Commit desta semana: https://github.com/Andreyh117/implement_Moodle/commit/876f5c2 (output `moodle_url` e ajustes no módulo `compute`), sobre o `user_data.sh` criado em https://github.com/Andreyh117/implement_Moodle/commit/80ef894

> **Transparência:** o desenvolvimento do desafio foi concentrado entre 01/12 e 10/12/2026, e não distribuído semana a semana. Por isso este relatório cobre a parte do trabalho correspondente ao tema desta aula e aponta o commit real em que ela aparece. O uso de IA (Claude Code e Kiro) está registrado em [`docs/uso-de-ia.md`](https://github.com/Andreyh117/implement_Moodle/blob/main/docs/uso-de-ia.md).

## O que foi feito nesta aula

Escrevi o [`user_data.sh`](https://github.com/Andreyh117/implement_Moodle/blob/main/terraform/modules/compute/user_data.sh) do módulo `compute`: instala o Docker, o plugin Compose v2 e sobe o Moodle no boot com `docker compose up -d`. As credenciais do banco chegam por variáveis `sensitive` do Terraform (vindas do `terraform.tfvars`, que é ignorado pelo Git, e dos GitHub Secrets no CI), nunca escritas no código. O Dockerfile vai para a instância via `filebase64`, e o script inteiro é comprimido com `base64gzip`.

`terraform validate` e `terraform plan` passaram. O `apply` real no Learner Lab criou 13 recursos, e o Moodle foi instalado na EC2 contra o RDS. Adicionei o output `moodle_url` para facilitar o acesso.

O [`docs/architecture-design.md`](https://github.com/Andreyh117/implement_Moodle/blob/main/docs/architecture-design.md) ganhou o diagrama com ícones AWS ([`docs/img/architecture.png`](https://github.com/Andreyh117/implement_Moodle/blob/main/docs/img/architecture.png)) e a descrição dos componentes.

**`pytest`:** rodando hoje (10/12) com `pytest`, `hypothesis` e `pyyaml`, o resultado é **49 passed, 15 failed**. Todas as falhas são de `tests/test_todo_comments.py`, que exige um `# TODO:` em cada arquivo de `terraform/`. Esse teste supõe stubs que o template não entrega e contraria o gabarito ("sem `# TODO:` pendentes nos recursos principais"). Por isso, a decisão consciente foi não acrescentar TODOs falsos (item I6 do [`analise-prova.md`](https://github.com/Andreyh117/implement_Moodle/blob/main/docs/analise-prova.md)). É um ponto em aberto para revisar antes da entrega final.

## Dificuldades encontradas

- **`templatefile()` × bash:** o `templatefile` interpreta todo `${...}` do script como variável do Terraform. As variáveis do bash precisaram ser escapadas como `$${...}`. Além disso, o user_data tem limite de 16 KB, o que levou ao `base64gzip` (cerca de 6,4 KB).
- **Docker no Amazon Linux 2023:** o repositório oficial do Docker não suporta AL2023, e o plugin Compose v2 não está no `dnf`. Usei o `docker` do `dnf` e baixei o binário do Compose para `cli-plugins`.
- **DNS que muda:** o Learner Lab para a EC2 ao fim da sessão, e ela volta com outro DNS público. O Moodle redirecionava para o endereço antigo. Resolvi com `wwwroot` dinâmico, a partir do host da requisição, e testei com hosts diferentes.
