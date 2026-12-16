/**
 * Clase PanelPeticiones: panel lateral que muestra en vivo la comunicación
 * frontend ↔ backend (protocolo HTTP, método, URL REST, código de estado,
 * Content-Type y los datos JSON enviados y recibidos).
 * Se suscribe al RegistroPeticiones (patrón Observador).
 */
import { esc } from '../ui.js';

const TEXTO_ESTADO = { 0: 'Sin conexión', 200: 'OK', 201: 'Created', 204: 'No Content', 400: 'Bad Request', 404: 'Not Found', 405: 'Method Not Allowed', 500: 'Internal Server Error' };

export class PanelPeticiones {
  #cancelar = null;

  /**
   * @param {import('../nucleo/RegistroPeticiones.js').RegistroPeticiones} registro
   * @param {{ boton: HTMLElement, panel: HTMLElement }} elementos
   */
  constructor(registro, { boton, panel }) {
    this.registro = registro;
    this.boton = boton;
    this.panel = panel;
    this.abierto = false;
  }

  iniciar() {
    this.panel.innerHTML = `
      <div class="peticiones-encabezado">
        <div>
          <h3><i class="material-icons">swap_horiz</i>Peticiones HTTP</h3>
          <p>Comunicación frontend ↔ API REST en formato JSON</p>
        </div>
        <button class="btn-flat" data-accion="limpiar" title="Limpiar"><i class="material-icons">delete_sweep</i></button>
        <button class="btn-flat" data-accion="cerrar" title="Cerrar"><i class="material-icons">close</i></button>
      </div>
      <div class="peticiones-lista" aria-live="polite"></div>`;
    this.lista = this.panel.querySelector('.peticiones-lista');
    this.boton.addEventListener('click', () => this.alternar());
    this.panel.addEventListener('click', (ev) => {
      const accion = ev.target.closest('[data-accion]')?.dataset.accion;
      if (accion === 'cerrar') this.alternar(false);
      if (accion === 'limpiar') this.registro.limpiar();
    });
    this.#cancelar = this.registro.suscribir((peticiones) => this.pintar(peticiones));
    this.pintar(this.registro.peticiones);
  }

  alternar(abrir = !this.abierto) {
    this.abierto = abrir;
    document.body.classList.toggle('peticiones-abierto', abrir);
    this.boton.setAttribute('aria-expanded', String(abrir));
  }

  pintar(peticiones) {
    const insignia = this.boton.querySelector('.insignia');
    if (insignia) insignia.textContent = peticiones.length || '';
    if (!peticiones.length) {
      this.lista.innerHTML = '<p class="peticiones-vacio">Aún no hay peticiones. Navegue por la aplicación para verlas aquí.</p>';
      return;
    }
    this.lista.innerHTML = peticiones.map((p) => this.#htmlPeticion(p)).join('');
  }

  static ruta(url) {
    try { return new URL(url, window.location.href).pathname; } catch { return url; }
  }

  static json(valor) {
    if (valor === null || valor === undefined) return '—';
    const texto = JSON.stringify(valor, null, 2);
    return texto.length > 2500 ? `${texto.slice(0, 2500)}\n… (${Array.isArray(valor) ? `${valor.length} elementos` : 'recortado'})` : texto;
  }

  #htmlPeticion(p) {
    const clase = p.estado === 0 ? 'error' : p.ok ? 'ok' : 'error';
    const elementos = Array.isArray(p.respuesta) ? `${p.respuesta.length} registro(s)` : typeof p.respuesta === 'boolean' ? String(p.respuesta) : '';
    return `
      <details class="peticion">
        <summary>
          <span class="metodo ${p.metodo}">${p.metodo}</span>
          <code class="ruta">${esc(PanelPeticiones.ruta(p.url))}</code>
          <span class="codigo ${clase}">${p.estado || '—'}</span>
          <span class="tiempo">${p.ms} ms</span>
        </summary>
        <dl>
          <dt>URL</dt><dd><code>${esc(p.url)}</code></dd>
          <dt>Estado</dt><dd>${p.estado} ${esc(TEXTO_ESTADO[p.estado] || '')}${elementos ? ` · ${esc(elementos)}` : ''}</dd>
          <dt>Hora</dt><dd>${p.hora.toLocaleTimeString('es-CO')}</dd>
          ${p.tipoContenido ? `<dt>Content-Type</dt><dd><code>${esc(p.tipoContenido)}</code></dd>` : ''}
        </dl>
        ${p.solicitud ? `<p class="etiqueta-json">Cuerpo enviado (JSON)</p><pre>${esc(PanelPeticiones.json(p.solicitud))}</pre>` : ''}
        <p class="etiqueta-json">Respuesta (JSON)</p><pre>${esc(PanelPeticiones.json(p.respuesta))}</pre>
      </details>`;
  }

  destruir() {
    this.#cancelar?.();
  }
}
