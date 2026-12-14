\# Trabalho em Aula — Aula 05: RDS e Remote State

\*\*Aluno:\*\* Luiza Carneiro Rolfsen  
\*\*RA:\*\* 6325257  
\*\*Data:\*\* 05/12/2026	

\#\# Parte 1 — Análise dos Incidentes

\#\#\# Cenário A: Perda de Dados

1\. Por que os dados foram perdidos: Os dados foram perdidos porque estavam armazenados na memória RAM da instância EC2, que é volátil e não mantém as informações após uma reinicialização.   
2\. Outros cenários de perda (mín. 3): Encerramento da instância EC2, falha do sistema operacional e falha de energia ou desligamento inesperado.   
3\. Por que "não reiniciar" não resolve: Não reiniciar o EC2 não é uma solução válida, pois a instância pode sofrer falhas, manutenções ou encerramentos inesperados. Os dados precisam estar armazenados em um serviço persistente, independente da instância.   
4\. Dados em memória vs persistentes: A TechNova deve utilizar armazenamento persistente, como o Amazon RDS ou EBS. Para os pedidos da aplicação, o RDS PostgreSQL é adequado, pois mantém os dados mesmo após reinicializações da instância EC2. 

\#\#\# Cenário B: Perda do State

1\. O que acontece com terraform plan sem state: Sem o arquivo state, o Terraform perde o registro dos recursos que gerencia. Ao executar o plan, pode interpretar os recursos existentes como novos e propor sua recriação.   
2\. Risco de terraform apply nessa situação: Executar o terraform apply sem o state pode causar conflitos com recursos já existentes, tentativas de recriação da infraestrutura e custos desnecessários devido à duplicação de recursos.   
3\. Terraform import como solução de emergência: Sim. O terraform import permite importar recursos existentes na AWS para o gerenciamento do Terraform, recuperando o vínculo entre o recurso e o state sem precisar recriá-lo.   
4\. Como prevenir: Utilizar um bucket Amazon S3 para armazenar o Terraform State de forma centralizada, permitindo que todos os desenvolvedores autorizados acessem o mesmo arquivo. Assim, a perda de um computador não compromete o state. 

\#\# Parte 2 — Design da Arquitetura

VPC: 10.0.0.0/16  
│  
├── Availability Zone: us-east-1a  
│   │  
│   ├── Subnet Pública: 10.0.1.0/24  
│   │   └── EC2 \- API Node.js  
│   │       └── Security Group:  
│   │           ├── Porta 22 → IP autorizado do administrador  
│   │           └── Porta 3000 → Internet  
│   │  
│   └── Subnet Privada: 10.0.2.0/24  
│  
├── Availability Zone: us-east-1b  
│   │  
│   └── Subnet Privada: 10.0.3.0/24  
│  
├── DB Subnet Group  
│   └── Utiliza as duas subnets privadas  
│       └── RDS PostgreSQL  
│           └── Porta 5432  
│               Origem: Security Group da EC2  
│  
├── Internet Gateway  
│   └── Conectado à VPC  
│  
└── Recursos fora da VPC  
    │  
    ├── S3 Bucket  
    │   └── Terraform Remote State  
    │  
    └── DynamoDB Table  
        └── Terraform State Locking

\- Componentes acessíveis da internet: A API Node.js, executada na EC2 localizada na subnet pública, recebe requisições externas pela porta 3000\. O acesso SSH pela porta 22 é permitido somente aos administradores autorizados.

\- Componentes isolados: O RDS PostgreSQL fica nas subnets privadas e não aceita conexões diretas da internet. Somente a EC2 pode acessar o banco pela porta 5432, por meio das regras do Security Group.

O S3 e o DynamoDB são serviços gerenciados fora da VPC, protegidos por permissões e políticas de acesso.

\- Por que RDS precisa de 2 AZs: O DB Subnet Group precisa abranger pelo menos duas Availability Zones, permitindo que o RDS tenha opções de posicionamento em zonas diferentes e possibilitando uma futura configuração de alta disponibilidade. Isso não significa que o banco esteja automaticamente configurado em Multi-AZ.

\#\# Parte 3 — Discussão: Conflito Simultâneo

\- Cenários reais onde isso ocorreria: Dois desenvolvedores executando `terraform apply` simultaneamente ou um pipeline de CI/CD executando alterações enquanto um desenvolvedor realiza uma aplicação manualmente.

\- Impacto de um state corrompido: O Terraform pode perder informações sobre os recursos que gerencia, causando planos incorretos, tentativas de recriação de recursos existentes e alterações indesejadas na infraestrutura.

\- Como locking resolve: O locking controla o acesso ao Terraform State, permitindo que apenas uma operação de alteração o utilize por vez. Com o DynamoDB, um desenvolvedor adquire o bloqueio, executa suas alterações e libera o acesso para o próximo desenvolvedor. Dessa forma, são evitados conflitos entre operações simultâneas.

