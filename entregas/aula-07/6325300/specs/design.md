# Design — API de Reserva de Salas

## Visão geral
```
cliente (curl) ──HTTP/JSON──► Express (src/app.js)
                                 ├── routes/salas.js     → POST/GET /salas
                                 └── routes/reservas.js  → POST/GET/DELETE /reservas
                                          │
                                          ▼
                                 src/store.js (arrays em memória + regras)
```

## Decisões
| Decisão | Escolha | Por quê |
|---|---|---|
| Separar `app` de `server` | `src/app.js` exporta o app; `src/server.js` só faz `listen` | Permite testar o app sem abrir porta fixa |
| Persistência | Arrays em memória dentro de `store.js` | Pedido pelo enunciado; simples |
| IDs | Contador incremental (`1, 2, 3...`) | Fácil de usar no `curl`; UUID seria exagero aqui |
| Horário | `inicio` e `fim` em ISO 8601, guardados como string ISO normalizada | Permite comparar intervalos e detectar sobreposição parcial |
| Regra de conflito | Função pura `temConflito(a, b)` em `store.js` | Isolada = fácil de testar (é a parte mais crítica) |
| Cancelamento | Remover do array (hard delete) | Simplificado — a primeira proposta tinha `status: "cancelada"` + histórico, que não é pedido |
| Validação | Funções simples no próprio router | Evitar dependência extra (Joi/Zod) para 4 campos |
| Testes | `node:test` + `fetch` nativo (Node 18+) | Zero dependências extras de teste |

## Modelo de dados
```js
Sala    = { id: number, nome: string, capacidade: number|null }
Reserva = { id: number, salaId: number, funcionario: string, inicio: ISOString, fim: ISOString }
```

## Regra de conflito
```
conflita(nova, existente) =
    nova.salaId === existente.salaId
 && nova.inicio <  existente.fim
 && nova.fim    >  existente.inicio
```
Usar `<` e `>` estritos faz com que reservas encostadas (fim == inicio) não conflitem.

## Códigos HTTP
| Situação | Código |
|---|---|
| Criado | 201 |
| OK | 200 |
| Cancelado | 204 |
| Validação | 400 |
| Não encontrado | 404 |
| Conflito (horário ou nome de sala) | 409 |

## Alternativas consideradas e descartadas
- Camadas `controllers/` + `services/` + `repositories/`: para 6 rotas em memória seria complexidade sem ganho. Ficou `routes/` + `store.js`.
- "Soft delete" com `status: "cancelada"` e histórico: o requisito é apenas cancelar.
