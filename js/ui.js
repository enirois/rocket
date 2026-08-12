/* ui.js — helpers compartidos entre paginas */

function escapeHTML(str) {
  return String(str ?? '').replace(/[&<>"']/g, s => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[s]));
}

function badgeHTML(estado) {
  const label = estado === 'activa' ? 'Activa' : 'Vencida';
  return `<span class="badge badge--${estado}">${label}</span>`;
}

function marcarNavActivo(pagina) {
  document.querySelectorAll('.nav-link').forEach(a => {
    a.classList.toggle('is-active', a.dataset.nav === pagina);
  });
}

function money(n) {
  return '$' + Number(n).toLocaleString('es-MX');
}
