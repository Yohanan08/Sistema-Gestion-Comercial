/**
 * Clase PantallaLogin (index.html): inicio de sesión y ajustes de conexión.
 * Usa ServicioAutenticacion, que devuelve un objeto Sesion.
 */
import { api } from './api.js';
import { Sesion, ServicioAutenticacion, LoginError } from './servicios/Autenticacion.js';
import { validarLogin } from './validacion.js';
import { obtenerApiBase, guardarApiBase, API_POR_DEFECTO } from './config.js';
import { $, notificar } from './ui.js';

export class PantallaLogin {
  constructor(servicio) {
    this.servicio = servicio;
    this.form = $('#form-login');
    this.correo = $('#correo');
    this.clave = $('#contrasena');
    this.boton = $('#btn-ingresar');
  }

  iniciar() {
    window.M.Modal.init(document.querySelectorAll('.modal'));
    this.#ajustarModo();
    $('#ver-clave').addEventListener('click', () => this.alternarClave());
    this.form.addEventListener('submit', (ev) => { ev.preventDefault(); this.ingresar(); });
    this.#iniciarAjustes();
  }

  alternarClave() {
    const visible = this.clave.type === 'text';
    this.clave.type = visible ? 'password' : 'text';
    $('#ver-clave i').textContent = visible ? 'visibility' : 'visibility_off';
  }

  async ingresar() {
    this.mostrarAlerta('');
    const datos = { correo: this.correo.value, contrasena: this.clave.value };
    const errores = validarLogin(datos);
    PantallaLogin.marcarError(this.correo, errores.correo);
    PantallaLogin.marcarError(this.clave, errores.contrasena);
    if (Object.keys(errores).length) return;

    this.#ocupado(true);
    try {
      const sesion = await this.servicio.iniciarSesion(datos.correo, datos.contrasena);
      notificar(`Bienvenido(a), ${sesion.nombre}`);
      window.location.replace('app.html');
    } catch (e) {
      this.mostrarAlerta(e instanceof LoginError ? e.message : e.message);
      this.#ocupado(false);
    }
  }

  static marcarError(input, mensaje) {
    const ayuda = input.closest('.input-field').querySelector('.helper-text');
    input.classList.toggle('invalid', Boolean(mensaje));
    ayuda.dataset.error = mensaje || '';
  }

  mostrarAlerta(texto) {
    const caja = $('#login-error');
    caja.hidden = !texto;
    caja.innerHTML = texto ? '<i class="material-icons">error_outline</i><span></span>' : '';
    if (texto) caja.querySelector('span').textContent = texto;
  }

  #ocupado(si) {
    this.boton.disabled = si;
    this.boton.innerHTML = si
      ? '<i class="material-icons left">hourglass_top</i>Validando…'
      : '<i class="material-icons left">login</i>Ingresar';
  }

  /** En `npm run demo` usa la API simulada; al volver a `npm start` regresa a SGC_API. */
  async #ajustarModo() {
    try {
      const modo = await (await fetch('/modo.json')).json();
      const actual = obtenerApiBase();
      if (modo.demo && !actual.includes('/demo-api')) guardarApiBase(`${window.location.origin}${modo.api}`);
      if (!modo.demo && actual.includes('/demo-api')) guardarApiBase(API_POR_DEFECTO);
      if (modo.demo) this.#mostrarAccesoDemo();
    } catch { /* servidor sin /modo.json (por ejemplo, Live Server) */ }
    $('#api-actual').textContent = obtenerApiBase();
  }

  /** Solo en modo demo: botón para entrar con un usuario de prueba. */
  #mostrarAccesoDemo() {
    $('#acceso-demo').hidden = false;
    $('#btn-demo').addEventListener('click', () => {
      this.correo.value = 'gerente@sgc-estucos.com';
      this.clave.value = 'demo123';
      window.M.updateTextFields();
      this.ingresar();
    });
  }

  #iniciarAjustes() {
    const modal = window.M.Modal.getInstance($('#modal-ajustes'));
    const input = $('#ajuste-api');
    $('#btn-ajustes').addEventListener('click', () => {
      input.value = obtenerApiBase();
      $('#ajuste-resultado').textContent = '';
      window.M.updateTextFields();
      modal.open();
    });
    $('#ajuste-restaurar').addEventListener('click', () => { input.value = API_POR_DEFECTO; window.M.updateTextFields(); });
    $('#ajuste-probar').addEventListener('click', async () => {
      const r = $('#ajuste-resultado');
      r.className = 'resultado-prueba';
      r.textContent = 'Probando…';
      let ok = false;
      try { ok = (await fetch(`${input.value.replace(/\/+$/, '')}/rol`)).ok; } catch { ok = false; }
      r.classList.add(ok ? 'ok' : 'error');
      r.textContent = ok ? '✔ La API respondió correctamente.' : '✖ No hubo respuesta. Revise la URL y que SGC_API esté en ejecución.';
    });
    $('#ajuste-guardar').addEventListener('click', () => {
      guardarApiBase(input.value);
      $('#api-actual').textContent = obtenerApiBase();
      modal.close();
      notificar('Conexión actualizada.');
    });
  }
}

/* ───────── Arranque ───────── */
if (Sesion.actual()) {
  window.location.replace('app.html');
} else {
  document.addEventListener('DOMContentLoaded', () => new PantallaLogin(new ServicioAutenticacion(api)).iniciar());
}
