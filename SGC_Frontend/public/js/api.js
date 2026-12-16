/**
 * Instancias compartidas del cliente de la API.
 * La lógica está en la clase ApiCliente (nucleo/ApiCliente.js).
 */
import { obtenerApiBase } from './config.js';
import { ApiCliente, ApiError } from './nucleo/ApiCliente.js';
import { RegistroPeticiones } from './nucleo/RegistroPeticiones.js';

export { ApiCliente, ApiError };

/** Registro de todas las peticiones HTTP de la aplicación (panel «Peticiones HTTP»). */
export const registroPeticiones = new RegistroPeticiones();

/** Cliente único que usan todas las pantallas. */
export const api = new ApiCliente(obtenerApiBase, registroPeticiones);

/** Crea un cliente con otra URL base (se usa en las pruebas). */
export function crearApi(base = obtenerApiBase, registro = null) {
  return new ApiCliente(base, registro);
}

export const construirUrl = (base, endpoint, llaves) => ApiCliente.construirUrl(base, endpoint, llaves);
