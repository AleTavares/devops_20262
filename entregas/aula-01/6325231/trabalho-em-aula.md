# Trabalho em Aula — Aula 01: Discussão Guiada

**Aluno:** Andreyh Rodrigues de Souza  
**RA:** 6325231  
**Data:** Aula 01 (entregue em 10/12/2026)

## Parte 1 — O Caos do Código

### 1. Problemas identificados (mínimo 4)
- **Sem fonte única da verdade:** sete `.zip` com nomes como `final`, `REAL` e `USAR_ESSE_AQUI`. Ninguém sabe qual é a versão atual.
- **Sobrescrita silenciosa:** Marcos substituiu o arquivo e apagou 3 dias de trabalho da Juliana sem nenhum aviso ou conflito.
- **Sem histórico:** não dá para saber quem mudou o quê, quando nem por quê, nem voltar a uma versão anterior com segurança.
- **Sem trabalho paralelo:** não há como duas pessoas mexerem no mesmo código e juntar as mudanças depois; cada um faz a sua cópia.
- **Backup manual e frágil:** o "backup" é um zip pessoal (`api_backup_rafael_sexta.zip`); se o servidor cair, tudo se perde.
- **Correção urgente sem rastreabilidade:** o hotfix de pagamentos foi feito sobre uma base de uma semana atrás, sem revisão.

### 2. Impacto financeiro/operacional
- 3 dias de trabalho da Juliana perdidos e refeitos (custo direto em horas de desenvolvedor sênior).
- Tempo perdido descobrindo qual arquivo é o certo a cada mudança.
- Risco de levar para produção uma versão antiga no módulo de **pagamentos**, com possível perda de receita e de confiança dos clientes.
- Bugs que voltam (regressões), porque correções feitas em uma cópia não chegam às outras.
- Equipe com medo de mexer no código, o que deixa as entregas mais lentas.

### 3. Como o Git resolve

| Problema Identificado | Como o Git Resolve |
|---|---|
| Várias versões sem saber qual é a certa | Um repositório com a branch `main` como versão oficial |
| Sobrescrita do trabalho de outra pessoa | `merge`/`pull` detectam conflitos em vez de sobrescrever em silêncio |
| Sem histórico | `git log`, `git blame` e `git diff` mostram autor, data e motivo (mensagem do commit) |
| Não dá para voltar atrás | `git revert`/`git checkout <commit>` restauram qualquer versão |
| Trabalho em paralelo impossível | Branches por feature/correção, unidas via merge/Pull Request |
| Backup manual | Repositório remoto (GitHub) com cópia completa em cada clone |

### 4. Regras ao adotar Git
- `main` protegida: mudanças entram só por Pull Request com revisão.
- Uma branch por feature/correção (`feature/...`, `fix/...`), curta e atualizada com a `main`.
- Commits pequenos e com mensagens claras (padrão Conventional Commits: `feat:`, `fix:`, `docs:`).
- Fazer `git pull` antes de começar e resolver conflitos com cuidado, sem apagar o trabalho dos outros.
- Nunca versionar senhas, `.env` e dependências (`node_modules`); usar `.gitignore`.
- Usar tags para marcar versões lançadas (`v1.0.0`).

## Parte 2 — "Funciona na Minha Máquina"

### 5. Causa Raiz (3 categorias)
- **Dependências da aplicação:** `date-fns` não estava declarado/instalado igual para todos (`package.json`/lock divergentes).
- **Versão do runtime:** Node 20.11, 18.12, 20.9 e 18.17. APIs e comportamentos mudam entre versões (`toLocaleString`).
- **Sistema operacional e bibliotecas nativas:** macOS, Ubuntu e Windows; `libssl` incompatível com o `bcrypt` (módulo nativo) no staging.

### 6. Requisitos da solução
- **Isolamento:** a aplicação roda com as próprias dependências, sem interferir nem depender do que está instalado na máquina.
- **Reprodutibilidade:** o mesmo arquivo de definição gera exatamente o mesmo ambiente em qualquer lugar, sempre.
- **Portabilidade:** o mesmo artefato roda no Mac, no Windows, no Linux e no servidor, sem adaptação.
- **Leveza:** sobe em segundos e usa poucos recursos, para rodar vários ambientes numa mesma máquina.

### 7. Container vs. VM

| Aspecto | VM | Container |
|---|---|---|
| Tempo de inicialização | Minutos (boot de um SO completo) | Segundos ou menos (processo isolado) |
| Uso de disco | GBs (SO inteiro por VM) | MBs (camadas compartilhadas da imagem) |
| Consumo de memória | Alto (kernel + SO por VM) | Baixo (compartilha o kernel do host) |
| Facilidade de versionamento | Difícil (imagens de disco grandes) | Fácil (`Dockerfile` no Git + tags de imagem) |
| Densidade no servidor | Poucas por host | Dezenas/centenas por host |

### 8. Git + Docker juntos
O Git versiona **o código e a receita do ambiente** (`Dockerfile`, `package.json` e `package-lock.json`). O Docker transforma essa receita em uma **imagem** idêntica para todos: mesma versão do Node, mesmas dependências, mesmas bibliotecas do sistema. Quem faz `git clone` e `docker build`/`docker run` tem exatamente o mesmo ambiente da Juliana e do servidor de staging. Assim, o "funciona na minha máquina" vira "funciona no container", e o histórico do Git mostra também quando e por que o ambiente mudou.

## Parte 3 — Proposta para o CTO
"Carlos, propomos adotar o **Git** (com GitHub, branches e Pull Requests) para ter uma única versão oficial do código, histórico completo e fim da sobrescrita de trabalho, e o **Docker** para empacotar a API com a versão exata do Node e das dependências. Com o `Dockerfile` versionado no Git, qualquer desenvolvedor ou servidor sobe o mesmo ambiente com um comando. O resultado esperado é zero perda de código, onboarding em minutos e o fim dos erros do tipo 'funciona na minha máquina'."
