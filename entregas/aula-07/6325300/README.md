# API de Reserva de Salas — TechNova (TF Aula 07)

API REST em **Node.js + Express** com dados em memória para cadastrar salas,
reservar horários (bloqueando conflitos), cancelar e listar reservas.

Especificação (Spec-Driven): [`specs/requirements.md`](specs/requirements.md),
[`specs/design.md`](specs/design.md), [`specs/tasks.md`](specs/tasks.md).
Processo: [`processo-spec.md`](processo-spec.md).

## Como rodar

```bash
npm install
npm start            # http://localhost:3000  (porta via PORT=xxxx)
npm test             # 16 testes (node:test), sem dependências extras
```

Requer Node.js 18+.

## Rotas

| Método | Rota | Descrição |
|---|---|---|
| GET | `/health` | Verifica se a API está no ar |
| POST | `/salas` | Cadastra sala `{ "nome": "Sala Azul", "capacidade": 8 }` |
| GET | `/salas` | Lista salas |
| POST | `/reservas` | Cria reserva `{ "salaId": 1, "funcionario": "Ana", "inicio": "...", "fim": "..." }` |
| DELETE | `/reservas/:id` | Cancela reserva |
| GET | `/reservas?funcionario=Ana` | Lista reservas do funcionário (ordenadas por início) |

### Códigos de resposta
`201` criado · `200` ok · `204` cancelado · `400` validação · `404` não encontrado · `409` conflito de horário / sala duplicada

## Exemplos com curl

```bash
curl -X POST -H "Content-Type: application/json" \
  -d '{"nome":"Sala Azul","capacidade":8}' http://localhost:3000/salas

curl -X POST -H "Content-Type: application/json" \
  -d '{"salaId":1,"funcionario":"Ana","inicio":"2026-12-15T14:00:00Z","fim":"2026-12-15T15:00:00Z"}' \
  http://localhost:3000/reservas

# Conflito (sobrepõe 14:30–15:30 com 14:00–15:00) -> 409
curl -X POST -H "Content-Type: application/json" \
  -d '{"salaId":1,"funcionario":"Bruno","inicio":"2026-12-15T14:30:00Z","fim":"2026-12-15T15:30:00Z"}' \
  http://localhost:3000/reservas

curl "http://localhost:3000/reservas?funcionario=Ana"
curl -X DELETE http://localhost:3000/reservas/1
```

## Regra de conflito
Duas reservas da **mesma sala** conflitam se `novoInicio < existenteFim && novoFim > existenteInicio`.
Reservas encostadas (uma termina 15:00, a outra começa 15:00) são permitidas.
