/**
 * Clase Entidad: describe una tabla de la base de datos (metadatos).
 * Sabe cuáles son sus campos, su llave primaria, cómo se llama su endpoint en la API
 * y cómo mostrar un registro. Las 25 entidades del SGC son instancias de esta clase.
 */
export function capitalizar(texto) {
  const t = String(texto ?? '').replace(/_/g, ' ');
  return t.charAt(0).toUpperCase() + t.slice(1);
}

export class Entidad {
  /**
   * @param {string} id        identificador (cliente, producto, usuario…)
   * @param {object} definicion endpoint, nombre, keys, campos, columnas, permiso…
   */
  constructor(id, definicion) {
    Object.assign(this, definicion);
    this.id = id;
    this.campos = definicion.campos.map((c) => ({ type: 'text', ...c }));
  }

  /** ¿La llave primaria tiene dos columnas? (producto_precio, rol_permiso) */
  get esLlaveCompuesta() {
    return this.keys.length > 1;
  }

  /** Campos que se pueden escribir en el formulario (sin los de solo lectura). */
  camposEditables() {
    return this.campos.filter((c) => !c.readonly);
  }

  /** Campo por nombre. Las llaves se tratan como enteros de solo lectura. */
  campo(nombre) {
    const campo = this.campos.find((c) => c.name === nombre);
    if (campo) return campo;
    if (this.keys.includes(nombre)) return { name: nombre, label: 'ID', type: 'id', readonly: true };
    return { name: nombre, label: capitalizar(nombre), type: 'text', readonly: true };
  }

  /** Entidades que esta tabla referencia con llaves foráneas. */
  referencias(soloColumnas = false) {
    const campos = soloColumnas
      ? [...this.columnas, ...this.keys].map((n) => this.campo(n))
      : this.campos;
    return [...new Set(campos.filter((c) => c.type === 'fk').map((c) => c.ref))];
  }

  /** Valores de la llave de un registro, en el orden de la ruta de la API. */
  llaveDe(registro) {
    return this.keys.map((k) => registro?.[k]);
  }

  /** Texto legible de un registro cuando otra tabla lo referencia. */
  etiquetaDe(registro) {
    if (!registro) return '';
    if (typeof this.etiqueta === 'function') return this.etiqueta(registro);
    return `#${this.llaveDe(registro).join('-')}`;
  }

  /** Ruta REST del recurso (para mostrarla en pantalla). */
  ruta(llaves = []) {
    return ['api', this.endpoint, ...llaves].join('/');
  }
}
