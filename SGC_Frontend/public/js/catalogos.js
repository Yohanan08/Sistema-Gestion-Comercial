/**
 * Compatibilidad: la caché ahora es la clase CacheCatalogos (servicios/CacheCatalogos.js).
 */
import { CacheCatalogos } from './servicios/CacheCatalogos.js';

export { CacheCatalogos };

export function crearCatalogos(api) {
  return new CacheCatalogos(api);
}
