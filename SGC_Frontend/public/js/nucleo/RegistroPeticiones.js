/**
 * Registro de peticiones HTTP (patrón Observador).
 * Guarda cada petición que el frontend hace al backend: método, URL, código de estado,
 * tiempo, tipo de contenido y los datos JSON enviados y recibidos.
 * El panel «Peticiones HTTP» de la aplicación se suscribe para mostrarlas en vivo.
 */
export class RegistroPeticiones {
  #peticiones = [];
  #suscriptores = new Set();
  #siguienteId = 1;

  constructor(maximo = 60) {
    this.maximo = maximo;
  }

  /** Agrega una petición y avisa a los suscriptores. */
  agregar(datos) {
    const peticion = { id: this.#siguienteId++, hora: new Date(), ...datos };
    this.#peticiones.unshift(peticion);
    if (this.#peticiones.length > this.maximo) this.#peticiones.pop();
    this.#notificar();
    return peticion;
  }

  /** Copia de la lista (la más reciente primero). */
  get peticiones() {
    return [...this.#peticiones];
  }

  get total() {
    return this.#peticiones.length;
  }

  limpiar() {
    this.#peticiones = [];
    this.#notificar();
  }

  /** Registra una función que se ejecuta con cada cambio. Devuelve la función para cancelar. */
  suscribir(funcion) {
    this.#suscriptores.add(funcion);
    return () => this.#suscriptores.delete(funcion);
  }

  #notificar() {
    for (const funcion of this.#suscriptores) {
      try { funcion(this.peticiones); } catch (e) { console.error('[RegistroPeticiones]', e); }
    }
  }
}
