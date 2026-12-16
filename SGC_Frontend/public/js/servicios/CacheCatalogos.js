/**
 * Caché de listas (catálogos) para los campos de llave foránea.
 * Evita repetir GET api/{entidad} cada vez que se abre un formulario.
 * Guarda objetos de modelo obtenidos con un Repositorio por entidad.
 */
import { ENTIDADES } from '../entidades.js';
import { modeloPara } from '../modelos/index.js';
import { Repositorio } from './Repositorio.js';

export class CacheCatalogos {
  #api;
  #cache = new Map(); // id -> { datos, hora, promesa }
  #repositorios = new Map();

  constructor(api, vigenciaMs = 60_000) {
    this.#api = api;
    this.vigenciaMs = vigenciaMs;
  }

  /** Repositorio de una entidad (se crea una sola vez). */
  repositorio(id) {
    if (!this.#repositorios.has(id)) this.#repositorios.set(id, new Repositorio(this.#api, modeloPara(id)));
    return this.#repositorios.get(id);
  }

  async obtener(id) {
    const e = this.#cache.get(id);
    if (e?.datos && Date.now() - e.hora < this.vigenciaMs) return e.datos;
    if (e?.promesa) return e.promesa;
    const promesa = this.repositorio(id).listar()
      .then((datos) => { this.fijar(id, datos); return datos; })
      .catch((err) => { this.#cache.delete(id); throw err; });
    this.#cache.set(id, { promesa });
    return promesa;
  }

  fijar(id, datos) {
    this.#cache.set(id, { datos, hora: Date.now() });
  }

  lista(id) {
    return this.#cache.get(id)?.datos || [];
  }

  buscar(id, valorLlave) {
    const llave = ENTIDADES[id].keys[0];
    return this.lista(id).find((r) => String(r[llave]) === String(valorLlave)) || null;
  }

  invalidar(id) {
    this.#cache.delete(id);
  }

  limpiar() {
    this.#cache.clear();
  }
}
