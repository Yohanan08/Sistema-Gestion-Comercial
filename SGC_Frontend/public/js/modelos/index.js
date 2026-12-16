/**
 * Catálogo de modelos: devuelve la clase que corresponde a cada entidad.
 * Las tablas sin comportamiento especial reciben una clase genérica que hereda de Modelo.
 */
import { ENTIDADES } from '../entidades.js';
import { Modelo } from './Modelo.js';
import { Usuario, Rol, Permiso, LoginError } from './Usuario.js';
import { Producto, Cliente } from './Producto.js';
import { Cotizacion, CotizacionDetalle, FacturaElectronica, Pedido } from './Ventas.js';

export { Modelo, Usuario, Rol, Permiso, LoginError, Producto, Cliente, Cotizacion, CotizacionDetalle, FacturaElectronica, Pedido };

const ESPECIALES = {
  usuario: Usuario,
  rol: Rol,
  permiso: Permiso,
  producto: Producto,
  cliente: Cliente,
  cotizacion: Cotizacion,
  cotizacion_detalle: CotizacionDetalle,
  factura_electronica: FacturaElectronica,
  pedido: Pedido,
};

const genericos = new Map();

/** Clase del modelo para una entidad (por ejemplo modeloPara('producto') -> Producto). */
export function modeloPara(idEntidad) {
  if (ESPECIALES[idEntidad]) return ESPECIALES[idEntidad];
  if (!ENTIDADES[idEntidad]) throw new Error(`No existe la entidad «${idEntidad}».`);
  if (!genericos.has(idEntidad)) {
    const Clase = class extends Modelo {
      static entidad = ENTIDADES[idEntidad];
    };
    Object.defineProperty(Clase, 'name', { value: `Modelo_${idEntidad}` });
    genericos.set(idEntidad, Clase);
  }
  return genericos.get(idEntidad);
}
