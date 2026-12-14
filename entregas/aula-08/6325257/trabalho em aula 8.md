# **Trabalho em Aula — Aula 08: GitHub Actions e CI Pipelines**

**Aluno:** Luiza Carneiro Rolfsen  
**RA:** 6325257  
**Data:** 10/12/2026

## **Parte 1 — Design de Pipeline CI**

### **Estágios do pipeline (em ordem)**

O pipeline será executado em etapas sequenciais. Cada etapa valida uma parte da aplicação antes de permitir que as alterações sejam integradas à branch principal.

| Estágio | O que verifica | Obrigatório? | Tempo estimado |
| ----- | ----- | ----- | ----- |
| 1\. Checkout | Baixa o código do repositório para o runner do GitHub Actions. | Sim | 10–20 segundos |
| 2\. Configuração do Node.js | Configura a versão do Node.js utilizada pelo projeto. | Sim | 20–40 segundos |
| 3\. Instalação de dependências | Executa `npm ci` para instalar as dependências conforme o arquivo de lock. | Sim | 30–60 segundos |
| 4\. Lint e análise estática | Verifica problemas de estilo, sintaxe e possíveis erros identificáveis pelo linter. | Sim | 10–30 segundos |
| 5\. Testes automatizados | Executa os testes existentes para verificar se as funcionalidades continuam funcionando. | Sim | 20–60 segundos |
| 6\. Verificação de dependências e segredos | Analisa vulnerabilidades conhecidas nas dependências e procura credenciais expostas no código. | Sim | 20–60 segundos |
| 7\. Build da imagem Docker | Verifica se a imagem da aplicação pode ser construída corretamente usando o Dockerfile. | Sim | 30–90 segundos |

Os tempos são estimativas e podem variar conforme o tamanho das dependências, a quantidade de testes e o desempenho do runner.

**Comportamento em caso de falha:**

* Se o checkout, a configuração ou a instalação falhar, o pipeline é interrompido, pois as próximas etapas não podem ser executadas corretamente.  
* Se o lint ou os testes falharem, o pipeline deve falhar e bloquear o merge.  
* Se a verificação encontrar uma vulnerabilidade crítica ou um segredo exposto, o merge deve ser bloqueado até a correção. Alertas de menor gravidade podem ser informativos, conforme a política do projeto.  
* Se o build Docker falhar, o pipeline deve falhar e bloquear o merge.

### **Diagrama do pipeline**

```
[Pull Request / Push na main]
             |
             v
       [Checkout]
             |
             v
   [Configurar Node.js]
             |
             v
    [Instalar dependências]
             |
             v
          [Lint]
             |
             v
     [Testes automatizados]
             |
             v
 [Verificar dependências e segredos]
             |
             v
       [Build Docker]
             |
       +-----+-----+
       |           |
    Sucesso      Falha
       |           |
       v           v
  CI aprovado   CI reprovado
       |           |
       v           v
 Merge permitido  Corrigir e executar
                  novamente o pipeline
```

### **Respostas**

**O pipeline deve rodar em:**

O pipeline deve rodar nos Pull Requests direcionados à branch `main` e também em pushes realizados diretamente na `main`. Assim, as alterações são verificadas antes de serem integradas e a branch principal continua sendo validada após cada atualização.

**Um PR deve ser bloqueado quando:**

Quando qualquer verificação obrigatória falhar, como lint, testes automatizados, análise de segurança ou build Docker. Também deve ser bloqueado quando houver uma revisão obrigatória pendente, caso essa regra esteja configurada no repositório.

**Como o time fica sabendo que quebrou:**

O GitHub Actions apresenta o resultado de cada execução na aba Actions e no próprio Pull Request, indicando quais etapas passaram ou falharam. O time também pode receber notificações do GitHub por e-mail ou acompanhar alertas configurados no repositório.

## **Parte 2 — Análise de Segurança de Credenciais**

### **Cenário 1 — O `.env` esquecido**

**O que aconteceu (causa raiz):**

O desenvolvedor adicionou ao repositório um arquivo `.env` contendo credenciais AWS pessoais. Como utilizou `git add .`, o arquivo foi incluído no commit e enviado para a branch `main`. A exclusão em um commit posterior não remove o conteúdo dos commits anteriores.

**Impacto:**

As credenciais continuam presentes no histórico do Git e podem ser recuperadas por alguém que tenha acesso ao repositório. Um atacante que obtenha as chaves AWS pode tentar acessar os serviços e recursos da conta, conforme as permissões associadas a essas credenciais. Isso pode resultar em acesso indevido, alteração ou exclusão de recursos e custos não autorizados.

**As credenciais estão seguras após o commit de deleção?**

Não. O histórico do Git mantém o commit original, portanto a simples exclusão do arquivo não invalida as credenciais. É necessário revogar ou desativar as chaves expostas e gerar novas credenciais, quando necessário.

**Como prevenir:**

* Adicionar `.env` ao `.gitignore`.  
* Utilizar um gerenciador de segredos ou variáveis protegidas do ambiente, em vez de armazenar credenciais no código.  
* Configurar ferramentas de detecção de segredos antes do commit e no repositório.  
* Aplicar o princípio do menor privilégio às credenciais.  
* Sempre que possível, utilizar credenciais temporárias e mecanismos como OIDC em pipelines, evitando chaves AWS permanentes.

Nenhuma medida isolada garante prevenção de 100%. A proteção mais eficaz é combinar essas práticas e evitar que credenciais sejam armazenadas no repositório.

**Como detectar**

Utilizar ferramentas de secret scanning do GitHub ou ferramentas específicas de análise do repositório. Também é possível monitorar o uso das credenciais por meio do AWS CloudTrail e de alertas de segurança. Caso uma chave seja identificada como exposta, deve ser revogada imediatamente.

### **Cenário 2 — O workflow indiscreto**

**O que aconteceu (causa raiz):**

O desenvolvedor adicionou comandos `echo` no workflow para imprimir valores de secrets nos logs do GitHub Actions. Mesmo que o GitHub tente mascarar os valores, imprimir informações sensíveis nos logs é uma prática insegura.

**Impacto:**

As credenciais podem ficar expostas caso o mascaramento não reconheça o valor. Isso pode acontecer, por exemplo, quando o segredo é codificado em Base64, dividido em partes ou transformado antes de ser exibido. Se alguém obtiver esses valores, poderá tentar acessar os serviços correspondentes.

**O GitHub mascara secrets nos logs. Isso é 100% seguro?**

Não. O mascaramento reduz o risco de exposição, mas não garante proteção em todas as situações. Não se deve depender dele como única medida de segurança.

**Como prevenir:**

* Nunca utilizar `echo` ou comandos semelhantes para imprimir secrets.  
* Remover etapas de debug que possam exibir informações sensíveis.  
* Armazenar credenciais somente nos mecanismos próprios de secrets.  
* Conceder aos workflows apenas as permissões necessárias.  
* Revisar alterações nos arquivos de workflow antes de integrá-las.

**Como detectar:**

Revisar os arquivos de workflow e os logs das execuções do GitHub Actions. Também é importante utilizar ferramentas de secret scanning e alertas para identificar possíveis vazamentos. Se uma credencial for exposta, deve ser revogada ou rotacionada imediatamente.

### **Cenário 3 — O PR do fork**

**O que aconteceu (causa raiz):**

Um contribuidor externo criou um fork do repositório e adicionou um comando malicioso ao workflow do Pull Request, tentando enviar as credenciais AWS para um servidor externo.

**O GitHub passa secrets para workflows de PRs de forks?**

Por padrão, o GitHub Actions não disponibiliza os secrets do repositório para workflows disparados por Pull Requests originados de forks. Essa proteção impede que contribuidores externos obtenham diretamente as credenciais armazenadas no repositório.

**Como o atacante poderia tentar contornar essa proteção?**

O atacante poderia tentar induzir um mantenedor a executar código não confiável em um contexto que tenha acesso aos secrets. Um risco importante ocorre com o evento `pull_request_target`: ele pode executar com permissões do repositório de destino. Se o workflow utilizar esse evento e fizer checkout ou executar código do fork sem os cuidados necessários, poderá expor secrets e permissões.

Também pode tentar explorar dependências ou scripts executados pelo workflow para obter acesso indevido.

**Impacto:**

Se o código malicioso for executado em um contexto com acesso aos secrets, o atacante poderá tentar exfiltrar credenciais e utilizá-las para acessar recursos da AWS, de acordo com as permissões concedidas.

**Como prevenir:**

* Não disponibilizar secrets para workflows que executam código não confiável.  
* Utilizar `pull_request` para validar contribuições de forks, sem conceder acesso aos secrets.  
* Ter cuidado com o uso de `pull_request_target`, evitando executar código do fork nesse contexto.  
* Exigir revisão e aprovação de Pull Requests antes do merge.  
* Configurar permissões mínimas para o `GITHUB_TOKEN`.  
* Utilizar ambientes protegidos e exigir aprovação para etapas que tenham acesso a credenciais.  
* Preferir credenciais temporárias e OIDC quando aplicável.

**Como detectar:**

Revisar os arquivos de workflow adicionados ou modificados nos Pull Requests, monitorar as execuções na aba Actions e analisar os logs. Na AWS, o CloudTrail pode ajudar a identificar chamadas e atividades suspeitas realizadas com as credenciais da conta.

## **Conclusão**

Um pipeline CI permite identificar problemas antes que as alterações cheguem à branch principal, reduzindo falhas e tornando o processo de desenvolvimento mais confiável. A segurança das credenciais também depende de boas práticas: não armazenar segredos no código, não exibi-los nos logs, limitar permissões e revisar cuidadosamente workflows que executam código de terceiros.