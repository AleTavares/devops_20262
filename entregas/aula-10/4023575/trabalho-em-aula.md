# Trabalho em Aula — Aula 10: GitOps e Estratégias de Deploy

**Aluno:** Emilly Santos de Oliveira
**RA:** 4023575
**Data:** 25/10/2026

## Parte 1 — Proteções GitOps

| # | Proteção | Como implementar |
|:-:|----------|-----------------|
| 1 | Branch protection na `main` | Settings → Branches → exigir Pull Request com aprovação mínima antes do merge |
| 2 | Status checks obrigatórios | Exigir que os workflows de lint, teste e `terraform validate`/`fmt` passem antes de permitir o merge |
| 3 | `terraform plan` no PR | Workflow `terraform-plan.yml` roda o plan e publica o resultado como comentário no PR — o revisor vê exatamente o que será criado/alterado/destruído antes de aprovar |
| 4 | Approval gate com environments | Job de apply configurado num environment do GitHub Actions com revisores obrigatórios (approval manual antes de tocar a infraestrutura) |
| 5 | Bloqueio de plan com destroy | Job que falha o check quando a saída do plan contém `- destroy` em recursos críticos (ou revisão obrigatória com segunda aprovação nesses casos) |
| 6 | CODEOWNERS | Donos obrigatórios para os caminhos de infraestrutura (`terraform/`, `.github/workflows/`), garantindo revisão de quem entende do assunto |

- **O que acontece se o apply falhar depois do merge:** o state pode ficar inconsistente com a infraestrutura real se o apply falhar no meio (recursos criados parcialmente). Rollback de infraestrutura não é como rollback de aplicação: `git revert` do commit só reverte o código declarado — ele resolve quando a falha veio do código errado (o próximo apply volta ao estado anterior desejado), mas não resolve drift parcial nem recursos órfãos; nesses casos é preciso reexecutar o apply (Terraform é idempotente), reimportar recursos com `terraform import` ou corrigir o state com `state rm`. Por isso o pipeline deve reter o plano (`-out`), tratar apply como etapa repetível e notificar o time em caso de falha.
- **Como prevenir destroy acidental do RDS (2 soluções):**
  1. `lifecycle { prevent_destroy = true }` no recurso do RDS no Terraform — qualquer plan que tente destruí-lo falha antes de chegar ao apply.
  2. `deletion_protection = true` na instância RDS + role IAM do pipeline sem permissão `rds:DeleteDBInstance` (princípio do menor privilégio), além do check que bloqueia merge quando o plan contém destroy de recursos críticos.

## Parte 2 — Estratégia de Deploy por Aplicação

| Aplicação | Estratégia escolhida | Justificativa |
|-----------|:--------------------:|---------------|
| Admin Dashboard | **Recreate** | Painel interno com 5 usuários em horário comercial: uma janela de indisponibilidade fora do expediente é aceitável e o custo de manter dois ambientes paralelos não se justifica |
| API de Pedidos | **Blue-Green** | API pública com 500 req/min e SLA de 99,9%: zero downtime na troca de tráfego no ALB e rollback instantâneo (basta redirecionar de volta para o ambiente Blue) |
| Job de Relatórios | **Recreate** | Batch noturno que roda 1x/dia às 3h: não há usuários conectados, downtime é irrelevante e não há tráfego para dividir gradualmente |

### Discussão

- **Downtime aceitável (para quem?):** para o Admin Dashboard (5 funcionários internos, avisados com antecedência) e para o Job de Relatórios, sim — segundos/segundos-minutos são aceitáveis. Para a API de Pedidos, não: cada segundo fora do ar quebra pedidos de clientes reais e viola o SLA de 99,9%.
- **Custo de zero downtime:** Blue-Green dobra temporariamente a infraestrutura de computo durante o switch (dois conjuntos de instâncias + dois target groups no ALB); Canary exige infraestrutura de roteamento ponderado e observabilidade para acompanhar métricas por fatia de tráfego. Zero downtime não é uma feature técnica, é uma decisão de custo versus SLA.
- **O que a TechNova deve fazer agora vs planejar para 6 meses:** agora, com 1 servidor e orçamento de startup: pipelines de CI completos, deploy Rolling/Recreate automatizado, health checks e plano de rollback simples — o ganho imediato é eliminação de deploy manual, não zero downtime. Em 6 meses, com receita e SLA firmes: ALB + Blue-Green para a API de Pedidos e Canary para mudanças de maior risco, além de observabilidade (métricas por versão) para sustentar a decisão de promover ou reverter cada release.
