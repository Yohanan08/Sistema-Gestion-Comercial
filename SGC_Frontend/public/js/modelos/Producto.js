/**
 * Módulo de productos (épica E-03): Producto y Cliente.
 */
import { Modelo, numero, redondear } from './Modelo.js';
import { ENTIDADES } from '../entidades.js';

export class Producto extends Modelo {
  static entidad = ENTIDADES.producto;
  static TASA_IVA = 0.19;

  /** El stock actual está por debajo del mínimo. */
  tieneStockBajo() {
    return numero(this.stock_actual) < numero(this.stock_minimo);
  }

  /** Unidades que faltan para llegar al stock mínimo. */
  unidadesPorReponer() {
    return Math.max(0, numero(this.stock_minimo) - numero(this.stock_actual));
  }

  /** Precio base más IVA. */
  precioConIva(tasa = Producto.TASA_IVA) {
    return redondear(numero(this.precio_base) * (1 + tasa));
  }

  estaActivo() {
    return this.activo === true || this.activo === 'true' || this.activo === 1;
  }

  alerta() {
    return this.tieneStockBajo() ? 'Stock bajo' : null;
  }
}

export class Cliente extends Modelo {
  static entidad = ENTIDADES.cliente;

  /** Cupo de crédito que aún puede usar. */
  cupoDisponible() {
    return Math.max(0, numero(this.cupo_credito) - numero(this.saldo_actual));
  }

  esPersonaJuridica() {
    return this.tipo_persona === 'juridica';
  }

  alerta() {
    return numero(this.cupo_credito) > 0 && this.cupoDisponible() === 0 ? 'Sin cupo' : null;
  }
}
