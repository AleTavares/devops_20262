# Tarefas — API de Reserva de Salas

Cada tarefa foi implementada e validada antes de passar para a próxima.

- [x] 1. Estrutura do projeto: `package.json`, Express, `src/app.js` + `src/server.js`, rota `GET /health`
  - Validação: `curl http://localhost:3000/health` → `{"status":"ok"}`
- [x] 2. Store em memória (`src/store.js`) com arrays de salas e reservas e contador de IDs
- [x] 3. `POST /salas` com validação de `nome` obrigatório e `capacidade` opcional (RF1.1–RF1.3)
  - Validação: criar sala válida (201) e sala sem nome (400)
- [x] 4. Bloquear nome de sala duplicado (RF1.4) → 409
- [x] 5. `GET /salas` (RF2)
- [x] 6. `POST /reservas` com validação de campos e datas, `fim > inicio`, sala existente (RF3)
- [x] 7. **Regra de conflito isolada**: função `temConflito` + teste dos casos (sobreposição total, parcial, encostada, outra sala) (RF4)
- [x] 8. Ligar a regra de conflito no `POST /reservas` → 409 com a reserva conflitante
- [x] 9. `DELETE /reservas/:id` (RF5) e confirmar que, após cancelar, o horário fica livre (RF4.4)
- [x] 10. `GET /reservas?funcionario=NOME` com filtro sem diferenciar maiúsculas e ordenação por início (RF6)
- [x] 11. Testes automatizados (`npm test`) cobrindo as regras críticas
- [x] 12. README com comandos para rodar e exemplos de `curl`
