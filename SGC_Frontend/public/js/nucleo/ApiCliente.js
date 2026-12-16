/**
 * Cliente HTTP de la API REST SGC_API.
 *
 * Protocolo: HTTP/HTTPS, arquitectura REST, formato JSON (application/json).
 *   GET    api/{entidad}          -> 200 + lista JSON
 *   GET    api/{entidad}/{id}     -> 200 + lista JSON (0 o 1 elemento)
 *   POST   api/{entidad}          -> 200 + true/false   (cuerpo JSON)
 *   PUT    api/{entidad}          -> 200 + true/false   (cuerpo JSON con la llave)
 *   DELETE api/{entidad}/{id}     -> 200 + true/false
 * Llaves compuestas (producto_precio, rol_permiso): api/{entidad}/{a}/{b}
 */

/** Error de comunicación con la API (hereda de Error). */
export class ApiError extends Error {
  constructor(mensaje, { status = 0, detalle = '' } = {}) {
    super(mensaje);
    this.name = 'ApiError';
    this.status = status;
    this.detalle = detalle;
  }
}

export class ApiCliente {
  #base;
  #registro;

  /**
   * @param {string|Function} base URL base (o función que la devuelve), p. ej. https://localhost:44397/api
   * @param {import('./RegistroPeticiones.js').RegistroPeticiones} [registro] registro opcional de peticiones
   */
  constructor(base, registro = null) {
    this.#base = base;
    this.#registro = registro;
  }

  /** URL base vigente. */
  get base() {
    return typeof this.#base === 'function' ? this.#base() : this.#base;
  }

  /** Construye la URL de un recurso: base/endpoint/llave1/llave2 */
  static construirUrl(base, endpoint, llaves = []) {
    const partes = [String(base).replace(/\/+$/, ''), endpoint];
    for (const k of llaves) {
      if (k === undefined || k === null || k === '') throw new ApiError('Falta el identificador del registro.');
      partes.push(encodeURIComponent(k));
    }
    return partes.join('/');
  }

  /* ───────── Métodos CRUD ───────── */

  /** GET api/{entidad} */
  async listar(entidad) {
    const datos = await this.#solicitar('GET', ApiCliente.construirUrl(this.base, entidad.endpoint));
    return Array.isArray(datos) ? datos : [];
  }

  /** GET api/{entidad}/{id} */
  async obtener(entidad, llaves) {
    const datos = await this.#solicitar('GET', ApiCliente.construirUrl(this.base, entidad.endpoint, llaves));
    return Array.isArray(datos) ? datos[0] ?? null : datos;
  }

  /** POST api/{entidad} */
  async registrar(entidad, registro) {
    const r = await this.#solicitar('POST', ApiCliente.construirUrl(this.base, entidad.endpoint), registro);
    return ApiCliente.#exigirConfirmacion(r, 'registrar');
  }

  /** PUT api/{entidad} */
  async actualizar(entidad, registro) {
    const r = await this.#solicitar('PUT', ApiCliente.construirUrl(this.base, entidad.endpoint), registro);
    return ApiCliente.#exigirConfirmacion(r, 'actualizar');
  }

  /** DELETE api/{entidad}/{id} */
  async eliminar(entidad, registroOLlaves) {
    const llaves = Array.isArray(registroOLlaves) ? registroOLlaves : entidad.llaveDe(registroOLlaves);
    const r = await this.#solicitar('DELETE', ApiCliente.construirUrl(this.base, entidad.endpoint, llaves));
    return ApiCliente.#exigirConfirmacion(r, 'eliminar');
  }

  /* ───────── Comunicación HTTP ───────── */

  async #solicitar(metodo, url, cuerpo) {
    const conCuerpo = cuerpo !== undefined;
    const json = conCuerpo ? JSON.stringify(cuerpo) : undefined;
    const inicio = globalThis.performance?.now?.() ?? Date.now();
    const anotar = (datos) => this.#registro?.agregar({
      metodo, url, solicitud: conCuerpo ? JSON.parse(json) : null,
      ms: Math.round((globalThis.performance?.now?.() ?? Date.now()) - inicio), ...datos,
    });

    let respuesta;
    try {
      respuesta = await fetch(url, {
        method: metodo,
        headers: conCuerpo ? { 'Content-Type': 'application/json', Accept: 'application/json' } : { Accept: 'application/json' },
        body: json,
      });
    } catch (e) {
      anotar({ estado: 0, ok: false, respuesta: null, error: 'Sin conexión' });
      throw new ApiError(
        'No hay conexión con la API. Verifique que SGC_API esté en ejecución en Visual Studio y que el certificado HTTPS de localhost esté aceptado en el navegador.',
        { detalle: e?.message },
      );
    }

    const texto = await respuesta.text();
    let datos = null;
    if (texto) {
      try { datos = JSON.parse(texto); } catch { datos = texto; }
    }
    anotar({
      estado: respuesta.status,
      ok: respuesta.ok,
      tipoContenido: respuesta.headers?.get?.('content-type') || '',
      respuesta: datos,
    });

    if (!respuesta.ok) {
      const detalle = datos?.ExceptionMessage || datos?.Message || (typeof datos === 'string' ? datos.slice(0, 300) : '');
      throw new ApiError(`La API respondió con error ${respuesta.status}.`, { status: respuesta.status, detalle });
    }
    return datos;
  }

  /** Los métodos POST/PUT/DELETE de SGC_API devuelven true o false. */
  static #exigirConfirmacion(resultado, accion) {
    if (resultado === true) return true;
    throw new ApiError(
      `La base de datos no permitió ${accion} el registro.`,
      { detalle: 'Posibles causas: dato duplicado (NIT, correo, referencia…), una llave foránea que no existe o un registro que tiene información relacionada.' },
    );
  }
}
