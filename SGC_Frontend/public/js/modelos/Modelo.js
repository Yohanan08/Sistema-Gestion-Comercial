/**
 * Clase base de todos los modelos del SGC.
 *
 * Un modelo es un objeto con los datos de un registro (un usuario, un producto…)
 * y los métodos que trabajan con esos datos. Cada clase hija indica su Entidad
 * (la tabla) en la propiedad estática `entidad` y puede agregar su propio comportamiento.
 *
 *   Modelo
 *    ├── Usuario      (estado, acceso, iniciales)
 *    ├── Rol, Permiso
 *    ├── Producto     (stock bajo, precio con IVA)
 *    ├── Cliente      (cupo disponible)
 *    ├── Cotizacion, CotizacionDetalle, FacturaElectronica (cálculo de totales)
 *    └── … una clase genérica para las demás tablas
 */
import { validarRegistro } from '../validacion.js';
import { construirPayload } from '../formato.js';

export class Modelo {
  /** Entidad (tabla) a la que pertenece la clase. Las clases hijas la definen. */
  static entidad = null;

  constructor(datos = {}) {
    Object.assign(this, datos);
  }

  /** Crea una instancia a partir de un objeto JSON de la API (o la devuelve si ya lo es). */
  static desde(datos) {
    return datos instanceof this ? datos : new this(datos);
  }

  /** Atajo para acceder a la entidad desde una instancia. */
  get entidad() {
    return this.constructor.entidad;
  }

  /** Valores de la llave primaria, p. ej. [5] o [2, 3]. */
  llave() {
    return this.entidad.llaveDe(this);
  }

  /** ¿Todavía no tiene llave asignada por la base de datos? */
  esNuevo() {
    return this.llave().some((v) => v === undefined || v === null || v === '');
  }

  /** Texto para mostrar el registro en listas y mensajes. */
  etiqueta() {
    return this.entidad.etiquetaDe(this);
  }

  /** Valida los datos con las reglas de la base de datos. Devuelve { campo: mensaje }. */
  validar() {
    return validarRegistro(this.entidad, this);
  }

  esValido() {
    return Object.keys(this.validar()).length === 0;
  }

  /** Campos que se calculan a partir de otros (los modelos hijos lo sobrescriben). */
  calcularDerivados() {
    return {};
  }

  /** Mensaje de alerta para resaltar el registro en la tabla (o null). */
  alerta() {
    return null;
  }

  /** Objeto que se envía a la API en formato JSON (POST / PUT). */
  toJSON() {
    return construirPayload(this.entidad, this, this);
  }
}

/** Convierte a número; si no es válido devuelve 0. */
export const numero = (valor) => Number(valor) || 0;
export const redondear = (valor) => Math.round(valor * 100) / 100;
