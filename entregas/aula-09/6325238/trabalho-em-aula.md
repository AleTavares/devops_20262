# Trabalho em Aula — Aula 09: Tagging e AI Review

**Aluno:** Yuri Sanches  
**RA:** 6325238  
**Data:** 10/12/2026

## Parte 1 — Estratégia de Tagging

A TechNova deve utilizar tags que identifiquem claramente cada versão da aplicação, facilitando os testes, os releases e o rollback em caso de problemas.

| Evento | Tag sugerida | Justificativa |
|---|---|---|
| Push para `main` | `main-<commit-sha>` | Identifica cada versão gerada na branch principal. |
| Push para `develop` | `develop-<commit-sha>` | Permite testar versões ainda em desenvolvimento. |
| Git tag `v1.2.3` | `1.2.3` | Identifica uma versão oficial e estável para produção. |
| Pull Request | `pr-<numero>-<commit-sha>` | Permite testar uma versão específica antes de integrar o código. |

### Tags que NUNCA devem ir para produção (e por quê)

Tags como `latest`, `develop`, `dev`, `test` e `pr-123` não devem ser utilizadas como referência de produção, pois podem apontar para versões instáveis ou mudar de conteúdo.

Na produção, devemos utilizar tags de versões oficiais ou identificadores imutáveis, como `1.2.3` e o SHA da imagem, garantindo que seja possível identificar exatamente qual versão está sendo executada.

## Parte 2 — O que a IA deve revisar em um PR

| # | O que verificar | Severidade | Humano também revisa? |
|:-:|---|:---:|:---:|
| 1 | Credenciais e secrets escritos diretamente no código | CRITICAL | Sim |
| 2 | Possíveis vulnerabilidades de SQL Injection | CRITICAL | Sim |
| 3 | Falta de validação dos dados recebidos pela API | HIGH | Sim |
| 4 | Problemas de autenticação e autorização | CRITICAL | Sim |
| 5 | Consultas ao banco de dados que podem causar lentidão | HIGH | Sim |
| 6 | Código duplicado e funções desnecessariamente repetidas | MEDIUM | Sim |
| 7 | Variáveis e funções com nomes pouco claros | LOW | Não necessariamente |
| 8 | Possíveis erros de tratamento de exceções | HIGH | Sim |
| 9 | Falta de testes para novas funcionalidades | HIGH | Sim |
| 10 | Comentários e documentação desatualizados | LOW | Não necessariamente |

### Discussão

**1. Quais itens a IA é melhor que humanos para verificar?**

A IA é muito boa para encontrar padrões repetitivos, procurar possíveis secrets no código, identificar duplicações, verificar nomes de variáveis e encontrar problemas comuns de segurança.

**2. Quais itens apenas humanos conseguem revisar bem?**

Os humanos conseguem avaliar melhor as regras de negócio, as decisões de arquitetura, a experiência do usuário e se a funcionalidade realmente atende às necessidades do projeto.

**3. Em qual cenário eu NÃO confiaria na IA?**

Não confiaria totalmente na IA em alterações críticas de segurança ou em funcionalidades que envolvem regras de negócio complexas. Ela pode interpretar o código incorretamente ou deixar passar problemas importantes. Por isso, a revisão humana continua sendo necessária.

## Conclusão

A atividade mostrou a importância de utilizar estratégias de tagging para organizar as versões de uma aplicação e facilitar os processos de teste, publicação e rollback.

Também aprendemos que a inteligência artificial pode ajudar bastante na revisão de código, identificando problemas de segurança, qualidade e organização. Porém, ela deve trabalhar junto com os desenvolvedores, e não substituir completamente a revisão humana.