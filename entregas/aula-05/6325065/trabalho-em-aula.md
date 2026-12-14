# Trabalho em Aula — Aula 05: RDS e Remote State

**Aluno:** Matheus Maciel de Paula  
**RA:** 6325065  
**Data:** 10/09/2026

## Parte 1 — Análise dos Incidentes

### Cenário A: Perda de Dados

1. **Por que os dados foram perdidos:** os pedidos estavam guardados **na memória RAM** do processo Node.js (um array dentro da aplicação). Quando a EC2 reiniciou, o processo foi encerrado e a memória foi liberada, então os pedidos simplesmente deixaram de existir.
2. **Outros cenários de perda (mín. 3):**
   - Um novo deploy reinicia a aplicação (`systemctl restart` ou troca do container).
   - A aplicação trava (crash ou erro não tratado) e o processo é reiniciado.
   - A instância é terminada ou substituída (troca de tipo, falha de hardware, Auto Scaling).
   - Com 2 instâncias atrás de um Load Balancer, cada uma teria seus próprios pedidos e eles ficariam inconsistentes.
   - Falta de memória (OOM) mata o processo.
3. **Por que "não reiniciar" não resolve:** porque o reinício não está sob nosso controle. A AWS faz manutenção programada, o hardware falha e a aplicação precisa de deploys para receber correções. Um sistema que depende de nunca reiniciar não tem como receber atualizações nem escalar.
4. **Dados em memória vs persistentes:** dados em memória são voláteis, rápidos e existem só enquanto o processo está vivo. Dados persistentes ficam gravados em disco, em um banco (como o RDS PostgreSQL), e sobrevivem a reinícios, deploys e trocas de servidor. Também podem ter backup e ser acessados por várias instâncias ao mesmo tempo.

### Cenário B: Perda do State

1. **O que acontece com terraform plan sem state:** o Terraform compara o código com o state para saber o que já existe. Sem o state, ele acha que **nada foi criado** e o plan mostra todos os recursos como `+ create`, mesmo que estejam rodando na AWS.
2. **Risco de terraform apply nessa situação:** ele tentaria criar tudo de novo. Recursos com nome único (bucket S3, DB identifier, SG com o mesmo nome) dão erro de conflito; outros (EC2, VPC) seriam **duplicados**, gerando custo e confusão. Os recursos originais ficam "órfãos", fora do controle do Terraform.
3. **Terraform import como solução de emergência:** sim. Com `terraform import aws_security_group.api sg-0abc123` (e o bloco `import {}` nas versões novas), cada recurso existente é trazido de volta para o state. Funciona, mas é manual, recurso por recurso, e exige descobrir o ID de cada um no Console. É lento e sujeito a erro.
4. **Como prevenir:** usar **remote state** com backend S3 (versionamento ligado para recuperar versões antigas, criptografia e bloqueio de acesso público) + **tabela DynamoDB** para locking. O state nunca fica só no laptop de uma pessoa, e o `.tfstate` vai para o `.gitignore`, porque pode conter senhas.

## Parte 2 — Design da Arquitetura

```
                                INTERNET
                                   │
                          [ Internet Gateway ]
┌──────────────────────────────────┼────────────────────────────────────┐
│ VPC 10.0.0.0/16                  │                                     │
│                                  │                                     │
│   ┌──── us-east-1a ──────────────┼─────┐  ┌──── us-east-1b ────────┐  │
│   │ Subnet pública 10.0.1.0/24   │     │  │                        │  │
│   │  ┌──────────────────────┐    │     │  │                        │  │
│   │  │ EC2 (API Node.js)    │◀───┘     │  │                        │  │
│   │  │ SG: 22 (meu IP),3000 │          │  │                        │  │
│   │  └──────────┬───────────┘          │  │                        │  │
│   │             │ 5432 (dentro da VPC) │  │                        │  │
│   │ Subnet privada 10.0.2.0/24         │  │ Subnet privada         │  │
│   │  ┌──────────▼───────────┐          │  │ 10.0.3.0/24            │  │
│   │  │ RDS PostgreSQL       │          │  │ (standby / reserva do  │  │
│   │  │ SG: 5432 só do SG EC2│          │  │  DB Subnet Group)      │  │
│   │  └──────────────────────┘          │  │                        │  │
│   └────────────────────────────────────┘  └────────────────────────┘  │
│              └──────── DB Subnet Group (2 AZs) ────────┘               │
└───────────────────────────────────────────────────────────────────────┘

Fora da VPC (serviços regionais da AWS):
  [ S3: technova-terraform-state ]   → terraform.tfstate (versionado, criptografado)
  [ DynamoDB: technova-terraform-state-lock ] → LockID para impedir apply simultâneo
```

- **Componentes acessíveis da internet:** o Internet Gateway e a EC2 da API (porta 3000 aberta; porta 22 só para o meu IP).
- **Componentes isolados:** o RDS PostgreSQL nas subnets privadas (sem IP público, porta 5432 aceita só o SG da EC2). O S3 e o DynamoDB do state também não são públicos: só se acessam com credenciais IAM.
- **Por que RDS precisa de 2 AZs:** o **DB Subnet Group** exige subnets em pelo menos 2 Availability Zones. Sem Multi-AZ ligado, a instância roda em uma única AZ e não há failover automático; o DB Subnet Group em 2 AZs deixa a rede pronta para ativar o Multi-AZ depois (standby na outra AZ) sem refazer nada.

## Parte 3 — Discussão: Conflito Simultâneo

- **Cenários reais onde isso ocorreria:** o pipeline de CI/CD rodando `apply` após um merge enquanto um dev roda `apply` manual no notebook; dois devs corrigindo coisas diferentes durante um incidente; dois PRs mergeados quase juntos disparando dois pipelines; um `apply` demorado (o RDS leva ~10 min) enquanto outra pessoa aplica uma mudança pequena.
- **Impacto de um state corrompido:** o Terraform perde a noção do que existe. A mudança do Dev A continua aplicada na AWS, mas some do state, e o próximo `plan` tenta desfazê-la ou recriar recursos. Pode gerar recursos duplicados ou órfãos, destruição acidental e horas de `terraform import` e `state rm` para consertar.
- **Como locking resolve:** antes de ler o state, o Terraform grava um registro de lock na tabela DynamoDB. Enquanto o Dev A aplica, o Dev B recebe "Error acquiring the state lock" e espera. Quando A termina e libera o lock, B lê o state **já atualizado** e aplica por cima, preservando as duas mudanças. O versionamento do S3 ainda permite voltar a uma versão anterior se algo der errado.
