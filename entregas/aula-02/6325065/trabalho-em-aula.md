# Trabalho em Aula — Aula 02: Docker Compose e IA como Copiloto

**Aluno:** Matheus Maciel de Paula  
**RA:** 6325065  
**Data:** 20/08/2026

## Parte 1 — Análise do Problema Multi-Container

### Problemas do Rafael (com classificação)

| # | Problema | Classificação |
|---|---|---|
| 1 | São 4 comandos longos e cheios de flags; qualquer erro de digitação faz a API não subir | 🟡 Moderado |
| 2 | Ninguém lembra a ordem: o banco precisa estar pronto antes da API, senão a conexão falha | 🔴 Crítico |
| 3 | Senhas espalhadas: cada dev usa uma senha diferente e ela fica escrita no meio do comando | 🔴 Crítico |
| 4 | Dados se perdem: um `docker rm` errado (ou volume esquecido) apaga o banco | 🔴 Crítico |
| 5 | Onboarding difícil: o Marcos levou 2 horas para configurar o ambiente | 🟡 Moderado |

Classifiquei como crítico o que pode causar parada da aplicação, perda de dados ou vazamento de credencial. Os demais geram retrabalho e atraso, mas dá para contornar.

### Design da Solução

| Problema do Rafael | Recurso do Docker Compose que resolve |
|---|---|
| 4 comandos complexos | Um único `docker-compose.yml` declara `services`, rede e volume; tudo sobe com `docker compose up -d` |
| Ninguém lembra a ordem | `depends_on` com `condition: service_healthy` + `healthcheck` no PostgreSQL (`pg_isready`), então a API só sobe quando o banco está pronto |
| Senhas espalhadas | Variáveis em um arquivo `.env` (fora do Git, no `.gitignore`) referenciadas com `${DB_PASSWORD}`; um `.env.example` versionado mostra o que precisa ser preenchido |
| Dados se perdem | `volumes` nomeado (`pgdata:/var/lib/postgresql/data`), que sobrevive a `docker compose down` e a recriação do container |
| Novos devs sofrem | O arquivo fica versionado no Git: o dev novo faz `git clone`, `cp .env.example .env` e `docker compose up`. A `networks` customizada faz a API achar o banco pelo nome do serviço (`DB_HOST=postgres`) |

**Arquitetura (bônus):**

```
             docker-compose.yml
┌───────────────── rede: technova-net ─────────────────┐
│                                                      │
│  [api] technova-api:3000  ──DB_HOST=postgres──▶  [postgres] postgres:15-alpine
│   depends_on: postgres (healthy)                     │   healthcheck: pg_isready
│   ports: 3000:3000                                   │   volume: pgdata
└──────────────────────────────────────────────────────┘
                          volume nomeado: pgdata
```

## Parte 2 — Observações sobre a Demonstração do Kiro

### O que o Kiro gerou corretamente?
- A estrutura do YAML com os dois serviços (`api` e `postgres`) e as portas certas (3000 e 5432).
- As variáveis `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` e `DB_PASSWORD` pedidas no prompt.
- O volume nomeado para o PostgreSQL, a rede bridge customizada e o `depends_on`.

### O que precisou de ajuste?
- As senhas vieram escritas direto no arquivo (`POSTGRES_PASSWORD: secret123`). Foi preciso mover para `.env`.
- A IA colocou o atributo `version:`, que hoje é obsoleto no Compose e só gera warning.
- O `depends_on` simples só espera o container iniciar, não o banco ficar pronto. Foi preciso acrescentar `condition: service_healthy`.
- Conferir a tag da imagem: não usar `latest`, fixar `postgres:15-alpine`.

### O que a IA não fez mas deveria?
- Não criou o `.env` separado nem o `.env.example`.
- Não colocou `healthcheck` no banco nem na API.
- Não definiu `restart: unless-stopped`.
- Não sugeriu adicionar o `.env` ao `.gitignore`.

### Discussão — respostas

1. **Velocidade vs Qualidade:** foi bem mais rápido do que escrever do zero (segundos contra vários minutos), mas a qualidade não foi equivalente à de um arquivo revisado. O resultado funciona, porém deixa de fora boas práticas de segurança e de confiabilidade.
2. **Quando confiar:** confio mais na parte estrutural (sintaxe do YAML, nomes de serviços, mapeamento de portas e volumes). Verificaria sempre as senhas e variáveis, as versões das imagens, o healthcheck e a ordem de inicialização, porque são os pontos em que um erro passa despercebido e só aparece em produção.
3. **Cenário real (workflow ideal):** Gerar → Revisar → Ajustar → Testar. A IA faz o rascunho a partir de um prompt detalhado, eu reviso linha por linha, corrijo o que está errado, rodo `docker compose up` e testo a API e o banco antes de commitar. O arquivo só entra na `main` por PR.
4. **Limitações:** com um prompt vago como "cria docker compose", a IA não sabe qual linguagem, banco, versão, porta ou variável usar, então gera algo genérico que provavelmente não serve para a TechNova. Quanto mais contexto no prompt, melhor o resultado, e mesmo assim a revisão humana continua necessária.
