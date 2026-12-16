/**
 * Funciones de apoyo de la sesión. La lógica está en las clases
 * Sesion y ServicioAutenticacion (servicios/Autenticacion.js).
 */
import { api as apiPorDefecto } from './api.js';
import { Sesion, ServicioAutenticacion, LoginError } from './servicios/Autenticacion.js';

export { Sesion, ServicioAutenticacion, LoginError };

export const permisosDelRol = (idRol, rolPermisos, permisos) => ServicioAutenticacion.permisosDelRol(idRol, rolPermisos, permisos);
export const evaluarAcceso = (usuarios, correo) => ServicioAutenticacion.evaluarAcceso(usuarios, correo);

export function iniciarSesion(correo, _contrasena, api = apiPorDefecto) {
  return new ServicioAutenticacion(api).iniciarSesion(correo);
}

export const obtenerSesion = () => Sesion.actual();
export const guardarSesion = (datos) => new Sesion(datos).guardar();
export const cerrarSesion = () => Sesion.cerrar();

/** Funciona con un objeto Sesion o con un objeto simple que tenga `permisos`. */
export function puede(sesion, entidad, accion) {
  return sesion instanceof Sesion ? sesion.puede(entidad, accion) : Boolean(sesion?.permisos?.includes(`${entidad.permiso}:${accion}`));
}
