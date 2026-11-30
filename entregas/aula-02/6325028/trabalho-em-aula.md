# Trabalho em Aula — Aula 02: Docker Compose e IA como Copiloto

**Aluno:** Denise Maider Batista de Macedo  
**RA:** 6325028  
**Disciplina:** DevOps  
**Professor:** Alexandre Tavares  
**Data da aula:** A confirmar

## Parte 1 — Análise do Problema Multi-Container

### Problemas do Rafael (com classificação)

| # | Problema | Classificação |
|---|---|---|
| 1 | Quatro comandos complexos, sujeitos a erros de configuração. | 🟡 Moderado |
| 2 | Dificuldade para lembrar a ordem de inicialização dos containers. | 🔴 Crítico |
| 3 | Senhas espalhadas e diferentes entre os desenvolvedores. | 🔴 Crítico |
| 4 | Risco de perda dos dados armazenados. | 🔴 Crítico |
| 5 | Dificuldade dos novos desenvolvedores para configurar o ambiente. | 🟡 Moderado |

### Design da Solução

| Problema do Rafael | Recurso do Docker Compose que resolve |
|---|---|
| Quatro comandos complexos | Arquivo docker-compose.yml e execução com docker compose up -d. |
| Ninguém lembra a ordem | depends_on com condition: service_healthy e healthcheck. |
| Senhas espalhadas | Variáveis de ambiente em arquivo .env, protegido pelo .gitignore, e modelo .env.example. |
| Dados se perdem | Volume nomeado para persistência dos dados do PostgreSQL. |
| Novos desenvolvedores sofrem | Configuração declarativa, versionada no Git e acompanhada de documentação. |

### Desafio bônus — Arquitetura da solução

```mermaid
flowchart TD
    U[Desenvolvedor] -->|localhost:3000| API
    subgraph NET["Rede bridge: technova-net"]
        API["Container API Node.js / Express"]
        DB["Container PostgreSQL 15"]
        API -->|postgres:5432| DB
    end
    DB --> VOL["Volume nomeado: pgdata"]
    ENV["Arquivo .env"] -.-> API
    ENV -.-> DB
```
A API e o PostgreSQL compartilham uma rede bridge customizada, permitindo a comunicação pelo nome do serviço, sem depender de endereços IP fixos.

O PostgreSQL utiliza um volume nomeado para manter os dados mesmo quando o container é recriado. A API aguarda o banco estar saudável antes de iniciar.

As credenciais são configuradas por variáveis de ambiente. O arquivo .env não deve ser versionado no Git.

O volume nomeado não substitui backups e pode ser removido pelo comando docker compose down -v.

## Parte 2 — Observações sobre a Demonstração do Kiro

A análise abaixo foi elaborada com base no prompt da demonstração e no material teórico da aula, sem acesso ao resultado original gerado pelo Kiro.

### O que o Kiro gerou corretamente?

Com base nos requisitos do prompt, espera-se que o Kiro seja capaz de gerar:

- Estrutura YAML organizada.
- Serviço da API Node.js com Express.
- Serviço do PostgreSQL 15.
- Mapeamento da porta 3000 da API.
- Variáveis de ambiente para conexão com o banco.
- Rede bridge customizada.
- Volume nomeado para persistência dos dados.
- Configuração de dependência entre os serviços.

### O que precisou de ajuste?

Os principais pontos que devem ser revisados no resultado são:

- Versões e disponibilidade das imagens Docker.
- Compatibilidade das variáveis de ambiente entre a API e o PostgreSQL.
- Configuração correta das portas e do hostname do banco.
- Ausência de senhas diretamente no código.
- Sintaxe e estrutura do arquivo YAML.
- Condições de inicialização dos serviços.

### O que a IA não fez mas deveria?

O prompt original não exige explicitamente algumas boas práticas importantes. Por isso, é necessário verificar se a IA incluiu:

- Arquivo .env separado para as credenciais.
- Arquivo .env.example com valores demonstrativos.
- Inclusão do .env no .gitignore.
- Healthchecks para verificar a disponibilidade dos serviços.
- Política de reinicialização restart: unless-stopped.
- depends_on com condition: service_healthy.

### Discussão — respostas

**1. Velocidade vs Qualidade:**

A utilização do Kiro pode acelerar a criação de configurações em comparação com a escrita manual. Entretanto, a qualidade não é garantida apenas pela velocidade. O conteúdo precisa ser revisado, ajustado e testado antes de ser utilizado.

**2. Quando confiar:**

Utilizaria a IA para gerar estruturas iniciais de arquivos YAML, serviços, redes e volumes. Faria uma verificação mais cuidadosa das credenciais, versões das imagens, portas, dependências, segurança e persistência dos dados.

**3. Cenário real (workflow ideal):**

O fluxo ideal seria definir os requisitos, gerar a configuração com a IA, revisar, ajustar, testar e somente depois versionar o arquivo.

Também utilizaria o Spec-Driven Development para organizar requisitos, design, tarefas e implementação, mantendo o controle humano durante todas as etapas.

**4. Limitações:**

Um prompt vago pode gerar configurações incompletas, imagens inadequadas, portas incorretas e ausência de recursos importantes. Quanto mais detalhado for o contexto fornecido, maiores serão as chances de obter uma configuração adequada.

## Conclusões da discussão

### Elementos necessários para o cenário da TechNova

- Serviços da API e do PostgreSQL.
- Rede bridge customizada.
- Volume nomeado para o banco.
- Variáveis de ambiente.
- Mapeamento da porta da API.
- Dependências e healthchecks.

### Fluxo ideal de utilização da IA

Requisitos → Gerar → Revisar → Ajustar → Testar → Versionar.

### Pontos indispensáveis de validação

- Validar a configuração com docker compose config --quiet.
- Verificar as imagens e suas versões.
- Conferir as portas e variáveis de ambiente.
- Garantir que não existam credenciais expostas.
- Executar docker compose up -d.
- Verificar os serviços com docker compose ps.
- Analisar os logs.
- Testar a comunicação entre a API e o banco.
- Verificar a persistência dos dados.

A IA deve atuar como copiloto, auxiliando na produtividade, sem substituir a responsabilidade técnica do profissional de DevOps.
