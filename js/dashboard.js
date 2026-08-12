marcarNavActivo('inicio');

function render() {
  const resumen = GymDB.resumen();
  const recientes = GymDB.listar().slice(0, 5);

  document.getElementById('scoreboard').innerHTML = `
    <div class="score-tile score-tile--hero">
      <span class="score-num">${resumen.total}</span>
      <span class="score-label">Clientes registrados</span>
    </div>
    <div class="score-tile">
      <span class="score-num tone-activa">${resumen.activas}</span>
      <span class="score-label">Membresias activas</span>
    </div>
    <div class="score-tile">
      <span class="score-num tone-vencida">${resumen.vencidas}</span>
      <span class="score-label">Membresias vencidas</span>
    </div>
    <div class="score-tile">
      <span class="score-num tone-warn">${resumen.porVencerPronto}</span>
      <span class="score-label">Vencen en &le; 5 dias</span>
    </div>
    <div class="score-tile">
      <span class="score-num">${money(resumen.ingresos)}</span>
      <span class="score-label">Ingresos acumulados</span>
    </div>
  `;

  const cont = document.getElementById('recientes');
  if (recientes.length === 0) {
    cont.innerHTML = `
      <div class="empty-state">
        <p>Todavia no hay clientes registrados.</p>
        <a class="btn btn-accent" href="clientes.html">Registrar el primer cliente</a>
      </div>`;
    return;
  }

  cont.innerHTML = `
    <div class="table-wrap">
      <table class="table">
        <thead>
          <tr><th>Cliente</th><th>Vence</th><th>Dias restantes</th><th>Estado</th></tr>
        </thead>
        <tbody>
          ${recientes.map(c => `
            <tr>
              <td>${escapeHTML(c.nombre)}</td>
              <td class="mono">${c.fechaFin}</td>
              <td class="mono">${c.diasRestantes >= 0 ? c.diasRestantes + ' d' : 'vencida'}</td>
              <td>${badgeHTML(c.estado)}</td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>`;
}

render();
