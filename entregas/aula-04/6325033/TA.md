# TA — Trabalho Anterior | Aula 04: VPC, Networking e EC2

**Aluno:** Renan Dias  
**RA:** 6325033  
**Data:** 11/12/2026

Respostas das questões de verificação do `TA.md` da aula, com justificativa de cada alternativa escolhida.

---

## Questão 1

**Por que a equipe TechNova NÃO deve usar a VPC padrão para sua infraestrutura de produção?**

- [ ] A) Porque a VPC padrão tem um custo mensal alto
- [ ] B) Porque a VPC padrão não permite criar instâncias EC2
- [x] C) Porque a VPC padrão não oferece isolamento adequado — todos os recursos ficam expostos na mesma rede sem segmentação entre público e privado
- [ ] D) Porque a VPC padrão só funciona na região us-east-1

**Resposta: C) Porque a VPC padrão não oferece isolamento adequado — todos os recursos ficam expostos na mesma rede sem segmentação entre público e privado**

**Justificativa:** A VPC padrão não segmenta a rede: sem separação entre subnets públicas e privadas, os recursos ficam expostos sem o isolamento que produção exige.

## Questão 2

**Qual é a diferença fundamental entre uma subnet pública e uma subnet privada na AWS?**

- [ ] A) A subnet pública tem mais IPs disponíveis que a privada
- [ ] B) A subnet pública fica em uma AZ diferente da privada
- [x] C) A subnet pública tem uma rota para o Internet Gateway na sua Route Table, permitindo comunicação com a internet
- [ ] D) A subnet pública usa CIDR /16 e a privada usa CIDR /24

**Resposta: C) A subnet pública tem uma rota para o Internet Gateway na sua Route Table, permitindo comunicação com a internet**

**Justificativa:** O que torna a subnet pública é a rota para o Internet Gateway na Route Table; sem essa rota, ela é privada.

## Questão 3

**Security Groups na AWS são considerados "stateful". O que isso significa na prática?**

- [ ] A) Que as regras são salvas permanentemente e não podem ser alteradas
- [x] B) Que se uma regra permite tráfego de entrada em uma porta, a resposta de saída é automaticamente permitida sem necessidade de regra explícita
- [ ] C) Que o Security Group mantém log de todas as conexões realizadas
- [ ] D) Que é necessário criar regras de entrada e saída para cada conexão funcionar

**Resposta: B) Que se uma regra permite tráfego de entrada em uma porta, a resposta de saída é automaticamente permitida sem necessidade de regra explícita**

**Justificativa:** Stateful significa que o Security Group lembra a conexão permitida na entrada e libera a resposta de saída automaticamente.

## Questão 4

**Qual é a função do User Data em uma instância EC2?**

- [ ] A) Armazenar dados do usuário (documentos, fotos) no disco da instância
- [ ] B) Definir as credenciais de login do usuário root
- [x] C) Executar um script automaticamente no primeiro boot da instância, permitindo instalar software e configurar a aplicação sem intervenção manual
- [ ] D) Fazer backup automático dos dados da instância para o S3

**Resposta: C) Executar um script automaticamente no primeiro boot da instância, permitindo instalar software e configurar a aplicação sem intervenção manual**

**Justificativa:** User Data é o script executado no primeiro boot da EC2, instalando software e configurando a aplicação sem intervenção manual.
