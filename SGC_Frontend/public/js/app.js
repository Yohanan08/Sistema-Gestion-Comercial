/**
 * Clase Aplicacion (app.html): menú por módulos, enrutador por hash,
 * ajustes de conexión, panel de peticiones HTTP y cierre de sesión.
 */
import { ENTIDADES, MODULOS } from './entidades.js';
import { api, registroPeticiones } from './api.js';
import { obtenerApiBase, guardarApiBase, API_POR_DEFECTO } from './config.js';
import { Sesion } from './servicios/Autenticacion.js';
import { CacheCatalogos } from './servicios/CacheCatalogos.js';
import { VistaCrud } from './vistas/VistaCrud.js';
import { VistaInicio } from './vistas/VistaInicio.js';
import { PanelPeticiones } from './vistas/PanelPeticiones.js';
import { esc, $, $$, notificar, estadoVacio, cartaDeColores } from './ui.js';

export class Aplicacion {
  /** @param {Sesion} sesion */
  constructor(sesion) {
    this.sesion = sesion;
    this.api = api;
    this.catalogos = new CacheCatalogos(api);
    this.contenedor = $('#vista');
    this.vistaActual = null;
  }

  async iniciar() {
    window.M.Modal.init(document.querySelectorAll('.modal'), { preventScrolling: true });
    window.M.Tooltip.init(document.querySelectorAll('.tooltipped'));
    this.pintarMenu();
    this.#iniciarAjustes();
    new PanelPeticiones(registroPeticiones, { boton: $('#btn-peticiones'), panel: $('#panel-peticiones') }).iniciar();

    $('#btn-menu').addEventListener('click', () => document.body.classList.toggle('menu-abierto'));
    $('#velo').addEventListener('click', () => document.body.classList.remove('menu-abierto'));
    $('#btn-salir').addEventListener('click', () => this.salir());

    window.addEventListener('hashchange', () => this.navegar());
    this.pintarConexion(await Aplicacion.probarConexion(obtenerApiBase()));
    await this.navegar();
  }

  /* ───────── Menú lateral según permisos ───────── */
  pintarMenu() {
    const grupos = MODULOS.map((m) => {
      const items = m.entidades.filter((id) => this.sesion.puede(ENTIDADES[id], 'leer'));
      if (!items.length) return '';
      return `
        <li class="grupo">
          <span class="grupo-titulo">${esc(m.nombre)}<small>${esc(m.epica)}</small></span>
          <ul>
            ${items.map((id) => `<li><a href="#/${id}" data-ruta="${id}"><i class="material-icons">${ENTIDADES[id].icono}</i>${esc(ENTIDADES[id].nombre)}</a></li>`).join('')}
          </ul>
        </li>`;
    }).join('');

    $('#menu').innerHTML = `<li><a href="#/inicio" data-ruta="inicio"><i class="material-icons">space_dashboard</i>Inicio</a></li>${grupos}`;
    $('#usuario-nombre').textContent = this.sesion.nombre;
    $('#usuario-rol').textContent = this.sesion.rol;
    $('#usuario-avatar').textContent = this.sesion.iniciales;
    $('#marca-colores').innerHTML = cartaDeColores();
  }

  /* ───────── Enrutador ───────── */
  get rutaActual() {
    return (window.location.hash.replace(/^#\/?/, '') || 'inicio').split('?')[0];
  }

  async navegar() {
    const ruta = this.rutaActual;
    $$('#menu a').forEach((a) => a.classList.toggle('activo', a.dataset.ruta === ruta));
    document.body.classList.remove('menu-abierto');
    window.scrollTo(0, 0);

    if (ruta === 'inicio') {
      this.#titulo('Inicio');
      this.vistaActual = new VistaInicio(this.contenedor, { sesion: this.sesion, catalogos: this.catalogos });
      await this.vistaActual.montar();
      return;
    }

    const entidad = ENTIDADES[ruta];
    if (!entidad) {
      this.contenedor.innerHTML = estadoVacio({ icono: 'explore_off', titulo: 'Página no encontrada', accion: '<a class="btn-flat" href="#/inicio">Volver al inicio</a>' });
      return;
    }
    if (!this.sesion.puede(entidad, 'leer')) {
      this.contenedor.innerHTML = estadoVacio({ icono: 'lock', titulo: 'Acceso restringido', texto: `Su rol (${esc(this.sesion.rol)}) no tiene permiso de lectura en el módulo «${esc(entidad.permiso)}».`, accion: '<a class="btn-flat" href="#/inicio">Volver al inicio</a>' });
      return;
    }
    this.#titulo(entidad.nombre);
    this.vistaActual = new VistaCrud(this.contenedor, entidad, {
      sesion: this.sesion,
      catalogos: this.catalogos,
      modulo: MODULOS.find((m) => m.id === entidad.modulo),
      alCambiarConexion: (ok) => this.pintarConexion(ok),
    });
    await this.vistaActual.montar();
  }

  #titulo(texto) {
    document.title = `${texto} · SGC`;
    $('#titulo-barra').textContent = texto;
  }

  /* ───────── Conexión con la API ───────── */
  pintarConexion(ok) {
    const el = $('#estado-api');
    el.classList.toggle('ok', ok);
    el.classList.toggle('error', !ok);
    el.querySelector('span').textContent = ok ? 'API conectada' : 'API sin conexión';
    el.title = obtenerApiBase();
  }

  static async probarConexion(base) {
    try {
      const r = await fetch(`${String(base).replace(/\/+$/, '')}/rol`, { headers: { Accept: 'application/json' } });
      return r.ok;
    } catch {
      return false;
    }
  }

  #iniciarAjustes() {
    const modal = $('#modal-ajustes');
    const input = $('#ajuste-api');
    $('#btn-ajustes').addEventListener('click', () => {
      input.value = obtenerApiBase();
      $('#ajuste-resultado').textContent = '';
      window.M.updateTextFields();
      window.M.Modal.getInstance(modal).open();
    });
    $('#ajuste-probar').addEventListener('click', async () => {
      const r = $('#ajuste-resultado');
      r.className = 'resultado-prueba';
      r.textContent = 'Probando…';
      const ok = await Aplicacion.probarConexion(input.value);
      r.classList.add(ok ? 'ok' : 'error');
      r.textContent = ok ? '✔ La API respondió correctamente.' : '✖ No hubo respuesta. Revise la URL y que SGC_API esté en ejecución.';
    });
    $('#ajuste-restaurar').addEventListener('click', () => { input.value = API_POR_DEFECTO; window.M.updateTextFields(); });
    $('#ajuste-guardar').addEventListener('click', async () => {
      guardarApiBase(input.value);
      this.catalogos.limpiar();
      window.M.Modal.getInstance(modal).close();
      notificar('Conexión actualizada.');
      this.pintarConexion(await Aplicacion.probarConexion(obtenerApiBase()));
      this.navegar();
    });
  }

  salir() {
    Sesion.cerrar();
    window.location.replace('index.html');
  }
}

/* ───────── Arranque ───────── */
const sesion = Sesion.actual();
if (!sesion) {
  window.location.replace('index.html');
} else {
  document.addEventListener('DOMContentLoaded', () => new Aplicacion(sesion).iniciar());
}
