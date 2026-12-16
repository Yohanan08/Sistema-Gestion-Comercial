/**
 * Repositorio genérico (patrón Repository).
 * Une el cliente de la API con una clase de modelo: lo que llega de la API en JSON
 * se convierte en objetos del modelo (Usuario, Producto…), y los objetos se envían
 * de vuelta a la API en JSON con sus métodos CRUD.
 *
 *   const productos = new Repositorio(api, Producto);
 *   const lista = await productos.listar();        // [Producto, Producto, …]
 *   lista.filter((p) => p.tieneStockBajo());
 */
import { ApiError } from '../nucleo/ApiCliente.js';

/** Error de validación: los datos del modelo no cumplen las reglas. */
export class ValidacionError extends ApiError {
  constructor(errores) {
    super('Los datos no son válidos.', { detalle: Object.values(errores).join(' ') });
    this.name = 'ValidacionError';
    this.errores = errores;
  }
}

export class Repositorio {
  /**
   * @param {import('../nucleo/ApiCliente.js').ApiCliente} api cliente HTTP
   * @param {typeof import('../modelos/Modelo.js').Modelo} ClaseModelo clase del modelo
   */
  constructor(api, ClaseModelo) {
    if (!ClaseModelo?.entidad) throw new Error('El repositorio necesita una clase de modelo con entidad.');
    this.api = api;
    this.Modelo = ClaseModelo;
  }

  get entidad() {
    return this.Modelo.entidad;
  }

  /** GET: todos los registros como objetos del modelo. */
  async listar() {
    const datos = await this.api.listar(this.entidad);
    return datos.map((d) => this.Modelo.desde(d));
  }

  /** GET por llave: un objeto del modelo o null. */
  async obtener(llaves) {
    const datos = await this.api.obtener(this.entidad, Array.isArray(llaves) ? llaves : [llaves]);
    return datos ? this.Modelo.desde(datos) : null;
  }

  /** POST: valida y registra. */
  async registrar(datos) {
    const modelo = this.#validado(datos);
    return this.api.registrar(this.entidad, modelo);
  }

  /** PUT: valida y actualiza. */
  async actualizar(datos) {
    const modelo = this.#validado(datos);
    return this.api.actualizar(this.entidad, modelo);
  }

  /** DELETE por objeto o por llaves. */
  async eliminar(modeloOLlaves) {
    const llaves = Array.isArray(modeloOLlaves) ? modeloOLlaves : this.Modelo.desde(modeloOLlaves).llave();
    return this.api.eliminar(this.entidad, llaves);
  }

  #validado(datos) {
    const modelo = this.Modelo.desde(datos);
    const errores = modelo.validar();
    if (Object.keys(errores).length) throw new ValidacionError(errores);
    return modelo;
  }
}
