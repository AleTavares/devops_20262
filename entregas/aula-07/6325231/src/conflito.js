// Intervalos semiabertos [inicio, fim): quem termina às 11h não conflita com quem
// começa às 11h. Comparação em milissegundos, nunca em texto.
function sobrepoe(a, b) {
  return new Date(a.inicio) < new Date(b.fim) && new Date(b.inicio) < new Date(a.fim);
}

function encontrarConflito(reservas, nova) {
  return reservas.find((r) => r.salaId === nova.salaId && sobrepoe(r, nova));
}

module.exports = { sobrepoe, encontrarConflito };
