# Trabalho em Aula — Aula 02: Docker Compose e IA como Copiloto

**Aluno:** Emilly Santos de Oliveira
**RA:** 4023575
**Data:** 26/09/2026

## Parte 1 — Análise do Problema Multi-Container

### Problemas do Rafael (com classificação)

| # | Problema | Classificação |
|---|---|---|
| 1 | Dados do PostgreSQL se perdem quando os containers são recriados (sem volume persistente) | 🔴 |
| 2 | Senhas/credenciais espalhadas por comandos e terminais, sem controle | 🔴 |
| 3 | Ninguém lembra a ordem correta de subir os containers (toda segunda algo quebra) | 🟡 |
| 4 | Comandos manuais longos, com dezenas de flags, para subir cada container | 🟡 |
| 5 | Onboarding lento: novo desenvolvedor leva meio dia para subir o ambiente | 🟢 |

### Design da Solução

| Problema do Rafael | Recurso do Docker Compose que resolve |
|---|---|
| 4 comandos complexos | Declaração de `services` no `docker-compose.yml` (build, ports, environment) — um único `docker compose up` sobe tudo |
| Ninguém lembra a ordem | `depends_on` com `condition: service_healthy` garante que o banco só permita a subida da API quando estiver pronto |
| Senhas espalhadas | `environment` com `${VAR}` lendo de um arquivo `.env` (não versionado) + `.env.example` como referência |
| Dados se perdem | `volumes` nomeados (ex: `pgdata:/var/lib/postgresql/data`) persistem os dados entre recriações |
| Novos devs sofrem | Arquivo declarativo versionado no Git: basta clonar, copiar o `.env.example` e rodar `docker compose up` |

### Desafio bônus — Arquitetura declarada pelo Compose

```
                 docker-compose.yml
┌──────────────┐      ┌──────────────────┐
|     app      |      |        db        |
| Node/Express |─────>| PostgreSQL 15    |
| porta 3000   | db   | volume: pgdata   |
| rede backend | rede | healthcheck      |
└──────────────┘      └──────────────────┘
        rede bridge "backend" (customizada)
```

Containers: `app` (API) e `db` (PostgreSQL). Rede: `backend` (bridge customizada, DNS interno por nome de serviço, ex: `db` como `DB_HOST`). Volumes: `pgdata` montado no diretório de dados do PostgreSQL.

## Parte 2 — Observações sobre a Demonstração do Kiro

### O que o Kiro gerou corretamente?
- Estrutura geral do YAML com as seções certas (`services`, `networks`, `volumes`).
- Os dois serviços necessários (`app` com `build: .` e `db` com imagem do PostgreSQL).
- Mapeamento de porta `3000:3000`, variáveis de ambiente referenciais (`DB_HOST`, `DB_PORT` etc.) e `depends_on` do app para o db.
- Volume nomeado para persistência e rede bridge customizada, quando pedido explicitamente no prompt.

### O que precisou de ajuste?
- `depends_on` sem `condition: service_healthy` — a API podia subir antes do banco aceitar conexões.
- Healthcheck do PostgreSQL ausente (necessário para a condição acima funcionar).
- Senha do banco hardcoded no YAML em vez de `${DB_PASSWORD}` com `.env`.
- Versão da imagem genérica (`postgres:15`) — ajustamos para `postgres:15-alpine` para imagem menor.

### O que a IA não fez mas deveria?
- Criar o `.env` e o `.env.example` separados (segredos fora do Git).
- Healthchecks em ambos os serviços.
- `restart: unless-stopped` nos serviços.
- Documentar como rodar o ambiente no README do projeto.

### Discussão — respostas

1. **Velocidade vs Qualidade:** Sim, gerou o esqueleto em segundos, contra talvez 20-30 minutos escritos à mão. A qualidade estrutural foi equivalente, mas faltaram detalhes operacionais (healthcheck, secrets, restart policy) que só aparecem com revisão humana — a IA cobre o 80% rápido, os 20% restantes são os que causam incidente.

2. **Quando confiar:** Confio de imediato em boilerplate estrutural (top-level do YAML, serviços, indentação). Faço verificação extra em tudo que toca segurança (senhas, portas expostas, `0.0.0.0`), versões de imagens, healthchecks e na semântica de `depends_on`.

3. **Cenário real (workflow ideal):** Gerar → revisar linha a linha → ajustar → testar (`docker compose up` + smoke test nos endpoints), repetindo o ciclo. Também usar a IA como revisora de arquivos escritos à mão — o fluxo bidirecional acelera mais do que confiar só na geração.

4. **Limitações:** Com um prompt vago ("cria docker compose") o resultado é genérico: serviço de exemplo inventado, senhas hardcoded, sem healthcheck e sem o contexto do TechNova (portas, variáveis, volumes que precisamos). A qualidade do output reflete diretamente a especificidade do prompt — o prompt da aula funcionou porque descrevia serviço, versão, portas, variáveis, volume e rede.
