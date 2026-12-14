# Trabalho em Aula — Aula 13: Microserviços e Pipeline End-to-End

**Aluno:** Matheus Mantovani  
**RA:** 1120245  
**Data:** 2026-11-14

---

## Questões

### Questão 1 — Característica central dos microserviços

A alternativa correta é **b) Dividir o sistema em serviços pequenos e independentes, cada um com responsabilidade única e deploy próprio**. Microserviços não definem qual banco de dados usar (podem ser SQL ou NoSQL), não exigem um único container maior, e definitivamente não eliminam a necessidade de testes. A característica essencial é a independência: cada serviço tem seu escopo claro, pode ser desenvolvido e deployado sem coordenar com outros times, e falha de forma isolada sem derrubar o sistema inteiro.

### Questão 2 — Rota de envio de notificação

A resposta correta é **c) POST /notifications/send**. O contrato do `technova-notifications` define que o `POST /notifications/send` recebe os dados do pedido (orderId, customerEmail, type, message) e registra a notificação. O `GET /notifications` lista as notificações já enviadas, e o `GET /health` serve apenas para health check — não recebe dados de pedido.

### Questão 3 — try/catch com timeout na comunicação inter-serviço

A alternativa correta é **b) Para que a falha ou indisponibilidade do serviço de notificações não impeça a criação do pedido (resiliência)**. Esta é a regra de ouro da comunicação inter-serviço: o fluxo crítico (criar pedido) não pode ser bloqueado pelo fluxo secundário (enviar notificação). Se o `technova-notifications` estiver fora do ar, o pedido ainda deve ser criado com `notification.sent: false`. O try/catch com timeout implementa um circuit breaker simplificado: aguarda no máximo 5 segundos pela notificação, e se falhar, registra o erro no log e segue com o pedido.

### Questão 4 — EC2 fazendo docker pull do ECR no Learner Lab

A resposta correta é **c) Associando o perfil pré-existente `LabInstanceProfile` à instância e fazendo login no ECR no userdata**. O AWS Academy Learner Lab não permite criar roles IAM, mas disponibiliza o `LabInstanceProfile` — um instance profile pré-configurado com as permissões necessárias para acessar recursos AWS dentro do Lab, incluindo ECR. O userdata da instância faz `aws ecr get-login-password | docker login` usando as credenciais temporárias do perfil associado, sem precisar de credenciais fixas no disco.

### Questão 5 — Pipeline end-to-end

A alternativa correta é **b) Que ela cobre toda a esteira — do commit (lint/test/build/push) até o deploy, health check e validação E2E em produção**. Uma pipeline end-to-end não pula etapas: cada stage (lint, test, build, push ECR, terraform apply, deploy, health check, e2e test) só executa se o anterior passou. Isso garante que nada vai para produção sem passar pela validação completa, e que problemas são detectados na etapa mais próxima da sua origem — um erro de lint não chega até o deploy.

---

## Reflexão da Aula

A aula de microserviços materializou um conceito que estava abstrato: a independência de deploy é o benefício central, não a separação técnica em si. No projeto Moodle, o serviço ainda é monolítico (tudo em um container), mas entender como o `technova-notifications` se comunica com o `technova-api` via contrato HTTP bem definido mostra o caminho para uma eventual decomposição. O ponto mais prático da aula foi o pipeline end-to-end: a ideia de que um commit inicia uma cadeia que só termina com validação em produção é exatamente o que diferencia DevOps de "subir manualmente no servidor". O health check script criado esta semana é a peça que fecha esse loop — sem ele, o pipeline não sabe se o deploy funcionou de fato.

