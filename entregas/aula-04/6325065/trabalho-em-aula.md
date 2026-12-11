# Trabalho em Aula — Aula 04: Arquitetura de Rede da TechNova

**Aluno:** Matheus Maciel de Paula  
**RA:** 6325065  
**Data:** 03/09/2026

## Parte 1 — Desenhar a Arquitetura

### Diagrama da rede

```
                           INTERNET
                              │
                    ┌─────────┴─────────┐
                    │ Internet Gateway  │  (anexado à VPC)
                    └─────────┬─────────┘
┌─────────────────────────────┼────────────────────────────────────┐
│  VPC: 10.0.0.0/16  (technova-vpc)                                 │
│                             │                                     │
│  ┌─── Subnet Pública ───────┴──┐   ┌─── Subnet Privada ─────────┐ │
│  │  CIDR: 10.0.1.0/24 (1a)      │   │  CIDR: 10.0.2.0/24 (1a)    │ │
│  │                              │   │                            │ │
│  │  Recursos:                   │   │  Recursos:                 │ │
│  │  - EC2 API Node.js           │──▶│  - PostgreSQL (banco)      │ │
│  │  - (NAT Gateway, se usado)   │5432│ - (Redis/worker no futuro)│ │
│  │                              │   │                            │ │
│  │  SG api-sg (Inbound):        │   │  SG db-sg (Inbound):       │ │
│  │  Porta 3000 de 0.0.0.0/0     │   │  Porta 5432 de api-sg      │ │
│  │  Porta 22 de MEU_IP/32       │   │  (nenhuma outra regra)     │ │
│  └──────────────────────────────┘   └────────────────────────────┘ │
│                                                                   │
│  Route Table Pública:  10.0.0.0/16 → local | 0.0.0.0/0 → IGW      │
│  Route Table Privada:  10.0.0.0/16 → local (apenas rota local)    │
│                        (+ 0.0.0.0/0 → NAT Gateway, se precisar)   │
└───────────────────────────────────────────────────────────────────┘
Para alta disponibilidade, repetir o par de subnets em us-east-1b
(pública 10.0.3.0/24 e privada 10.0.4.0/24), como fiz no laboratório.
```

### Respostas às questões-guia

- **Bloco CIDR escolhido e justificativa:** `10.0.0.0/16`. É uma faixa privada (RFC 1918) com 65.536 endereços, então sobra muito espaço para crescer. Cada subnet é um `/24` (256 endereços, 251 utilizáveis na AWS) e cabem até 256 subnets dentro da VPC sem sobreposição.
- **Por que a API fica na subnet pública:** ela precisa receber requisições HTTP da internet na porta 3000. A subnet é pública porque a route table dela tem `0.0.0.0/0 → IGW` e a instância recebe IP público.
- **Por que o banco fica na subnet privada:** só a API precisa falar com o banco. Sem rota para o IGW e sem IP público, ninguém de fora alcança o PostgreSQL, mesmo que alguém erre uma regra do Security Group. São duas camadas de proteção (rede + SG).
- **Como o banco acessa a internet (atualizações):** por um **NAT Gateway** na subnet pública. A route table privada ganha `0.0.0.0/0 → NAT`, e o banco consegue *sair* para a internet (baixar patches) sem que ninguém de fora consiga *entrar*. Em RDS gerenciado, a própria AWS cuida dos patches.
- **Porta SSH aberta para 0.0.0.0/0 — adequado ou não:** não. Deixaria o servidor exposto a robôs que fazem força bruta e varredura o tempo todo. O correto é liberar a porta 22 apenas para o IP do administrador (`MEU_IP/32`) ou usar um bastion host, ou ainda o SSM Session Manager, sem porta aberta.
- **O que acontece sem rota para o IGW:** a subnet "pública" vira privada na prática. A EC2 até pode ter IP público, mas o tráfego não tem caminho de ida e volta para a internet, então a API fica inacessível e a instância não consegue baixar pacotes no `user_data`.

## Parte 2 — Discussão: Público vs Privado

### Classificação dos componentes

| Componente | Público ou Privado | Justificativa |
|---|---|---|
| API (Node.js) | Pública | Precisa receber requisições HTTP dos clientes pela internet. Em uma arquitetura com Load Balancer, poderia ir para a privada, deixando só o LB exposto. |
| Banco (PostgreSQL) | Privado | Guarda os dados sensíveis. Só a API acessa, pela porta 5432, liberada apenas para o SG da API. |
| Cache (Redis) | Privado | Uso interno da API, sem autenticação forte por padrão; exposto, permitiria ler ou apagar dados em memória. |
| Load Balancer | Público | É o ponto de entrada do tráfego externo e distribui as requisições para as instâncias. |
| Worker (background jobs) | Privado | Não recebe tráfego de fora; só consome filas e o banco. Se precisar chamar APIs externas, sai pelo NAT Gateway. |
| Bastion Host | Público | É a porta de entrada controlada para o SSH nos recursos privados. Fica na pública, com a porta 22 liberada só para o IP dos administradores. |

**Conclusões da discussão:** colocar tudo na subnet pública "funciona", mas expõe componentes que não precisam estar expostos e viola o menor privilégio em rede. Em produção, o ideal são pelo menos 2 subnets públicas e 2 privadas em AZs diferentes, para alta disponibilidade.
