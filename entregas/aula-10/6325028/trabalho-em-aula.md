# Trabalho em Aula — Aula 10: GitOps e Estratégias de Deploy

**Aluno:** Denise Maider Batista de Macedo
**RA:** 6325028
**Data da aula:** A confirmar

## Parte 1 — Proteções GitOps

| # | Proteção | Como implementar |
|---|---|---|
| 1 | Branch protection | Exigir PR e impedir push direto em main |
| 2 | Revisão | CODEOWNERS e aprovação de responsáveis pela infraestrutura |
| 3 | Validação | terraform fmt -check e terraform validate como checks obrigatórios |
| 4 | Plan revisado | Gerar plan no PR, revisar mudanças e revalidar após atualização da base |
| 5 | Policy gate | Bloquear destruições críticas por política automatizada |
| 6 | Controle de execução | Backend remoto com locking e concurrency no pipeline |
| 7 | Credenciais | Permissões mínimas e aprovação do ambiente de produção |

Se apply falhar após merge, algumas mudanças podem já ter ocorrido. O state normalmente registra operações concluídas, mas deve ser reconciliado com os recursos reais. Interromper novos applies, analisar logs e executar novo plan. Git revert restaura a configuração, não os recursos nem os dados automaticamente; revisar o plan de recuperação e restaurar backups quando necessário.

Para proteger RDS: configurar lifecycle prevent_destroy e deletion_protection no RDS; complementar com bloqueio de deletes por IAM, snapshots e testes de restauração.

## Parte 2 — Estratégia de Deploy por Aplicação

| Aplicação | Estratégia | Justificativa |
|---|---|---|
| Admin Dashboard | Recreate | Cinco usuários internos; janela fora do expediente |
| API de Pedidos | Blue-Green | SLA 99,9%, validação prévia e troca rápida de tráfego |
| Job de Relatórios | Recreate | Atualizar fora da execução diária, evitando jobs duplicados |

### Discussão
- Recreate custa menos, mas interrompe o serviço. Rolling exige múltiplas instâncias e capacidade excedente. Canary exige roteamento ponderado e métricas por versão. Blue-Green pode duplicar temporariamente a capacidade da aplicação.
- Um servidor pode hospedar duas versões com proxy e recursos suficientes, mas continua sendo ponto único de falha. Para produção, planejar instâncias independentes e load balancer.
- Cinco segundos podem ser aceitáveis no painel interno, mas prejudicar pedidos em andamento. Recreate é preferível para jobs simples sem necessidade de disponibilidade contínua.
- Agora: CI/CD, health checks, backups e Recreate para serviços internos. Em seis meses: load balancer, redundância, Blue-Green/Canary e monitoramento automatizado para a API.
