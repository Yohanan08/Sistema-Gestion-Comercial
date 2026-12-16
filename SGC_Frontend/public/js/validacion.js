/**
 * Validaciones del lado del cliente.
 * Replican las restricciones de la base de datos (NOT NULL, VARCHAR(n), CHECK)
 * para avisar al usuario antes de enviar los datos a la API.
 * Módulo sin dependencias del DOM: se prueba con `npm test`.
 */
import { camposEditables } from './entidades.js';

const RE_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const RE_TELEFONO = /^[0-9+()\s-]{7,20}$/;

const vacio = (v) => v === undefined || v === null || (typeof v === 'string' && v.trim() === '');

/**
 * Valida un valor según la definición del campo.
 * @returns {string|null} mensaje de error o null si es válido
 */
export function validarCampo(campo, valor) {
  if (campo.type === 'bool') return null;

  if (vacio(valor)) {
    return campo.required ? `${campo.label} es obligatorio.` : null;
  }

  const texto = String(valor).trim();

  // SGC_API arma las sentencias SQL con interpolación de texto: una comilla simple rompería el EXECUTE.
  if (texto.includes("'")) return `${campo.label} no puede contener comillas simples (').`;

  if (campo.maxLength && texto.length > campo.maxLength) {
    return `${campo.label} admite máximo ${campo.maxLength} caracteres.`;
  }
  if (campo.minLength && texto.length < campo.minLength) {
    return `${campo.label} debe tener mínimo ${campo.minLength} caracteres.`;
  }

  switch (campo.type) {
    case 'email':
      if (!RE_CORREO.test(texto)) return 'Escriba un correo válido (ej. nombre@empresa.com).';
      break;
    case 'tel':
      if (!RE_TELEFONO.test(texto)) return 'Escriba un teléfono válido (7 a 20 dígitos).';
      break;
    case 'int':
    case 'fk': {
      const n = Number(texto);
      if (!Number.isInteger(n)) return campo.type === 'fk' ? `Seleccione ${campo.label.toLowerCase()}.` : `${campo.label} debe ser un número entero.`;
      const err = validarRango(campo, n);
      if (err) return err;
      break;
    }
    case 'decimal':
    case 'money': {
      const n = Number(texto);
      if (!Number.isFinite(n)) return `${campo.label} debe ser un número.`;
      const err = validarRango(campo, n);
      if (err) return err;
      if (campo.type === 'money' && n > 9999999999.99) return `${campo.label} supera el máximo permitido.`;
      break;
    }
    case 'select':
      if (campo.options && !campo.permitirOtro && !campo.options.some((o) => String(o.value) === texto)) {
        return `Seleccione una opción válida de ${campo.label.toLowerCase()}.`;
      }
      break;
    case 'date':
    case 'datetime':
      if (Number.isNaN(Date.parse(texto))) return `${campo.label} no es una fecha válida.`;
      break;
    default:
      break;
  }

  if (campo.pattern && !campo.pattern.test(texto)) {
    return campo.patternMsg || `${campo.label} tiene un formato no válido.`;
  }
  return null;
}

function validarRango(campo, n) {
  if (campo.min !== undefined && n < campo.min) return `${campo.label} debe ser mayor o igual a ${campo.min}.`;
  if (campo.max !== undefined && n > campo.max) return `${campo.label} debe ser menor o igual a ${campo.max}.`;
  return null;
}

/**
 * Valida todos los campos editables de un registro.
 * @returns {Record<string,string>} errores por nombre de campo (vacío si todo es válido)
 */
export function validarRegistro(entidad, datos) {
  const errores = {};
  for (const campo of camposEditables(entidad)) {
    const error = validarCampo(campo, datos[campo.name]);
    if (error) errores[campo.name] = error;
  }
  return errores;
}

/** Validación del formulario de inicio de sesión. */
export function validarLogin({ correo, contrasena }) {
  const errores = {};
  if (vacio(correo)) errores.correo = 'Escriba su correo.';
  else if (!RE_CORREO.test(String(correo).trim())) errores.correo = 'El correo no tiene un formato válido.';
  if (vacio(contrasena)) errores.contrasena = 'Escriba su contraseña.';
  else if (String(contrasena).length < 6) errores.contrasena = 'La contraseña tiene mínimo 6 caracteres.';
  return errores;
}
