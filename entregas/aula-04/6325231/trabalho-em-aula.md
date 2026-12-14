# Trabalho em Aula — Aula 04: Arquitetura de Rede da TechNova

**Aluno:** Andreyh Rodrigues de Souza  
**RA:** 6325231  
**Data:** Aula 04 (entregue em 10/12/2026)

## Parte 1 — Desenhar a Arquitetura

### Diagrama da rede

```
                         Internet
                            │
                   ┌────────┴────────┐
                   │ Internet Gateway│ (anexado à VPC)
                   └────────┬────────┘
┌───────────────────────────┼────────────────────────────────────────────┐
│  VPC: 10.0.0.0/16  (us-east-1)                                          │
│                           │                                             │
│  ┌─── Subnet Pública ─────┴──────┐   ┌─── Subnet Privada ────────────┐  │
│  │  CIDR: 10.0.1.0/24 (us-east-1a)│   │  CIDR: 10.0.10.0/24 (us-east-1a)│ │
│  │                               │   │                               │  │
│  │  Recursos:                    │   │  Recursos:                    │  │
│  │  - EC2 da API Node.js (:3000) │   │  - PostgreSQL (EC2/RDS :5432) │  │
│  │  - NAT Gateway (opcional)     │   │  - (futuro) Redis, workers    │  │
│  │                               │   │                               │  │
│  │  SG "sg-api" Inbound:         │   │  SG "sg-db" Inbound:          │  │
│  │  Porta 3000 de 0.0.0.0/0      │   │  Porta 5432 de sg-api         │  │
│  │  Porta 22 de <IP admin>/32    │   │  (nenhuma outra origem)       │  │
│  │  Outbound: tudo liberado      │   │  Outbound: só rota local/NAT  │  │
│  └───────────────────────────────┘   └───────────────────────────────┘  │
│                                                                         │
│  Route Table Pública:  10.0.0.0/16 → local ; 0.0.0.0/0 → igw-technova   │
│  Route Table Privada:  10.0.0.0/16 → local ; (opcional 0.0.0.0/0 → NAT) │
└─────────────────────────────────────────────────────────────────────────┘
Reservado para crescimento: 10.0.2.0/24 (pública, us-east-1b) e 10.0.11.0/24 (privada, us-east-1b)
```

### Respostas às questões-guia

- **Bloco CIDR escolhido e justificativa:** `10.0.0.0/16`, uma faixa privada (RFC 1918) com 65.536 endereços. Cabem centenas de subnets `/24` (251 IPs úteis cada, já que a AWS reserva 5) para crescer por AZ e por camada. Também não conflita com as redes `192.168.x` comuns em escritórios e VPNs. As subnets `10.0.1.0/24` e `10.0.10.0/24` estão dentro da VPC e não se sobrepõem.
- **Por que a API fica na subnet pública:** ela precisa receber requisições HTTP da internet. Para isso, precisa de um IP público e de uma rota para o Internet Gateway.
- **Por que o banco fica na subnet privada:** só a API deve falar com o banco. Sem IP público e sem rota para o IGW, ele fica inalcançável da internet mesmo que o Security Group seja configurado errado (defesa em profundidade).
- **Como o banco acessa a internet (atualizações):** por um **NAT Gateway** na subnet pública, com a rota `0.0.0.0/0 → NAT` na tabela privada. O banco inicia conexões de saída (baixar patches), mas ninguém de fora consegue iniciar conexões até ele. Com RDS, os patches são feitos pela própria AWS e nem precisa de NAT.
- **Porta SSH aberta para 0.0.0.0/0 — adequado ou não:** não é adequado. A porta fica exposta a varreduras e ataques de força bruta do mundo todo. O certo é liberar só o IP do administrador (`/32`), um bastion host, ou, melhor ainda, usar o SSM Session Manager, sem porta 22 aberta.
- **O que acontece sem rota para o IGW:** a subnet "pública" vira privada na prática. A EC2 pode até ter IP público, mas o tráfego não tem caminho de ida e volta para a internet: a API fica inacessível e a instância não consegue baixar pacotes.

## Parte 2 — Discussão: Público vs Privado

### Classificação dos componentes

| Componente | Público ou Privado | Justificativa |
|---|---|---|
| API (Node.js) | Pública (ou privada atrás de um Load Balancer) | Recebe requisições HTTP da internet. Com um ALB na arquitetura, a API pode ir para a subnet privada, e só o ALB fica exposto |
| Banco (PostgreSQL) | Privado | Dados sensíveis; só a API (pelo `sg-api`) acessa a porta 5432 |
| Cache (Redis) | Privado | Uso interno da API e normalmente sem autenticação forte; exposto, permitiria ler e alterar sessões e dados |
| Load Balancer | Público | É o ponto de entrada do tráfego externo e distribui para as instâncias privadas |
| Worker (background jobs) | Privado | Não recebe tráfego externo; só consome filas e o banco (sai pelo NAT se precisar chamar APIs externas) |
| Bastion Host | Público | Porta de entrada controlada para SSH nos recursos privados, com acesso restrito a IPs de administradores e MFA |

### Perguntas provocativas
- **"Se tudo ficar na subnet pública, funciona?"** Funciona, mas cada componente vira uma superfície de ataque. A segurança passa a depender só do Security Group, sem segunda camada.
- **"E se o banco precisar de patches?"** NAT Gateway (saída apenas), ou um serviço gerenciado (RDS) que aplica os patches sozinho.
- **"Quantas subnets em produção?"** Pelo menos 2 públicas e 2 privadas, em AZs diferentes, para alta disponibilidade. O RDS (DB subnet group) e o ALB exigem no mínimo 2 AZs.
