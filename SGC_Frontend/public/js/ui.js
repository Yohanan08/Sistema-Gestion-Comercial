/**
 * Componentes de interfaz reutilizables (sobre Materialize / Material Design).
 */

/** Escapa texto para insertarlo en HTML de forma segura. */
export function esc(valor) {
  return String(valor ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const $ = (sel, raiz = document) => raiz.querySelector(sel);
export const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];

/** Notificación tipo "snackbar" de Material Design. */
export function notificar(mensaje, tipo = 'ok') {
  const iconos = { ok: 'check_circle', error: 'error', info: 'info' };
  window.M.toast({
    html: `<i class="material-icons left">${iconos[tipo] || 'info'}</i><span>${esc(mensaje)}</span>`,
    classes: `toast-${tipo}`,
    displayLength: tipo === 'error' ? 6000 : 3500,
  });
}

/** Muestra un error de la API con su detalle. */
export function notificarError(error) {
  const detalle = error?.detalle ? ` ${error.detalle}` : '';
  notificar(`${error?.message || 'Ocurrió un error.'}${detalle}`, 'error');
  console.error('[SGC]', error);
}

/** Diálogo de confirmación. Devuelve una promesa con true / false. */
export function confirmar({ titulo, mensaje, textoAceptar = 'Eliminar', icono = 'delete_forever' }) {
  return new Promise((resolver) => {
    const modal = $('#modal-confirmar');
    $('#confirmar-titulo', modal).textContent = titulo;
    $('#confirmar-mensaje', modal).innerHTML = mensaje;
    $('#confirmar-icono', modal).textContent = icono;
    $('#confirmar-aceptar', modal).lastChild.textContent = ` ${textoAceptar}`;

    let respuesta = false;
    const instancia = window.M.Modal.getInstance(modal);
    const aceptar = () => { respuesta = true; instancia.close(); };
    $('#confirmar-aceptar', modal).addEventListener('click', aceptar, { once: true });
    instancia.options.onCloseEnd = () => {
      $('#confirmar-aceptar', modal).removeEventListener('click', aceptar);
      resolver(respuesta);
    };
    instancia.open();
  });
}

/** Indicador de carga circular de Material Design. */
export function cargando(texto = 'Cargando…') {
  return `
    <div class="estado-carga" role="status">
      <div class="preloader-wrapper small active">
        <div class="spinner-layer"><div class="circle-clipper left"><div class="circle"></div></div><div class="gap-patch"><div class="circle"></div></div><div class="circle-clipper right"><div class="circle"></div></div></div>
      </div>
      <span>${esc(texto)}</span>
    </div>`;
}

/** Mensaje de estado vacío o de error dentro de una vista. */
export function estadoVacio({ icono = 'inbox', titulo, texto = '', accion = '' }) {
  return `
    <div class="estado-vacio">
      <i class="material-icons">${icono}</i>
      <h6>${esc(titulo)}</h6>
      ${texto ? `<p>${texto}</p>` : ''}
      ${accion}
    </div>`;
}

/** Tira de colores (identidad visual: carta de colores de pintura). */
export function cartaDeColores(clase = '') {
  return `<div class="carta-colores ${clase}" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div>`;
}
