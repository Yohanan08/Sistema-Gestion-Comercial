/**
 * Módulo de gestión de usuarios (épica E-01): Usuario, Rol y Permiso.
 */
import { Modelo } from './Modelo.js';
import { ENTIDADES } from '../entidades.js';

/** Error de inicio de sesión (credenciales o estado de la cuenta). */
export class LoginError extends Error {
  constructor(mensaje) {
    super(mensaje);
    this.name = 'LoginError';
  }
}

export class Usuario extends Modelo {
  static entidad = ENTIDADES.usuario;
  static ESTADOS = Object.freeze({ ACTIVO: 'activo', BLOQUEADO: 'bloqueado', INACTIVO: 'inactivo' });

  get estadoNormalizado() {
    return String(this.estado || '').toLowerCase();
  }

  estaActivo() {
    return this.estadoNormalizado === Usuario.ESTADOS.ACTIVO;
  }

  estaBloqueado() {
    return this.estadoNormalizado === Usuario.ESTADOS.BLOQUEADO;
  }

  /** ¿El correo escrito corresponde a este usuario? (sin importar mayúsculas) */
  tieneCorreo(correo) {
    return String(this.correo || '').toLowerCase() === String(correo || '').trim().toLowerCase();
  }

  /** Lanza LoginError si la cuenta no puede ingresar. */
  verificarAcceso() {
    if (this.estaBloqueado()) throw new LoginError('Su cuenta está bloqueada por intentos fallidos. Contacte al Equipo TI.');
    if (!this.estaActivo()) throw new LoginError('Su cuenta está inactiva. Contacte al administrador.');
    return true;
  }

  /** Iniciales para el avatar: «Ricardo Alberto Salazar» -> «RA». */
  iniciales() {
    return String(this.nombre_completo || '?').split(/\s+/).map((p) => p[0]).slice(0, 2).join('').toUpperCase();
  }
}

export class Rol extends Modelo {
  static entidad = ENTIDADES.rol;
}

export class Permiso extends Modelo {
  static entidad = ENTIDADES.permiso;

  /** Clave única del permiso, p. ej. «clientes:escribir». */
  clave() {
    return `${this.modulo}:${this.accion}`;
  }
}
