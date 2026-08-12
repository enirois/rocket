marcarNavActivo('membresias');

let filtro = 'todas';

function renderTabs() {
  const resumen = GymDB.resumen();
  const tabs = [
    { key: 'todas', label: 'Todas', count: resumen.total },
    { key: 'activa', label: 'Activas', count: resumen.activas },
    { key: 'vencida', label: 'Vencidas', count: resumen.vencidas }
  ];
  document.getElementById('tabs').innerHTML = tabs.map(t => `
    <button class="tab ${filtro === t.key ? 'is-active' : ''}" data-filtro="${t.key}">
      ${t.label} <span class="tab-count">${t.count}</span>
    </button>`).join('');
}

function renderLista() {
  let clientes = GymDB.listar();
  if (filtro === 'activa' || filtro === 'vencida') {
    clientes = clientes.filter(c => c.estado === filtro);
  }

  const cont = document.getElementById('listaMembresias');
  if (clientes.length === 0) {
    cont.innerHTML = `<div class="empty-state"><p>No hay membresias que coincidan con este filtro.</p></div>`;
    return;
  }

  cont.innerHTML = `<div class="membership-list">
    ${clientes.map(c => {
      const pct = Math.max(0, Math.min(100, Math.round((c.diasRestantes / 30) * 100)));
      const tono = c.estado === 'vencida' ? 'vencida' : (c.diasRestantes <= 5 ? 'warn' : 'activa');
      const ancho = c.estado === 'vencida' ? 100 : pct;
      const etiqueta = c.diasRestantes >= 0
        ? `${c.diasRestantes} / 30 dias`
        : `${Math.abs(c.diasRestantes)} dias de retraso`;
      return `
        <div class="membership-row">
          <div class="membership-id">
            <div class="cell-name">${escapeHTML(c.nombre)}</div>
            <div class="cell-sub mono">${c.fechaInicio} &rarr; ${c.fechaFin}</div>
          </div>
          <div class="gauge">
            <div class="gauge-track">
              <div class="gauge-fill gauge-fill--${tono}" style="width:${ancho}%;"></div>
            </div>
            <div class="gauge-label mono">${etiqueta}</div>
          </div>
          <div class="membership-status">
            ${badgeHTML(c.estado)}
            <button class="btn btn-mini btn-accent" data-id="${c.id}" data-accion="renovar">Renovar $500</button>
          </div>
        </div>`;
    }).join('')}
  </div>`;
}

document.getElementById('tabs').addEventListener('click', e => {
  const btn = e.target.closest('button[data-filtro]');
  if (!btn) return;
  filtro = btn.dataset.filtro;
  renderTabs();
  renderLista();
});

document.getElementById('listaMembresias').addEventListener('click', e => {
  const btn = e.target.closest('button[data-accion="renovar"]');
  if (!btn) return;
  GymDB.renovar(btn.dataset.id);
  renderTabs();
  renderLista();
});

renderTabs();
renderLista();
