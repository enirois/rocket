marcarNavActivo('clientes');

const tablaCont = document.getElementById('tablaClientes');
const modalOverlay = document.getElementById('modalOverlay');
const clienteForm = document.getElementById('clienteForm');

function renderTabla() {
  const q = document.getElementById('q').value.trim().toLowerCase();
  const estado = document.getElementById('estado').value;

  let clientes = GymDB.listar();
  if (q) {
    clientes = clientes.filter(c =>
      c.nombre.toLowerCase().includes(q) ||
      c.telefono.includes(q) ||
      c.email.toLowerCase().includes(q)
    );
  }
  if (estado) clientes = clientes.filter(c => c.estado === estado);

  if (clientes.length === 0) {
    tablaCont.innerHTML = `<div class="empty-state"><p>No se encontraron clientes con esos criterios.</p></div>`;
    return;
  }

  tablaCont.innerHTML = `
    <div class="table-wrap">
      <table class="table">
        <thead>
          <tr>
            <th>Cliente</th><th>Contacto</th><th>Vigencia</th><th>Restante</th><th>Estado</th>
            <th class="col-actions">Acciones</th>
          </tr>
        </thead>
        <tbody>
          ${clientes.map(c => `
            <tr>
              <td>
                <div class="cell-name">${escapeHTML(c.nombre)}</div>
                <div class="cell-sub mono">#${c.id.slice(-6)}</div>
              </td>
              <td>
                <div>${escapeHTML(c.telefono) || '&mdash;'}</div>
                <div class="cell-sub">${escapeHTML(c.email) || '&mdash;'}</div>
              </td>
              <td class="mono">${c.fechaInicio} &rarr; ${c.fechaFin}</td>
              <td class="mono">${c.diasRestantes >= 0 ? c.diasRestantes + ' dias' : Math.abs(c.diasRestantes) + ' dias vencida'}</td>
              <td>${badgeHTML(c.estado)}</td>
              <td class="col-actions">
                <div class="actions">
                  <button class="btn btn-mini btn-accent" data-accion="renovar" data-id="${c.id}" title="Suma 1 mes por $500">Renovar</button>
                  <button class="btn btn-mini btn-ghost" data-accion="editar" data-id="${c.id}">Editar</button>
                  <button class="btn btn-mini btn-danger" data-accion="eliminar" data-id="${c.id}" data-nombre="${escapeHTML(c.nombre)}">Eliminar</button>
                </div>
              </td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>`;
}

function abrirModal(cliente) {
  clienteForm.reset();
  document.getElementById('clienteId').value = cliente ? cliente.id : '';

  if (cliente) {
    document.getElementById('modalEyebrow').textContent = 'Editar registro';
    document.getElementById('modalTitulo').textContent = cliente.nombre;
    document.getElementById('modalSubhead').textContent = 'Estos cambios solo afectan datos de contacto. Para extender la membresia usa "Renovar" en el listado.';
    document.getElementById('costPreview').style.display = 'none';
    document.getElementById('btnGuardar').textContent = 'Guardar cambios';
    document.getElementById('nombre').value = cliente.nombre;
    document.getElementById('telefono').value = cliente.telefono;
    document.getElementById('email').value = cliente.email;
  } else {
    document.getElementById('modalEyebrow').textContent = 'Alta de cliente';
    document.getElementById('modalTitulo').textContent = 'Nuevo cliente';
    document.getElementById('modalSubhead').textContent = 'Al registrar al cliente se activa su primera membresia de 30 dias por $500 MXN.';
    document.getElementById('costPreview').style.display = 'flex';
    document.getElementById('btnGuardar').textContent = 'Registrar y cobrar $500';
  }

  modalOverlay.classList.add('is-open');
  document.getElementById('nombre').focus();
}

function cerrarModal() {
  modalOverlay.classList.remove('is-open');
}

document.getElementById('btnNuevo').addEventListener('click', () => abrirModal(null));
document.getElementById('btnCancelar').addEventListener('click', cerrarModal);
modalOverlay.addEventListener('click', e => { if (e.target === modalOverlay) cerrarModal(); });

document.getElementById('filtroForm').addEventListener('submit', e => {
  e.preventDefault();
  renderTabla();
});

clienteForm.addEventListener('submit', e => {
  e.preventDefault();
  const id = document.getElementById('clienteId').value;
  const datos = {
    nombre: document.getElementById('nombre').value,
    telefono: document.getElementById('telefono').value,
    email: document.getElementById('email').value
  };
  if (!datos.nombre.trim()) return;

  if (id) {
    GymDB.actualizar(id, datos);
  } else {
    GymDB.crear(datos);
  }
  cerrarModal();
  renderTabla();
});

tablaCont.addEventListener('click', e => {
  const btn = e.target.closest('button[data-accion]');
  if (!btn) return;
  const { accion, id, nombre } = btn.dataset;

  if (accion === 'renovar') {
    GymDB.renovar(id);
    renderTabla();
  } else if (accion === 'editar') {
    abrirModal(GymDB.obtener(id));
  } else if (accion === 'eliminar') {
    if (confirm(`¿Eliminar a ${nombre}? Esta accion no se puede deshacer.`)) {
      GymDB.eliminar(id);
      renderTabla();
    }
  }
});

renderTabla();
