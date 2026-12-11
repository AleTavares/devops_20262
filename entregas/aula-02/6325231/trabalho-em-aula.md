# Trabalho em Aula — Aula 02: Docker Compose e IA como Copiloto

**Aluno:** Andreyh Rodrigues de Souza  
**RA:** 6325231  
**Data:** Aula 02 (entregue em 10/12/2026)

## Parte 1 — Análise do Problema Multi-Container

### Problemas do Rafael (com classificação)

| # | Problema | Classificação |
|---|---|---|
| 1 | São 4 comandos complexos: qualquer flag errada e nada funciona | 🟡 Moderado |
| 2 | Ninguém lembra a ordem: o banco precisa subir antes da API | 🟡 Moderado |
| 3 | Senhas espalhadas: cada dev usa uma senha diferente (e `secret123` no comando) | 🔴 Crítico |
| 4 | Dados se perdem: um `docker rm` errado apaga os pedidos | 🔴 Crítico |
| 5 | Novos devs sofrem: o Marcos levou 2 horas para configurar | 🟢 Menor |

### Design da Solução

| Problema do Rafael | Recurso do Docker Compose que resolve |
|---|---|
| 4 comandos complexos | Um `docker-compose.yml` declarativo com os serviços `api` e `db`: tudo sobe com `docker compose up -d` |
| Ninguém lembra a ordem | `depends_on` com `condition: service_healthy` + `healthcheck` (`pg_isready`) no PostgreSQL |
| Senhas espalhadas | Arquivo `.env` (no `.gitignore`) lido pelo Compose, com um `.env.example` versionado como modelo |
| Dados se perdem | Volume nomeado (`pgdata:/var/lib/postgresql/data`), que sobrevive a `docker compose down` e `docker rm` |
| Novos devs sofrem | O arquivo fica versionado no Git: `git clone` + `cp .env.example .env` + `docker compose up -d` |

**Bônus — arquitetura declarada:**

```
            host :3000
                │
┌──── rede bridge "technova-net" ─────────────┐
│  ┌─────────────┐   DB_HOST=db   ┌─────────┐ │
│  │ api (Node)  │ ─────────────► │ db (PG15)│ │
│  │ build: .    │    :5432       │ alpine  │ │
│  └─────────────┘                └────┬────┘ │
└──────────────────────────────────────┼──────┘
                                volume "pgdata"
```

O banco não precisa publicar a porta 5432 no host: a API o alcança pelo nome do serviço (`db`), via DNS interno da rede do Compose.

## Parte 2 — Observações sobre a Demonstração do Kiro

### O que o Kiro gerou corretamente?
- Estrutura válida do YAML, com os serviços `api` e `db`.
- Imagem do PostgreSQL 15, mapeamento da porta 3000 da API e as 5 variáveis `DB_*` pedidas.
- Volume nomeado para o PostgreSQL, rede bridge customizada e `depends_on`, porque o prompt pediu tudo explicitamente.

### O que precisou de ajuste?
- **Senhas hardcoded** no YAML, em vez de virem de um `.env`.
- **Versões de imagem** pouco específicas (`postgres:15` em vez de `postgres:15-alpine` ou uma tag fixa).
- **`depends_on` simples:** só garante a ordem de criação, não que o banco esteja pronto para conexões.
- Porta do banco publicada no host sem necessidade.

### O que a IA não fez mas deveria?
- `.env` separado e `.env.example` versionado.
- `healthcheck` no banco (`pg_isready`) e `depends_on: condition: service_healthy`.
- `restart: unless-stopped` nos serviços.
- Ajustes no `.gitignore` para não commitar o `.env`.

### Discussão — respostas

1. **Velocidade vs Qualidade:** a IA gerou a base em segundos, bem mais rápido do que escrever do zero. Mas a qualidade só ficou equivalente depois da revisão: os pontos de segurança e de confiabilidade (senha, healthcheck) não vieram sozinhos.
2. **Quando confiar:** confio na estrutura e na sintaxe do YAML, nos nomes de serviços e redes e no mapeamento de portas. Verifico com mais cuidado as senhas e os segredos, as versões das imagens, a ordem de inicialização e a persistência de dados, porque erros nesses pontos causam vazamento ou perda de dados.
3. **Cenário real (workflow ideal):** **gerar → revisar → ajustar → testar**. Um prompt específico gera o rascunho; reviso com um checklist (segredos, versões, healthchecks, volumes); ajusto; valido com `docker compose config` e `docker compose up`; e só então faço o commit, via Pull Request.
4. **Limitações:** com um prompt vago como "cria docker compose", a IA teria que adivinhar a stack, as portas, o banco e as variáveis. O resultado seria genérico e provavelmente errado para a TechNova (outro banco, sem volume, senhas padrão). Quanto mais contexto e restrições o prompt tiver, melhor o resultado.

### Para Anotar
- **Elementos obrigatórios do `docker-compose.yml` da TechNova:**
  - serviços `api` e `db`;
  - imagem com versão fixa;
  - variáveis vindas do `.env`;
  - volume nomeado do banco;
  - rede customizada;
  - `healthcheck` com `depends_on: service_healthy`;
  - `restart`.
- **Fluxo ideal com IA:** prompt específico → revisão humana → validação automática → teste local → PR.
- **Validações indispensáveis:**
  - nenhum segredo no código;
  - imagens com versão fixa;
  - persistência de dados;
  - ordem e saúde dos serviços;
  - `docker compose config` sem erros;
  - aplicação funcionando de fato.
