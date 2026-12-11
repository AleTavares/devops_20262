# Entrega — Aula 11 (TF)

**Aluno:** Gabriel Carneiro da Silva
**RA:** 6325300
**Data:** 11/12/2026

## Fork do projeto

- URL: https://github.com/gcdsofc/implement_Moodle
- Commit desta semana: https://github.com/gcdsofc/implement_Moodle/commit/2a87c3cc5ba64b64ef0ec1d72429f8400c4c8aeb
- PR no fork: https://github.com/gcdsofc/implement_Moodle/pull/2
- Documentação: https://github.com/gcdsofc/implement_Moodle/blob/main/docs/deploy-strategies.md

## O que foi feito nesta aula

Implementei Blue/Green e Canary para o Moodle localmente, em `deploy/blue-green/`:
um proxy nginx na frente de dois ambientes (`moodle-blue` e `moodle-green`) que compartilham o mesmo PostgreSQL e o mesmo moodledata.
- `scripts/blue-green-deploy.sh <cor> <imagem>` sobe só a cor ociosa, faz health check **antes** de mandar tráfego e troca o proxy com `nginx -s reload` (sem derrubar conexões). Se o health check falhar, o tráfego fica onde estava.
- `scripts/canary.sh green 10|50|100` divide o tráfego com `split_clients` do nginx. Usuários logados ficam presos à mesma cor pelo cookie `MoodleSession`.
- `scripts/rollback.sh` volta para a cor anterior em segundos (só um reload, sem pull nem restart).

Rodei o cenário completo e salvei a saída em `evidencias-aulas/aula11-bluegreen.txt`:
- blue → green → rollback → canary;
- 10% resultou em 9/100 requisições para green, 50% resultou em 52/100, 100% promoveu green.

Ainda não está pronto: levar o mesmo modelo para a AWS com ALB + 2 target groups e pesos no listener (o desenho em Terraform está no `docs/deploy-strategies.md`, mas não foi aplicado).
Próximo passo: rollback automático baseado em health check (aula 12).

## Dificuldades encontradas

- O `wget` do BusyBox na imagem `nginx:alpine` não tem `--max-redirect`, então o primeiro health check sempre falhava. Passei a testar com o `curl` de dentro do próprio container do Moodle.
- O Moodle sem instalação concluída responde 302/303 para `install.php`, por isso localmente aceito 2xx/3xx. Em produção o health check deveria ser `/login/index.php` com 200.
- Conceitual: como blue e green usam o mesmo banco, um upgrade de versão do Moodle que altere o schema quebra o rollback instantâneo. Documentei que nesse caso é preciso expand-contract ou janela com snapshot do RDS.
- Montar o `upstream.conf` como arquivo único no container fazia o nginx não ver as alterações. Montei o diretório inteiro.

Uso de IA: o trabalho foi feito com o Claude Code (Anthropic), que gerou os scripts e a documentação e executou os testes locais.
