# Trabalho em Aula — Aula 10: GitOps e Estratégias de Deploy

**Aluno:** Andreyh Rodrigues de Souza
**RA:** 6325231
**Data:** Aula 10 (entregue em 10/12/2026)

## Parte 1 — Proteções GitOps

| # | Proteção | Como implementar |
|:-:|----------|-----------------|
| 1 | Branch protection na `main` | Settings → Branches → exigir PR, ≥ 1 aprovação, status checks obrigatórios, branch atualizada e sem bypass de admins; push direto bloqueado |
| 2 | `terraform plan` comentado no PR e revisado | Workflow em `pull_request` com `fmt -check`, `validate` e `plan -no-color`, publicando (e atualizando) o plano como comentário. O revisor aprova a **mudança real na AWS**, não só o código |
| 3 | Bloqueio de destroy/replace sem autorização explícita | Script no workflow que lê `terraform show -json tfplan` e falha se houver `delete` ou `replace` sem o label `allow-destroy` no PR (implementei isso no TF da aula 10) |
| 4 | CODEOWNERS na pasta de infraestrutura | Arquivo `.github/CODEOWNERS` com `terraform/ @time-plataforma`: mudanças em infra exigem aprovação de quem conhece a infra |
| 5 | Análise estática de segurança e custo | `tflint`, `checkov`/`tfsec` (SG `0.0.0.0/0`, RDS público, S3 sem criptografia) e `infracost` comentando o impacto de custo como checks obrigatórios |
| 6 | Apply só do plano revisado, com environment protegido | Salvar o `tfplan` do PR como artefato e aplicar exatamente ele; job de apply no environment `production` com revisor obrigatório para mudanças sensíveis |
| 7 | State remoto com lock e concurrency | Backend S3 versionado com lock (`use_lockfile`/DynamoDB) e `concurrency:` no workflow: dois applies nunca rodam juntos |

- **O que acontece se o apply falhar depois do merge:**
  - O Terraform aplica recurso por recurso e grava no state o que **conseguiu** criar. O state **não fica corrompido**, mas a infraestrutura fica **parcialmente aplicada**, e a `main` passa a descrever algo que não existe por completo.
  - Com o lock remoto, o state continua consistente com o que de fato existe. Se o lock ficar preso, é preciso usar `force-unlock`.
  - **Rollback de infraestrutura:** não existe "desfazer". A saída é ir **para frente**: corrigir o código num novo PR (o plan mostra só o que falta), ou reverter o commit.
  - **O `git revert` resolve?** Em parte. O revert gera um novo PR/merge cujo apply faz a infra convergir para o estado anterior: recursos novos são destruídos e alterações são desfeitas. Mas ele **não recupera dados**: se o apply destruiu um banco ou um bucket, o revert cria um recurso **novo e vazio**. Também pode falhar se a causa for externa (quota, credencial expirada, permissão do Learner Lab). Nesse caso, é preciso corrigir a causa e rodar de novo, não reverter.
- **Como prevenir destroy acidental do RDS (2 soluções):**
  1. **No Terraform:**
     - `lifecycle { prevent_destroy = true }` no `aws_db_instance`: qualquer plan que destrua ou substitua o banco falha;
     - `deletion_protection = true` no próprio RDS: a AWS recusa o `DeleteDBInstance`, mesmo que alguém force pelo console ou pela CLI.
  2. **No pipeline:** gate que bloqueia o PR se o plan contiver `delete`/`replace` de recursos críticos (`aws_db_instance`, `aws_s3_bucket`), exigindo label ou aprovação de um responsável. Também ajuda manter o banco em um **state/stack separado** da camada que muda com frequência.
  3. **Rede de segurança para os dados:**
     - `skip_final_snapshot = false` com `final_snapshot_identifier`;
     - backups automáticos com retenção;
     - snapshots manuais antes de mudanças grandes.

     Mesmo destruído, o banco pode ser restaurado.

## Parte 2 — Estratégia de Deploy por Aplicação

| Aplicação | Estratégia escolhida | Justificativa |
|-----------|:--------------------:|---------------|
| Admin Dashboard | **Recreate** | Interno, 5 usuários, só em horário comercial: o deploy fora do expediente tem downtime de segundos que ninguém percebe. É a opção mais simples e barata: sem load balancer e sem infra dobrada |
| API de Pedidos | **Canary** (ou Blue-Green) | Pública, 500 req/min e SLA de 99,9%: não pode ter downtime. Canary expõe a versão nova a 5–10% do tráfego, mede erros e latência e só depois avança, limitando o raio de impacto. Blue-Green também atende (rollback instantâneo), com o custo de duplicar o ambiente |
| Job de Relatórios | **Recreate** | Roda 1x por dia às 3h e não atende usuários: basta trocar a imagem ou definição entre execuções. Não existe "tráfego" para dividir, então Canary/Blue-Green não fazem sentido. O cuidado é não fazer deploy durante uma execução e garantir que o job seja idempotente |

### Perguntas adicionais
1. **Custo de cada estratégia:**
   - **Recreate:** nenhuma infra extra, mas tem downtime.
   - **Rolling:** precisa de ≥ 2 instâncias e de um load balancer; um pouco de capacidade extra durante a troca.
   - **Blue-Green:** ambiente **dobrado** durante o deploy, mais load balancer/DNS. É o mais caro, mas o rollback é instantâneo.
   - **Canary:** load balancer com divisão de tráfego por peso, mais **monitoramento/observabilidade** maduros (métricas, alarmes, rollback automático) e algumas instâncias extras.
2. **A TechNova hoje (1 servidor) pode usar Blue-Green?** Não, de verdade. Com 1 servidor, não há onde rodar a versão "green" em paralelo nem como desviar o tráfego. Precisaria de:
   - um load balancer (ALB) com 2 target groups, ou troca por DNS (Route 53 com TTL baixo);
   - capacidade para 2 ambientes;
   - banco compatível com as duas versões ao mesmo tempo (migrações retrocompatíveis);
   - health checks automatizados.

   Uma versão "pobre" seria subir 2 containers na mesma EC2 atrás de um Nginx e trocar o upstream, mas sem proteção contra falha do servidor.
3. **Quando Recreate é MELHOR que Blue-Green:**
   - quando duas versões **não podem coexistir** (migração de schema incompatível, consumidor de fila que processaria em duplicidade, licença por instância);
   - em ambientes de dev/staging;
   - em jobs batch;
   - quando o custo de dobrar a infra não se paga (sistemas internos com janela de manutenção).

### Discussão
- **Downtime aceitável (para quem?):**
  - 5 segundos são irrelevantes para o dashboard interno às 19h;
  - para a API de pedidos, podem significar requisições com erro, pedidos perdidos e quebra de SLA com clientes;
  - para um job batch, nem existe a noção de downtime.

  A resposta depende do **usuário, do horário e do contrato**: 99,9% permite ~43 min/mês de indisponibilidade, mas deploys frequentes com Recreate consomem esse orçamento rápido.
- **Custo de zero downtime:**
  - no mínimo um load balancer (~US$ 16–20/mês) e 2 instâncias (Rolling);
  - até o dobro da infra durante o deploy (Blue-Green);
  - mais o custo "invisível" de engenharia: health checks, observabilidade, migrações retrocompatíveis e automação de rollback.
- **O que a TechNova deve fazer agora vs planejar para 6 meses:**
  - **Agora:** Recreate automatizado pelo pipeline (como no meu `cd.yml`), com `docker pull` **antes** de parar o container antigo, health check pós-deploy, rollback por tag imutável testado e runbook documentado.
  - **Em 6 meses:** ALB com 2+ instâncias em 2 AZs e Rolling/Blue-Green para a API de pedidos; depois Canary com métricas e rollback automático (CloudWatch alarms); OIDC em vez de chaves; migrações de banco no padrão expand/contract.
