// Armazenamento em memória. reset() existe para os testes começarem do zero.
const store = {
  salas: [],
  reservas: [],
  proximoIdSala: 1,
  proximoIdReserva: 1,
};

function reset() {
  store.salas = [];
  store.reservas = [];
  store.proximoIdSala = 1;
  store.proximoIdReserva = 1;
}

module.exports = { store, reset };
