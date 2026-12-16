/**
 * Configuración de conexión con la API REST (SGC_API).
 * La URL por defecto es la de IIS Express en Visual Studio (SGC_API.csproj → IISUrl).
 * Se puede cambiar desde el ícono de ajustes de la aplicación sin tocar el código.
 */
export const API_POR_DEFECTO = 'https://localhost:44397/api';
const CLAVE = 'sgc.apiBase';

export function obtenerApiBase() {
  try {
    return globalThis.localStorage?.getItem(CLAVE) || API_POR_DEFECTO;
  } catch {
    return API_POR_DEFECTO;
  }
}

export function guardarApiBase(url) {
  try {
    const limpia = String(url || '').trim().replace(/\/+$/, '');
    if (limpia && limpia !== API_POR_DEFECTO) globalThis.localStorage?.setItem(CLAVE, limpia);
    else globalThis.localStorage?.removeItem(CLAVE);
  } catch {
    /* almacenamiento no disponible: se usa la URL por defecto */
  }
}
