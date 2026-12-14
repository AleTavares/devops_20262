# **Trabalho em Aula — Aula 13: Microserviço com Pipeline E2E**

**Aluno:** Luiza Carneiro Rolfsen  
**RA:** 6325257  
**Data:** 10/12/2026

## **Objetivo**

Descrever a estrutura proposta para o microserviço independente `technova-notifications` e seu fluxo de CI/CD, desde a implementação da API e dos testes até a publicação da imagem no Amazon ECR, provisionamento da EC2 com Terraform, integração com `technova-api` e validação E2E.

> **Nota sobre as evidências:** este documento organiza a solução técnica e os critérios de validação. Como não foram fornecidos links de repositório, logs de execução, capturas de tela ou resultados reais da AWS, não declaro como concluídas etapas que dependem de execução. Os itens de checklist devem ser marcados após a respectiva validação no ambiente.

---

## **1\. Estrutura do projeto**

A estrutura do microserviço é:

```
technova-notifications/
├── src/
│   ├── routes/
│   │   └── notifications.js
│   ├── services/
│   │   └── notificationService.js
│   └── server.js
├── tests/
│   ├── notifications.test.js
│   └── service.test.js
├── .eslintrc.json
├── .dockerignore
├── Dockerfile
├── docker-compose.yml
├── package.json
└── README.md
```

O projeto utiliza Node.js e Express. As dependências de execução são `express`, `cors` e `dotenv`. Para desenvolvimento e qualidade, são utilizadas `jest`, `supertest`, `eslint` e `nodemon`.

Os scripts definidos no `package.json` são:

* `npm start`: inicia o servidor.  
* `npm run dev`: inicia o servidor com Nodemon.  
* `npm test`: executa os testes Jest com relatório de cobertura.  
* `npm run lint`: verifica o código com ESLint.

## **2\. Implementação da API**

O serviço é executado por padrão na porta `3001` e disponibiliza as seguintes rotas:

| Método | Endpoint | Finalidade | Resposta esperada |
| ----- | ----- | ----- | ----- |
| GET | `/health` | Verificar a saúde do serviço | HTTP 200 e status `healthy` |
| POST | `/notifications/send` | Registrar uma notificação | HTTP 201 quando os campos forem válidos |
| GET | `/notifications` | Listar notificações | HTTP 200 e quantidade total |
| GET | `/notifications/:orderId` | Consultar notificações de um pedido | HTTP 200 e notificações do pedido |

A rota de envio recebe `orderId`, `customerEmail`, `type` e `message`. Se algum campo obrigatório estiver ausente, retorna HTTP 400\. Quando os dados são válidos, o `notificationService` cria o registro com identificador, status `sent` e data de criação.

O serviço mantém os registros em memória, permitindo criar, listar, filtrar por pedido e limpar os dados nos testes. Essa implementação atende ao exercício, mas não representa armazenamento persistente: os registros são perdidos quando o processo é reiniciado.

## **3\. Testes automatizados e qualidade**

Os testes com Jest e Supertest verificam:

1. Se `GET /health` retorna HTTP 200, status `healthy` e o nome correto do serviço.  
2. Se `POST /notifications/send` cria uma notificação válida e retorna HTTP 201\.  
3. Se o envio sem todos os campos obrigatórios retorna HTTP 400\.  
4. Se `GET /notifications` lista os registros criados.

O serviço deve limpar seu estado antes de cada teste, evitando que os resultados dependam da execução anterior. Também foi prevista a configuração do Jest com cobertura mínima de 80% para branches, functions e lines.

O ESLint utiliza as regras recomendadas, com ponto e vírgula obrigatório e aspas simples. Antes de criar a imagem, devem ser executados:

```
npm run lint
npm test
```

A etapa só deve ser considerada validada quando os testes passarem e o lint não apresentar erros.

## **4\. Containerização**

O Dockerfile utiliza três estágios:

* **dependencies:** instala somente as dependências necessárias à execução.  
* **test:** instala as dependências de desenvolvimento, executa lint e testes.  
* **production:** copia apenas os arquivos necessários à execução, utiliza usuário não-root e configura o health check.

A imagem expõe a porta `3001`, define `NODE_ENV=production` e inicia o serviço com `node src/server.js`. O `.dockerignore` exclui `node_modules`, arquivos de log, diretório `.git`, testes, cobertura e `.env`.

Comandos previstos para validar o container:

```
docker build -t technova-notifications:local .
docker run -d -p 3001:3001 --name notif-test technova-notifications:local
curl http://localhost:3001/health
docker stop notif-test
docker rm notif-test
```

O resultado esperado do `curl` é uma resposta JSON com `status: "healthy"` e `service: "technova-notifications"`.

## **5\. Pipeline CI e publicação no Amazon ECR**

O workflow `.github/workflows/notifications-ci.yml` foi planejado com três jobs encadeados:

1. **Lint:** instala as dependências com `npm ci` e executa `npm run lint`.  
2. **Test:** depende do job de lint, executa `npm test` e publica o relatório de cobertura como artefato.  
3. **Build & Push:** depende dos testes, configura as credenciais temporárias do AWS Academy Learner Lab, autentica no Amazon ECR e publica a imagem Docker.

O workflow é acionado por `push` nas branches `main` e `develop` e por `pull_request` direcionado à `main`, limitado a alterações dentro de `technova-notifications/`.

A autenticação AWS precisa utilizar os secrets:

* `AWS_ACCESS_KEY_ID`  
* `AWS_SECRET_ACCESS_KEY`  
* `AWS_SESSION_TOKEN`

O token de sessão é necessário porque o Learner Lab utiliza credenciais temporárias. A região definida no exercício é `us-east-1`.

As tags de imagem previstas são `sha-<commit>` e `latest` na branch padrão. A tag baseada no commit permite identificar exatamente a versão publicada. Para deploys controlados, é preferível referenciar uma tag imutável baseada no SHA em vez de depender exclusivamente de `latest`.

## **6\. Infraestrutura com Terraform**

A infraestrutura prevista em `terraform/notifications/` contém:

```
terraform/
└── notifications/
    ├── main.tf
    ├── variables.tf
    ├── outputs.tf
    └── userdata.sh
```

O Terraform provisiona:

* Um Security Group com acesso à porta `3001` para o serviço e acesso SSH limitado pelo CIDR configurado.  
* Uma instância EC2 `t2.micro`.  
* O perfil IAM pré-existente `LabInstanceProfile`, utilizado pela instância para obter credenciais e baixar a imagem do ECR.  
* Um script `userdata.sh` que instala Docker e AWS CLI, autentica no ECR, baixa a imagem e inicia o container.

A região padrão é `us-east-1`. Os parâmetros que precisam ser informados incluem AMI, nome da key pair e imagem Docker do ECR. Os outputs disponibilizam IP público, ID da instância, URL do serviço e URL do health check.

Validações previstas:

```
cd terraform/notifications
terraform init
terraform fmt -check
terraform validate
terraform plan
```

O `terraform apply` deve ser executado somente com as credenciais temporárias válidas do Learner Lab e com os valores necessários configurados.

**Atenção:** o exemplo de Security Group da atividade usa `0.0.0.0/0` para a porta `3001` e define `0.0.0.0/0` como valor padrão de SSH. Para um ambiente real, o acesso deve ser restringido. No laboratório, o valor de `allowed_ssh_cidr` deve ser substituído pelo IP/CIDR autorizado, evitando exposição desnecessária.

## **7\. Pipeline CD e deploy automatizado**

O workflow `.github/workflows/notifications-cd.yml` foi estruturado para iniciar após a conclusão bem-sucedida do workflow de CI na branch `main`.

O processo previsto é:

1. Configurar credenciais temporárias do Learner Lab.  
2. Autenticar no Amazon ECR.  
3. Inicializar o Terraform e aplicar a infraestrutura de staging.  
4. Obter o IP público da instância.  
5. Aguardar a inicialização e consultar `/health`, repetindo a tentativa até o limite configurado.  
6. Após staging, aplicar a infraestrutura de produção e validar novamente o health check.

Os secrets adicionais previstos são `AMI_ID` e `KEY_NAME`, além das credenciais AWS. Os ambientes `staging` e `production` podem utilizar as proteções e aprovações configuradas no GitHub Environments.

O deploy só deve ser considerado bem-sucedido quando o endpoint `/health` responder com HTTP 200\. Caso a verificação falhe, o workflow deve falhar e impedir que a execução seja tratada como uma implantação validada.

## **8\. Comunicação entre os serviços**

A integração é realizada por HTTP. Ao criar um pedido, o `technova-api` envia uma requisição `POST` para:

```
${NOTIFICATIONS_URL}/notifications/send
```

O corpo enviado contém:

* `orderId`: identificador do pedido criado.  
* `customerEmail`: e-mail do cliente.  
* `type`: tipo da notificação, como `order_created`.  
* `message`: mensagem relacionada ao pedido.

A URL do serviço de notificações é configurada pela variável de ambiente `NOTIFICATIONS_URL`. No Docker Compose, os serviços podem se comunicar pelo nome do serviço na rede interna:

```
http://technova-notifications:3001
```

A integração foi desenhada com tratamento de erro: se o serviço de notificações estiver indisponível, o pedido não deve falhar por esse motivo. A API registra `notificationSent: false` e registra o erro, preservando a resiliência do fluxo de criação de pedidos.

## **9\. Testes End-to-End**

O teste E2E valida o fluxo completo:

1. Envia uma requisição para criar um pedido no `technova-api`.  
2. Confirma que a API retornou HTTP 201 e `notificationSent: true`.  
3. Obtém o identificador do pedido.  
4. Consulta `technova-notifications` usando esse identificador.  
5. Confirma que a notificação foi registrada com o tipo e o e-mail esperados.

Também estão previstos testes para múltiplos pedidos e para o health check dos dois serviços.

O script `scripts/run-e2e.sh` sobe os serviços com Docker Compose, verifica os endpoints de saúde, executa os testes E2E e encerra os containers ao final.

Comando de execução:

```
npx jest tests/e2e/ --runInBand
```

A validação E2E depende de os dois serviços estarem ativos e acessíveis pelas URLs configuradas em `API_URL` e `NOTIFICATIONS_URL`.

## **10\. Checklist de conclusão**

Marcar cada item somente depois de executar e conferir o resultado correspondente.

* Microserviço `technova-notifications` inicia localmente com `npm start`.  
* Testes unitários passam com `npm test`.  
* Lint passa com `npm run lint`.  
* Container é construído e executa corretamente.  
* Endpoint `/health` responde HTTP 200 no container.  
* Pipeline CI executa lint e testes.  
* Imagem é publicada no Amazon ECR.  
* Terraform passa em `terraform validate`.  
* Instância EC2 é provisionada com o Security Group e `LabInstanceProfile`.  
* Pipeline CD realiza deploy e health check em staging.  
* Deploy de produção é executado e validado.  
* `technova-api` consegue disparar notificações.  
* Testes E2E validam o fluxo pedido → notificação.

## **11\. Evidências**

Preencher com os links e registros reais após a execução:

* **Repositório / PR:** \[inserir link\]  
* **Execução do GitHub Actions (CI):** \[inserir link da execução\]  
* **Amazon ECR:** \[inserir link ou captura do repositório e das tags\]  
* **Terraform:** \[inserir saída de `terraform validate` e evidência do provisionamento\]  
* **Health check da EC2:** \[inserir URL e captura/resposta HTTP\]  
* **Execução do GitHub Actions (CD):** \[inserir link da execução\]  
* **Integração e E2E:** \[inserir saída dos testes ou captura\]

## **12\. Observações e cuidados**

* O armazenamento de notificações fornecido no código-base é em memória; não oferece persistência entre reinicializações.  
* O `LabInstanceProfile` deve possuir as permissões necessárias para autenticar no ECR e baixar a imagem.  
* As credenciais do Learner Lab são temporárias e precisam estar válidas durante as operações na AWS.  
* O exemplo de deploy utiliza a tag `latest`; para rastreabilidade e rollback mais seguro, é recomendável fixar a imagem pelo SHA do commit.  
* O workflow de CD deve ser revisado para garantir que o diretório Terraform, o arquivo de variáveis e o estado sejam consistentes entre os jobs de staging e produção. Em runners separados, o estado local do Terraform não é compartilhado automaticamente entre execuções/jobs; deve-se configurar backend remoto ou outro mecanismo apropriado antes de depender de outputs de uma execução anterior.  
* O código de integração apresentado é uma referência para adaptação à rota e à lógica já existentes no `technova-api`; deve-se evitar substituir inadvertidamente a implementação atual de criação de pedidos.  
* Ao terminar os testes no Learner Lab, executar `terraform destroy` no diretório da infraestrutura e confirmar que os recursos foram removidos, evitando consumo desnecessário de créditos.

## **Conclusão**

A solução proposta separa o serviço de notificações da API principal e estabelece um fluxo DevOps completo: implementação, testes, containerização, CI com publicação no Amazon ECR, infraestrutura como código, deploy automatizado e testes E2E. A conclusão efetiva da atividade depende da execução dos comandos, da validação dos workflows e da inclusão das evidências reais nos campos indicados.

