# Trabalho em Aula — Aula 08: GitHub Actions e CI Pipelines

**Aluno:** Yuri Sanches  
**RA:** 6325238  
**Data:** 10/12/2026

## Parte 1 — Design de Pipeline CI

### Estágios do pipeline (em ordem)

| Estágio | O que verifica | Obrigatório? | Tempo estimado |
|---|---|:---:|:---:|
| 1. Checkout | Baixa o código do repositório | Sim | 10 segundos |
| 2. Instalação | Instala as dependências do projeto | Sim | 30 segundos |
| 3. Lint | Verifica erros de código e padrões de escrita | Sim | 20 segundos |
| 4. Testes | Executa os testes automatizados da aplicação | Sim | 40 segundos |
| 5. Build | Verifica se a aplicação e a imagem Docker conseguem ser construídas | Sim | 1 minuto |
| 6. Análise de segurança | Verifica dependências com vulnerabilidades conhecidas | Sim | 30 segundos |
| 7. Relatório | Apresenta o resultado das verificações | Não | 10 segundos |

### Diagrama do pipeline

```text
       [Push / Pull Request]
                |
                v
        [Checkout do código]
                |
                v
       [Instalação das dependências]
                |
                v
            [Lint]
                |
                v
        [Testes automatizados]
                |
                v
          [Build Docker]
                |
                v
       [Análise de segurança]
                |
                v
           [Resultado]
                |
          +-----+-----+
          |           |
        Sucesso      Falha
          |           |
          v           v
      Pode fazer   Bloqueia o
        merge       merge
```

### Respostas

**1. O pipeline deve rodar em push para main, em PRs, ou ambos?**

Deve rodar nos dois casos. Nos Pull Requests, para verificar o código antes de ser integrado, e nos pushes para a branch main, para garantir que o código continua funcionando.

**2. Um PR deve ser bloqueado quando?**

Quando alguma verificação obrigatória falhar, como lint, testes automatizados, build ou análise de segurança. Assim, evitamos integrar código com problemas.

**3. Como o time fica sabendo que algo quebrou?**

Por meio das notificações do GitHub Actions, que mostram se o pipeline passou ou falhou. Os desenvolvedores também podem consultar os logs para identificar e corrigir os erros.

## Parte 2 — Análise de Segurança de Credenciais

### Cenário 1 — O `.env` esquecido

**O que aconteceu?**

O desenvolvedor adicionou o arquivo `.env` ao repositório sem perceber que ele continha credenciais pessoais da AWS. Mesmo depois de deletar o arquivo, as informações continuam no histórico do Git.

**Impacto:**

Um atacante pode utilizar as credenciais para acessar recursos da AWS, consultar dados, criar serviços, modificar infraestrutura e gerar custos indevidos.

**Como prevenir:**

Adicionar o arquivo `.env` ao `.gitignore`, utilizar variáveis de ambiente e armazenar credenciais em serviços seguros, como o GitHub Secrets ou AWS Secrets Manager.

**Como detectar:**

Utilizar ferramentas de varredura de secrets, como GitHub Secret Scanning, e monitorar os acessos e atividades da conta AWS.

**As credenciais continuam seguras após a deleção?**

Não. É necessário revogar as credenciais expostas e gerar novas chaves, pois a exclusão do arquivo não apaga seu conteúdo do histórico do Git.

### Cenário 2 — O workflow indiscreto

**O que aconteceu?**

O desenvolvedor colocou informações secretas diretamente nos logs do GitHub Actions usando comandos `echo`.

**Impacto:**

As credenciais podem ser expostas caso a máscara do GitHub não consiga reconhecer o conteúdo, permitindo que pessoas não autorizadas utilizem essas informações.

**Como prevenir:**

Nunca imprimir secrets nos logs, mesmo que o GitHub tente mascará-los. Utilizar as credenciais somente nas etapas que realmente precisam delas.

**Como detectar:**

Verificar os logs dos workflows, procurar possíveis exposições e utilizar ferramentas de detecção de secrets.

**O GitHub mascara secrets 100%?**

Não. A máscara pode ser contornada por alterações no conteúdo, como codificação em Base64, divisão em partes ou exposição de trechos da informação.

### Cenário 3 — O PR do fork

**O que aconteceu?**

Um colaborador externo tentou adicionar um código malicioso ao workflow para enviar as credenciais da AWS para um servidor externo.

**Impacto:**

Se as credenciais fossem disponibilizadas ao código malicioso, o atacante poderia acessar recursos da AWS, modificar serviços e roubar informações.

**Como prevenir:**

Não disponibilizar secrets para workflows de Pull Requests de forks, revisar alterações antes de aprová-las, limitar permissões dos tokens e utilizar ambientes protegidos para operações sensíveis.

**Como detectar:**

Analisar os arquivos de workflow modificados nos Pull Requests, verificar os logs do GitHub Actions e monitorar atividades suspeitas na AWS.

**O GitHub passa secrets para workflows de PRs de forks?**

Normalmente, não. O GitHub não disponibiliza os secrets do repositório para workflows executados a partir de forks, evitando que colaboradores externos tenham acesso direto às credenciais.

## Conclusão

A atividade mostrou a importância de automatizar os testes e verificações antes de integrar alterações ao projeto.

Também aprendemos que as credenciais devem ser protegidas durante todo o desenvolvimento, pois mesmo quando um arquivo é deletado ou uma informação é mascarada nos logs, ainda pode existir risco de exposição.

O GitHub Actions permite automatizar essas verificações, melhorar a segurança e diminuir erros durante o desenvolvimento e a entrega de aplicações.