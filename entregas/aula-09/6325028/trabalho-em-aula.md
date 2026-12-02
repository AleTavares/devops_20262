# Trabalho em Aula — Aula 09: Tagging e AI Review

**Aluno:** Denise Maider Batista de Macedo
**RA:** 6325028
**Data da aula:** A confirmar

## Parte 1 — Estratégia de Tagging

| Evento | Tag sugerida | Justificativa |
|---|---|---|
| Push para main | sha-<commit> | Rastreabilidade de cada build |
| Push para develop | dev-<commit> | QA sem confundir com produção |
| Git tag v1.2.3 | v1.2.3 e digest | Release quinzenal identificável e rollback |
| Pull Request | pr-<numero>-<commit> | Isolamento de versões para revisão |

Adotar SemVer para releases e SHA para builds. Habilitar imutabilidade no registry e promover o mesmo digest aprovado pelo QA. Nunca implantar latest, dev ou pr em produção: são referências ambíguas ou não aprovadas. Rollback usa o digest anterior validado.

## Parte 2 — O que a IA deve revisar em um PR

| # | O que verificar | Severidade | Humano também revisa? |
|---|---|---|---|
| 1 | Secrets hardcoded | CRITICAL | Sim |
| 2 | SQL injection | CRITICAL | Sim |
| 3 | Autorização ausente | CRITICAL | Sim |
| 4 | Permissões excessivas | HIGH | Sim |
| 5 | Queries N+1 | HIGH | Sim |
| 6 | Loops sem limite | HIGH | Sim |
| 7 | Vazamento de memória | HIGH | Sim |
| 8 | Complexidade e duplicação | MEDIUM | Sim |
| 9 | Convenções de nomes | LOW | Sim |
| 10 | Documentação e testes ausentes | MEDIUM | Sim |

### Discussão
- IA é útil para padrões repetitivos, busca textual e checklists extensos; scanners determinísticos complementam a análise.
- Humanos avaliam regras de negócio, arquitetura, UX e impactos operacionais.
- Não confiaria exclusivamente na IA em mudanças de pagamento ou segurança, devido a falsos positivos e negativos. Exigir testes e revisão humana; achados críticos confirmados bloqueiam merge.
