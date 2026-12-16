/**
 * Autenticación y permisos por rol (épica E-01).
 *
 * SGC_API no expone un endpoint de login, por eso ServicioAutenticacion:
 *  1. Busca el Usuario por correo en GET api/usuario.
 *  2. Verifica su estado con usuario.verificarAcceso() (solo «activo» puede ingresar).
 *  3. Carga su Rol y sus Permisos (api/rol, api/rol_permiso, api/permiso).
 * El resultado es un objeto Sesion que decide qué puede hacer el usuario.
 * La verificación de la contraseña (hash) debe hacerse en el backend.
 */
import { Usuario, Rol, Permiso, LoginError } from '../modelos/Usuario.js';
import { modeloPara } from '../modelos/index.js';
import { Repositorio } from './Repositorio.js';

export { LoginError };

const CLAVE = 'sgc.sesion';
let enMemoria = null;

/** Sesión del usuario que ingresó: datos básicos y permisos «modulo:accion». */
export class Sesion {
  constructor(datos = {}) {
    Object.assign(this, datos);
    this.permisos = Array.isArray(datos.permisos) ? datos.permisos : [];
  }

  /** ¿Puede hacer `accion` (leer | escribir | eliminar) en la entidad? */
  puede(entidad, accion) {
    return this.permisos.includes(`${entidad.permiso}:${accion}`);
  }

  get iniciales() {
    return new Usuario({ nombre_completo: this.nombre }).iniciales();
  }

  /** Guarda la sesión en el navegador (sessionStorage). */
  guardar() {
    enMemoria = this;
    try { sessionStorage.setItem(CLAVE, JSON.stringify(this)); } catch { /* sin almacenamiento */ }
    return this;
  }

  /** Sesión guardada o null. */
  static actual() {
    try {
      const s = sessionStorage.getItem(CLAVE);
      return s ? new Sesion(JSON.parse(s)) : enMemoria;
    } catch {
      return enMemoria;
    }
  }

  static cerrar() {
    enMemoria = null;
    try { sessionStorage.removeItem(CLAVE); } catch { /* sin almacenamiento */ }
  }
}

export class ServicioAutenticacion {
  constructor(api) {
    this.usuarios = new Repositorio(api, Usuario);
    this.roles = new Repositorio(api, Rol);
    this.permisos = new Repositorio(api, Permiso);
    this.rolPermisos = new Repositorio(api, modeloPara('rol_permiso'));
  }

  /** Busca al usuario por correo y verifica que pueda ingresar. */
  static evaluarAcceso(usuarios, correo) {
    const usuario = usuarios.map((u) => Usuario.desde(u)).find((u) => u.tieneCorreo(correo));
    if (!usuario) throw new LoginError('No existe un usuario registrado con ese correo.');
    usuario.verificarAcceso();
    return usuario;
  }

  /** Lista «modulo:accion» de un rol a partir de rol_permisos y permisos. */
  static permisosDelRol(idRol, rolPermisos, permisos) {
    const porId = new Map(permisos.map((p) => [Number(p.id_permiso), Permiso.desde(p)]));
    return rolPermisos
      .filter((rp) => Number(rp.id_rol) === Number(idRol) && rp.activo !== false && rp.activo !== 'False' && rp.activo !== '0')
      .map((rp) => porId.get(Number(rp.id_permiso)))
      .filter(Boolean)
      .map((p) => p.clave());
  }

  /** Inicia sesión y devuelve un objeto Sesion ya guardado. */
  async iniciarSesion(correo) {
    const usuario = ServicioAutenticacion.evaluarAcceso(await this.usuarios.listar(), correo);
    const [roles, rolPermisos, permisos] = await Promise.all([
      this.roles.listar(), this.rolPermisos.listar(), this.permisos.listar(),
    ]);
    const rol = roles.find((r) => Number(r.id_rol) === Number(usuario.id_rol));
    return new Sesion({
      id_usuario: usuario.id_usuario,
      nombre: usuario.nombre_completo,
      correo: usuario.correo,
      id_rol: usuario.id_rol,
      rol: rol?.nombre_rol || 'Sin rol',
      permisos: ServicioAutenticacion.permisosDelRol(usuario.id_rol, rolPermisos, permisos),
      inicio: new Date().toISOString(),
    }).guardar();
  }
}
