# Trabalho em Aula — Aula 05: RDS e Remote State

**Aluno:** Andreyh Rodrigues de Souza  
**RA:** 6325231  
**Data:** Aula 05 (entregue em 10/12/2026)

## Parte 1 — Análise dos Incidentes

### Cenário A: Perda de Dados

1. **Por que os dados foram perdidos:** a API guardava os pedidos **em memória**, num array dentro do processo Node.js. Quando a EC2 reiniciou, o processo morreu, e a memória (RAM) foi zerada junto com os pedidos. Não havia nenhum armazenamento durável.
2. **Outros cenários de perda (mín. 3):**
   - deploy de uma nova versão (o container ou processo é recriado);
   - crash da aplicação (exceção não tratada, falta de memória) e reinício automático;
   - `docker rm`/`docker compose down` do container, ou um container sem volume;
   - escalar para 2 instâncias: cada uma teria a sua lista, e os dados ficariam inconsistentes;
   - instância terminada ou substituída (falha de hardware, Spot, Auto Scaling, troca de tipo de instância).
3. **Por que "não reiniciar" não resolve:** reinícios são inevitáveis e muitas vezes fora do nosso controle. A AWS faz manutenção programada, há falhas de hardware, patches de segurança e deploys. Um sistema confiável precisa sobreviver a eles, e não depender de que nunca aconteçam. Além disso, sem reinício não há como atualizar a aplicação.
4. **Dados em memória vs persistentes:** dados em memória vivem só enquanto o processo existe; são rápidos, mas voláteis. Dados persistentes ficam em armazenamento durável (disco, banco de dados), sobrevivem a reinícios e falhas e podem ter backup. Para a TechNova, o certo é um banco gerenciado (RDS PostgreSQL), com backups automáticos e dados fora do ciclo de vida da EC2.

### Cenário B: Perda do State

1. **O que acontece com `terraform plan` sem state:** o Terraform compara o código com um state vazio e conclui que nada existe. O plan propõe **criar tudo de novo** (`Plan: N to add`), porque é o state que liga cada recurso do código ao ID real na AWS.
2. **Risco de `terraform apply` nessa situação:** criaria recursos duplicados: uma segunda VPC, EC2 e SG, com custo dobrado. Haveria erros de nome já existente (buckets, SGs, DB identifiers), e o apply pararia no meio, deixando metade criada. Os recursos originais ficariam "órfãos", sem gestão pelo Terraform, e a mudança urgente no Security Group não seria aplicada no SG real.
3. **`terraform import` como solução de emergência:** sim. `terraform import aws_security_group.api sg-0123...` (ou blocos `import {}` no Terraform 1.5+) traz cada recurso existente para um novo state. É trabalhoso: é preciso descobrir o ID de cada recurso, importar um por um e rodar `plan` até não haver diferenças. Mas recupera a gestão sem recriar nada.
4. **Como prevenir:**
   - **remote state** num bucket S3 (versionado, cifrado, com acesso restrito);
   - **lock** via DynamoDB (ou `use_lockfile` no S3);
   - nunca commitar o `.tfstate` no Git (contém segredos);
   - versionamento do bucket, para recuperar estados anteriores;
   - o laptop roubado deixa de ser ponto único de falha.

## Parte 2 — Design da Arquitetura

```
                              Internet
                                 │
┌─ VPC 10.0.0.0/16 (us-east-1) ──┼──────────────────────────────────────────┐
│                         Internet Gateway                                   │
│                                 │  (Route Table pública: 0.0.0.0/0 → IGW)  │
│  ┌── AZ us-east-1a ─────────────┼─────────┐  ┌── AZ us-east-1b ─────────┐  │
│  │ Subnet pública 10.0.1.0/24   │         │  │                          │  │
│  │  ┌─ EC2 (API Node.js) ───────┴──┐      │  │                          │  │
│  │  │ sg-api: 3000 de 0.0.0.0/0    │      │  │                          │  │
│  │  │         22 de <meu IP>/32    │      │  │                          │  │
│  │  └──────────────┬───────────────┘      │  │                          │  │
│  │                 │ 5432 (dentro da VPC)  │  │                          │  │
│  │ Subnet privada 10.0.10.0/24            │  │ Subnet privada 10.0.11.0/24│ │
│  │  ┌─ RDS PostgreSQL (primária) ─┐       │  │  (reservada pelo DB       │  │
│  │  │ sg-rds: 5432 só de sg-api   │       │  │   Subnet Group)           │  │
│  │  └─────────────────────────────┘       │  │                          │  │
│  └────────────────────────────────────────┘  └──────────────────────────┘  │
│                 DB Subnet Group = {10.0.10.0/24, 10.0.11.0/24}             │
└────────────────────────────────────────────────────────────────────────────┘

 Fora da VPC (serviços regionais):
   S3  technova-tfstate-<id>  → terraform.tfstate (versionado, cifrado, privado)
   DynamoDB technova-tf-lock  → tabela de lock (chave LockID)
```

- **Componentes acessíveis da internet:** só a EC2 da API, na subnet pública com IP público, nas portas 3000 (todos) e 22 (somente o IP do administrador).
- **Componentes isolados:** o RDS (subnets privadas, sem rota para o IGW, `publicly_accessible = false`, porta 5432 aceita só a partir do `sg-api`). O S3 e o DynamoDB do state também ficam isolados: são privados e acessados apenas com credenciais IAM.
- **Por que o RDS precisa de 2 AZs:** o DB Subnet Group **exige** subnets em pelo menos 2 AZs, mesmo sem Multi-AZ. Assim a AWS consegue recriar ou mover a instância para outra AZ (falha da AZ, restauração de snapshot, ativação de Multi-AZ no futuro) sem mudar a rede.

## Parte 3 — Discussão: Conflito Simultâneo

- **Cenários reais onde isso ocorreria:**
  - o pipeline de CI/CD rodando `apply` depois de um merge enquanto um dev roda `apply` local para um hotfix;
  - dois PRs mergeados em sequência rápida disparando dois pipelines;
  - dois membros do time corrigindo um incidente ao mesmo tempo;
  - um script agendado (destroy noturno de dev) coincidindo com o trabalho de alguém.
- **Impacto de um state corrompido:**
  - o Terraform "esquece" recursos que existem (órfãos que geram custo e falhas de segurança) ou acha que existem recursos que não existem;
  - os próximos plans propõem recriar ou destruir coisas erradas, e um `apply` pode derrubar produção;
  - a recuperação exige restaurar uma versão anterior do state (versionamento do S3) ou fazer `terraform import`/`state rm` manualmente.
- **Como locking resolve:** antes de ler e escrever o state, o Terraform grava um lock (um item no DynamoDB com o `LockID` do state). Um segundo `plan`/`apply` encontra o lock e espera ou falha com `Error acquiring the state lock`, em vez de prosseguir. Assim as operações são **serializadas**: o Dev B só aplica depois de ler o state já atualizado pelo Dev A, e as duas mudanças são preservadas. Em caso de travamento, o `terraform force-unlock` libera o lock manualmente, com cuidado.
