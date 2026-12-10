# API de Reserva de Salas — TechNova

TF da Aula 07 (DevOps — UniFAAT 2026-2) — Andreyh Rodrigues de Souza, RA 6325231.

API Node.js + Express, dados em memória. A Spec (requisitos, design e tarefas) está em
[`.kiro/specs/reserva-salas/`](.kiro/specs/reserva-salas/) e o relato do processo em
[`processo-spec.md`](processo-spec.md).

## Como rodar

```bash
npm install
npm start            # http://localhost:3000  (PORT=xxxx npm start para outra porta)
npm test             # 31 testes Jest + supertest, com coverage
```

Requer Node.js 18 ou superior.

## Rotas

| Método | Rota | Descrição | Status |
|---|---|---|---|
| GET | `/health` | Health check | 200 |
| POST | `/salas` | Cadastra sala `{ nome, capacidade? }` | 201 · 400 · 409 |
| GET | `/salas` | Lista todas as salas | 200 |
| GET | `/salas?inicio=&fim=` | Lista as salas livres no intervalo | 200 · 400 |
| POST | `/reservas` | Cria reserva `{ salaId, funcionario, inicio, fim }` | 201 · 400 · 404 · 409 |
| DELETE | `/reservas/:id` | Cancela reserva | 204 · 404 |
| GET | `/reservas?funcionario=NOME` | Reservas do funcionário, por ordem de início | 200 · 400 |

Datas: ISO 8601 com hora **e fuso** (`2026-12-15T10:00:00-03:00` ou `...Z`). As reservas
são intervalos `[inicio, fim)`: 10h–11h e 11h–12h na mesma sala não conflitam.

## Exemplos com curl

```bash
curl -X POST localhost:3000/salas -H 'Content-Type: application/json' \
  -d '{"nome":"Sala Atlas","capacidade":8}'

curl -X POST localhost:3000/reservas -H 'Content-Type: application/json' \
  -d '{"salaId":1,"funcionario":"Ana","inicio":"2026-12-15T10:00:00-03:00","fim":"2026-12-15T11:00:00-03:00"}'

# Mesmo horário na mesma sala -> 409 com "conflitoCom"
curl -X POST localhost:3000/reservas -H 'Content-Type: application/json' \
  -d '{"salaId":1,"funcionario":"Bruno","inicio":"2026-12-15T10:30:00-03:00","fim":"2026-12-15T11:30:00-03:00"}'

# Salas livres (o "+" ou "-" do fuso precisa ser codificado na URL; -G faz isso)
curl -G localhost:3000/salas --data-urlencode 'inicio=2026-12-15T10:00:00-03:00' \
  --data-urlencode 'fim=2026-12-15T11:00:00-03:00'

curl 'localhost:3000/reservas?funcionario=Ana'
curl -X DELETE localhost:3000/reservas/1
```
