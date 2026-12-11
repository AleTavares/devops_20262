// Armazenamento em memória + regras de negócio (Tarefas 2, 4, 7 e 9).
// Reiniciar o servidor apaga todos os dados (RNF1).

let salas = [];
let reservas = [];
let proximoIdSala = 1;
let proximoIdReserva = 1;

// Usado pelos testes para começar cada cenário do zero.
function limpar() {
  salas = [];
  reservas = [];
  proximoIdSala = 1;
  proximoIdReserva = 1;
}

// ---------------------------------------------------------------- Salas

function listarSalas() {
  return salas;
}

function buscarSala(id) {
  return salas.find((s) => s.id === id);
}

function buscarSalaPorNome(nome) {
  const alvo = nome.trim().toLowerCase();
  return salas.find((s) => s.nome.toLowerCase() === alvo);
}

function criarSala({ nome, capacidade }) {
  const sala = { id: proximoIdSala++, nome: nome.trim(), capacidade: capacidade ?? null };
  salas.push(sala);
  return sala;
}

// ------------------------------------------------------------- Reservas

// RF4.1 / RF4.2: dois intervalos da MESMA sala conflitam quando se sobrepõem.
// Comparação estrita: uma reserva que termina 10:00 não conflita com outra que começa 10:00.
function temConflito(nova, existente) {
  if (nova.salaId !== existente.salaId) return false;
  const novoInicio = Date.parse(nova.inicio);
  const novoFim = Date.parse(nova.fim);
  const exInicio = Date.parse(existente.inicio);
  const exFim = Date.parse(existente.fim);
  return novoInicio < exFim && novoFim > exInicio;
}

function encontrarConflito(nova) {
  return reservas.find((r) => temConflito(nova, r));
}

function criarReserva({ salaId, funcionario, inicio, fim }) {
  const reserva = {
    id: proximoIdReserva++,
    salaId,
    funcionario: funcionario.trim(),
    inicio: new Date(inicio).toISOString(),
    fim: new Date(fim).toISOString(),
  };
  reservas.push(reserva);
  return reserva;
}

// RF5: cancelar = remover. Como a reserva sai do array, o horário volta a ficar livre (RF4.4).
function cancelarReserva(id) {
  const indice = reservas.findIndex((r) => r.id === id);
  if (indice === -1) return false;
  reservas.splice(indice, 1);
  return true;
}

// RF6: filtro por funcionário sem diferenciar maiúsculas, ordenado por início.
function listarReservas(funcionario) {
  let resultado = reservas;
  if (funcionario) {
    const alvo = funcionario.trim().toLowerCase();
    resultado = reservas.filter((r) => r.funcionario.toLowerCase() === alvo);
  }
  return [...resultado].sort((a, b) => Date.parse(a.inicio) - Date.parse(b.inicio));
}

module.exports = {
  limpar,
  listarSalas,
  buscarSala,
  buscarSalaPorNome,
  criarSala,
  temConflito,
  encontrarConflito,
  criarReserva,
  cancelarReserva,
  listarReservas,
};
