# Trabalho em Aula — Aula 10: GitOps e Estratégias de Deploy

**Aluno:** Matheus Maciel de Paula
**RA:** 6325065
**Data:** 15/10/2026

## Parte 1 — Proteções GitOps

| # | Proteção | Como implementar |
|:-:|----------|-----------------|
| 1 | Branch protection na `main` | Settings → Branches → Add rule: *Require a pull request before merging*, bloquear push direto e force push, *Require branches to be up to date*. |
| 2 | Aprovação obrigatória + CODEOWNERS | *Require approvals* (mínimo 1–2) e arquivo `.github/CODEOWNERS` com `/infra/ @time-platform`: mudança em Terraform só entra com aprovação de quem conhece a infra. |
| 3 | `terraform fmt`, `validate` e lint como status checks obrigatórios | Workflow no PR com `terraform fmt -check`, `terraform validate` e `tflint`/`checkov` (segurança). Marcados em *Require status checks to pass*. |
| 4 | `terraform plan` comentado no PR | Job que roda `terraform plan -out=tfplan` no PR e publica o resultado como comentário, para o revisor ver exatamente o que será criado, alterado ou **destruído**. Falhar o check se o plan tiver `destroy` em recurso crítico sem label de aprovação. |
| 5 | Environment `production` com aprovação manual | Settings → Environments → `production` → *Required reviewers*. O job de `apply` usa `environment: production`, então mesmo depois do merge alguém precisa clicar em "Approve" antes do apply. Os secrets da AWS só ficam disponíveis nesse environment. |
| 6 | (extra) Aplicar exatamente o plan revisado + state com lock | Salvar o `tfplan` como artefato e rodar `terraform apply tfplan` (não um plan novo). Backend S3 + DynamoDB lock e `concurrency:` no workflow para nunca rodar dois applies juntos. |

- **O que acontece se o apply falhar depois do merge:** o Terraform aplica recurso por recurso. Se falhar no meio (limite de conta, permissão negada no Learner Lab, nome já usado), parte foi criada e parte não, e o **state registra só o que deu certo**. O state não fica "corrompido", mas a infraestrutura fica **num estado intermediário**, diferente tanto do código antigo quanto do novo, e a `main` passa a dizer uma coisa que a AWS não reflete.
  - **Rollback de infraestrutura:** não existe um "desfazer" automático. O caminho é corrigir para frente (*roll forward*): abrir um PR com a correção e aplicar de novo, porque o Terraform continua de onde parou.
  - **O `git revert` resolve?** Em parte. Ele volta o **código**, e o pipeline roda um novo `apply` que tenta levar a infra ao estado anterior, destruindo o que foi criado ou desfazendo alterações. Mas nem tudo volta: **dados** de um banco recriado ou apagado não voltam, IPs e endpoints mudam e alguns recursos levam tempo para apagar. O revert reverte a configuração, não o efeito colateral. Por isso as proteções antes do merge são mais importantes.

- **Como prevenir destroy acidental do RDS (2 soluções):**
  1. **`deletion_protection = true`** no `aws_db_instance`: a própria AWS recusa a exclusão enquanto a flag estiver ligada; é preciso um PR específico desligando antes.
  2. **`lifecycle { prevent_destroy = true }`** no recurso RDS: o Terraform aborta o plan/apply com erro se alguma mudança implicar destruir o banco (inclusive mudanças que forçam *replace*, como trocar o identifier ou a subnet group).
  3. (extra) **`skip_final_snapshot = false`** + `final_snapshot_identifier` e backups automáticos (`backup_retention_period`): se mesmo assim for apagado, dá para restaurar.
  4. (extra) Check no pipeline que **falha se o `terraform plan` contiver `destroy` em `aws_db_instance`** (`terraform show -json tfplan | jq`), exigindo aprovação explícita.

## Parte 2 — Estratégia de Deploy por Aplicação

| Aplicação | Estratégia escolhida | Justificativa |
|-----------|:--------------------:|---------------|
| Admin Dashboard | **Recreate** | São 5 usuários internos, em horário comercial e sem SLA. Fazendo o deploy fora do expediente, alguns segundos ou minutos de indisponibilidade não afetam ninguém. É a estratégia mais simples e barata: não precisa de infra duplicada nem de load balancer. |
| API de Pedidos | **Canary** (ou Blue-Green como alternativa) | API pública com 500 req/min e SLA de 99,9%: não pode ter downtime, e um bug afeta pedidos e receita. O canary expõe a versão nova primeiro a uma fração pequena do tráfego (5% → 25% → 50% → 100%), comparando erro 5xx e latência, e volta rápido se piorar. O Blue-Green também dá zero downtime e rollback instantâneo, mas expõe todos os usuários de uma vez. |
| Job de Relatórios | **Recreate** | Roda 1x por dia às 3h e não atende usuários em tempo real. Basta trocar a imagem entre uma execução e outra: a próxima execução já usa a versão nova. Não há tráfego para migrar; zero downtime não faz sentido aqui. Se o job falhar, roda de novo com a versão anterior. |

### Discussão
- **Downtime aceitável (para quem?):** depende de quem é afetado e do contrato. 5 segundos às 3h para o job de relatórios ou para o dashboard interno é irrelevante. 5 segundos na API de pedidos em horário de pico são ~40 pedidos com erro (500 req/min), clientes enterprise reclamando e parte do SLA de 99,9% consumida (8,76 h/ano). Downtime aceitável é uma decisão de negócio, não só técnica.
- **Custo de zero downtime:** **Recreate:** custo zero extra. **Rolling:** precisa de pelo menos 2 instâncias + load balancer (ALB, ~US$ 16–20/mês + instância extra). **Blue-Green:** durante o deploy, **infraestrutura dobrada** (dois ambientes completos) + LB para trocar o tráfego. **Canary:** LB com *weighted target groups*, mais monitoramento e automação de métricas, ou seja, mais complexidade operacional, embora a infra extra seja só um pouco maior. Fora a infra, todas as estratégias sem downtime exigem que o banco seja compatível com duas versões da aplicação ao mesmo tempo (migrações *expand/contract*).
- **O que a TechNova deve fazer agora vs planejar para 6 meses:**
  - **Agora (startup, 1 servidor):** Recreate bem feito: pipeline automatizado, imagem com tag imutável (SHA), health check depois do deploy e **rollback automático** para a imagem anterior se o health check falhar. Deploys fora de horário de pico e feature flags para ligar funcionalidades sem novo deploy. Blue-Green "de pobre" também é possível em 1 servidor: subir o container novo em outra porta, testar o health e trocar o proxy (nginx).
  - **Em 6 meses:** ALB + pelo menos 2 instâncias (ou ECS) em 2 AZs, Rolling/Blue-Green para a API e depois **Canary** com métricas no CloudWatch e rollback automático por threshold. Dashboard e job continuam em Recreate, porque não compensa pagar mais por eles.
