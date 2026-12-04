# Entrega — Aula 13 (TF)

**Aluno:** Matheus Mantovani
**RA:** 1120245
**Data:** 2026-11-14

## Fork do projeto

- URL: https://github.com/Manntto/implement_Moodle
- Commit desta semana: https://github.com/Manntto/implement_Moodle/commit/828a34d40865c2e27a7757db339f0a7c824fa529

## O que foi feito nesta aula

Nesta semana avancei na **qualidade do pipeline CD** do projeto. Criei o `docs/health-check-script.sh`, um script bash reutilizável que executa até 30 tentativas de health check contra o endpoint `/login/index.php` do Moodle, com intervalo de 5 segundos entre tentativas.

O script aceita IP e porta como parâmetros, aceita HTTP 200, 302 e 303 como respostas válidas (o Moodle redireciona para a tela de login antes de exibir o conteúdo), e retorna exit code 1 se todas as tentativas falharem — o que faz o pipeline CD falhar automaticamente e impede que um deploy quebrado chegue aos usuários.

Também melhorei o `terraform-plan.yml` adicionando um step de `terraform fmt -check` para garantir formatação consistente nos arquivos de infraestrutura.

O próximo passo é executar o `terraform apply` com o Lab AWS ativo para provisionar EC2 + RDS e testar o deploy real do Moodle na nuvem.

## Dificuldades encontradas

A dificuldade foi calibrar o health check para o Moodle especificamente. O Moodle retorna HTTP 302/303 no primeiro acesso (redirect para a página de login) em vez de 200 direto. Inicialmente o script só aceitava 200 e ficava falhando mesmo com o Moodle funcionando. A correção foi aceitar também os códigos de redirecionamento como resposta válida, já que eles indicam que o servidor está respondendo corretamente.
