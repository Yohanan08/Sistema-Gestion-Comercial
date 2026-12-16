/**
 * Conversión y formato de datos entre la API y la interfaz.
 * Módulo sin dependencias del DOM: se prueba con `npm test`.
 */
import { camposEditables, capitalizar } from './entidades.js';

const pesos = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
const numero = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 });

export function formatearMoneda(valor) {
  const n = Number(valor);
  return Number.isFinite(n) ? pesos.format(n) : '';
}

export function formatearNumero(valor) {
  const n = Number(valor);
  return Number.isFinite(n) ? numero.format(n) : '';
}

const dos = (n) => String(n).padStart(2, '0');

/** Convierte "2026-08-05T10:00:00" en "05/08/2026 10:00". Sin conversión de zona horaria. */
export function formatearFecha(valor, conHora = true) {
  if (!valor) return '';
  const m = String(valor).match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/);
  if (!m) return String(valor);
  const [, a, mes, d, h, min] = m;
  if (a === '0001') return '';
  return conHora && h ? `${d}/${mes}/${a} ${h}:${min}` : `${d}/${mes}/${a}`;
}

/** Valor de la API -> valor para un <input>. */
export function aValorDeInput(campo, valor) {
  if (valor === null || valor === undefined) return '';
  switch (campo.type) {
    case 'datetime': {
      const m = String(valor).match(/^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})/);
      return m && !m[1].startsWith('0001') ? `${m[1]}T${m[2]}` : '';
    }
    case 'date': {
      const m = String(valor).match(/^(\d{4}-\d{2}-\d{2})/);
      return m && !m[1].startsWith('0001') ? m[1] : '';
    }
    case 'bool':
      return valor === true || valor === 'true' || valor === 1 || valor === '1';
    default:
      return String(valor);
  }
}

/** Valor de un <input> -> valor tipado para enviar a la API (JSON). */
export function desdeValorDeInput(campo, valor) {
  if (campo.type === 'bool') return valor === true || valor === 'true' || valor === 'on';
  const texto = typeof valor === 'string' ? valor.trim() : valor;
  if (texto === '' || texto === null || texto === undefined) {
    const esNumerico = ['int', 'fk', 'decimal', 'money'].includes(campo.type);
    return campo.nullable || esNumerico ? null : '';
  }
  switch (campo.type) {
    case 'int':
    case 'fk':
      return parseInt(texto, 10);
    case 'decimal':
    case 'money':
      return Math.round(Number(texto) * 100) / 100;
    case 'datetime':
      return String(texto).length === 16 ? `${texto}:00` : texto;
    default:
      return campo.mayusculas ? String(texto).toUpperCase() : texto;
  }
}

/**
 * Arma el cuerpo JSON para POST/PUT.
 * Parte del registro original (para conservar llaves y campos que no se editan)
 * y sobrescribe con los valores tipados del formulario.
 */
export function construirPayload(entidad, valoresFormulario, original = null) {
  const payload = {};
  if (original) {
    for (const k of entidad.keys) payload[k] = original[k];
  }
  for (const campo of camposEditables(entidad)) {
    payload[campo.name] = desdeValorDeInput(campo, valoresFormulario[campo.name]);
  }
  return payload;
}

/** Texto de una celda de la tabla. */
export function formatearCelda(campo, valor, etiquetaFk) {
  if (valor === null || valor === undefined || valor === '') return '—';
  switch (campo.type) {
    case 'money':
      return formatearMoneda(valor);
    case 'decimal':
      return formatearNumero(valor);
    case 'datetime':
      return formatearFecha(valor, true) || '—';
    case 'date':
      return formatearFecha(valor, false) || '—';
    case 'bool':
      return aValorDeInput(campo, valor) ? 'Sí' : 'No';
    case 'select': {
      const op = campo.options?.find((o) => String(o.value) === String(valor));
      return op ? op.label : capitalizar(valor);
    }
    case 'fk':
      return etiquetaFk ? etiquetaFk(valor) : `#${valor}`;
    default:
      return String(valor);
  }
}

/** Texto plano de un registro para el buscador. */
export function textoBuscable(registro) {
  return Object.values(registro ?? {})
    .map((v) => (v === null || v === undefined ? '' : String(v)))
    .join(' ')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

export function normalizarBusqueda(texto) {
  return String(texto ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}
