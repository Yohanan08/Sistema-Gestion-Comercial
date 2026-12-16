/**
 * Modelos de ventas y facturación (épicas E-05 y E-02) con sus cálculos.
 */
import { Modelo, numero, redondear } from './Modelo.js';
import { ENTIDADES } from '../entidades.js';

export class Cotizacion extends Modelo {
  static entidad = ENTIDADES.cotizacion;
  static TASA_IVA = 0.19;

  calcularIva(tasa = Cotizacion.TASA_IVA) {
    return redondear(numero(this.subtotal) * tasa);
  }

  calcularTotal() {
    return redondear(numero(this.subtotal) + numero(this.iva));
  }

  calcularDerivados() {
    return { total: this.calcularTotal() };
  }
}

export class CotizacionDetalle extends Modelo {
  static entidad = ENTIDADES.cotizacion_detalle;

  calcularSubtotal() {
    return redondear(numero(this.cantidad) * numero(this.precio_unitario));
  }

  calcularDerivados() {
    return { subtotal: this.calcularSubtotal() };
  }
}

export class FacturaElectronica extends Modelo {
  static entidad = ENTIDADES.factura_electronica;

  /** Total a pagar = subtotal + IVA − retenciones. */
  calcularTotal() {
    return redondear(numero(this.subtotal) + numero(this.iva) - numero(this.retefuente) - numero(this.reteiva));
  }

  calcularDerivados() {
    return { total: this.calcularTotal() };
  }
}

export class Pedido extends Modelo {
  static entidad = ENTIDADES.pedido;

  estaPendienteDeDespacho() {
    return this.estado === 'pendiente_despacho';
  }
}
