  
\# Trabalho em Aula — Aula 04: Arquitetura de Rede da TechNova

\*\*Aluno:\*\* Luiza Carneiro Rolfsen  
\*\*RA:\*\* 6325257  
\*\*Data:\*\* 05/12/2026

\#\# Parte 1 — Desenhar a Arquitetura

\#\#\# Diagrama da rede

VPC: 10.0.0.0/16  
│  
├── SUBNET PÚBLICA: 10.0.1.0/24  
│   │  
│   ├── API Node.js  
│   │   └── Porta 3000  
│   │       Origem: 0.0.0.0/0  
│   │  
│   ├── Load Balancer  
│   │  
│   ├── Bastion Host  
│   │   └── Porta 22  
│   │       Origem: IPs autorizados  
│   │  
│   └── Route Table Pública  
│       ├── 10.0.0.0/16 → local  
│       └── 0.0.0.0/0 → Internet Gateway  
│  
├── SUBNET PRIVADA: 10.0.2.0/24  
│   │  
│   ├── PostgreSQL  
│   │   └── Porta 5432  
│   │       Origem: Security Group da API  
│   │  
│   ├── Redis  
│   │  
│   ├── Worker  
│   │  
│   └── Route Table Privada  
│       ├── 10.0.0.0/16 → local  
│       └── 0.0.0.0/0 → NAT Gateway (opcional)  
│  
└── Internet Gateway (IGW)  
    └── Conectado à VPC

\#\#\# Respostas às questões-guia

* Bloco CIDR escolhido e justificativa: 10.0.0.0/16, pois oferece uma ampla faixa de endereços IP, permitindo criar várias subnets e adicionar novos recursos futuramente.  
* Por que a API fica na subnet pública: precisa receber requisições dos usuários pela internet.  
* \- Por que o banco fica na subnet privada: não deve ser acessado diretamente pela internet; somente a API precisa se comunicar com ele.  
* Como o banco acessa a internet (atualizações):O banco de dados pode acessar a internet por meio de um NAT Gateway, permitindo baixar atualizações e patches de segurança sem ficar diretamente exposto a conexões externas.   
* Porta SSH aberta para 0.0.0.0/0 — adequado ou não: Não é adequado deixar a porta SSH aberta para 0.0.0.0/0, pois isso permite tentativas de conexão de qualquer endereço da internet. O acesso deve ser restrito aos administradores, por meio de IPs autorizados ou de um Bastion Host.   
* O que acontece sem rota para o IGW: Sem a rota para o Internet Gateway na Route Table pública, a API não conseguirá estabelecer comunicação com a internet por meio dessa rota, ficando inacessível externamente. 

\#\# Parte 2 — Discussão: Público vs Privado

\#\#\# Classificação dos componentes

| Componente | Público ou Privado | Justificativa |
| ----- | ----- | ----- |
| API (Node.js) | Pública | Precisa receber requisições dos usuários pela internet. |
| Banco (PostgreSQL) | Privado | Armazena dados e deve aceitar conexões somente de componentes autorizados, como a API. |
| Cache (Redis) | Privado | Armazena dados temporários e deve ser acessado somente por componentes internos autorizados. |
| Load Balancer | Público | Recebe requisições externas e distribui o tráfego entre as instâncias da API. |
| Worker (background jobs) | Privado | Executa tarefas em segundo plano e não precisa receber conexões externas diretamente. |
| Bastion Host | Público | Permite o acesso administrativo aos recursos privados sem expor diretamente esses recursos à internet. |

