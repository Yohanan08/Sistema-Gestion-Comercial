/**
 * API simulada (solo para demostración y pruebas sin Visual Studio).
 * Reproduce el contrato de SGC_API: listas en GET, true/false en POST/PUT/DELETE.
 * Los datos viven en memoria y se reinician al detener el servidor.
 * Se activa con:  npm run demo   y la URL de API  http://localhost:3000/demo-api
 */
import { Router } from 'express';
import { ENTIDADES } from '../public/js/entidades.js';
import { datosIniciales } from './datos-iniciales.js';

const ahora = () => new Date().toISOString().slice(0, 19);

// Campos que la base de datos llena por defecto (DEFAULT SYSDATETIME(), etc.)
const POR_DEFECTO = {
  usuario: () => ({ fecha_creacion: ahora(), intentos_fallidos: 0 }),
  cliente: () => ({ fecha_registro: ahora(), saldo_actual: 0 }),
  token_recuperacion: () => ({ fecha_creacion: ahora() }),
  log_auditoria: () => ({ fecha: ahora() }),
  entrada_inventario: () => ({ fecha: ahora() }),
  movimiento_inventario: () => ({ fecha: ahora() }),
  cotizacion: () => ({ fecha: ahora() }),
  pedido: () => ({ fecha_creacion: ahora() }),
  despacho: () => ({ fecha: ahora() }),
  factura_electronica: () => ({ fecha_emision: ahora() }),
  documento_proveedor: () => ({ fecha: ahora() }),
  respaldo: () => ({ fecha: ahora() }),
  notificacion: () => ({ fecha: ahora() }),
};

// Columnas UNIQUE del script SQL
const UNICOS = {
  usuario: ['correo'], rol: ['nombre_rol'], cliente: ['nit_cc'], producto: ['referencia'], proveedor: ['nit'],
  lista_precio: ['nombre'], despacho: ['numero_remision'], token_recuperacion: ['token'],
};

export function crearApiSimulada() {
  const tablas = structuredClone(datosIniciales);
  const router = Router();

  const entidadDe = (nombre) => Object.values(ENTIDADES).find((e) => e.endpoint === String(nombre).toLowerCase());
  const coincide = (ent, reg, llaves) => ent.keys.every((k, i) => String(reg[k]) === String(llaves[i]));
  const sinContrasena = (ent, r) => (ent.id === 'usuario' ? { ...r, contrasena_hash: undefined } : r);

  router.use((req, res, next) => {
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Access-Control-Allow-Headers', '*');
    res.set('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    return next();
  });

  router.param('entidad', (req, res, next, nombre) => {
    req.ent = entidadDe(nombre);
    if (!req.ent) return res.status(404).json({ Message: `No se encontró ningún controlador '${nombre}'.` });
    req.tabla = tablas[req.ent.id] ||= [];
    return next();
  });

  router.get('/:entidad', (req, res) => res.json(req.tabla.map((r) => sinContrasena(req.ent, r))));

  const obtener = (req, res) => {
    const llaves = [req.params.a, req.params.b].filter((v) => v !== undefined);
    res.json(req.tabla.filter((r) => coincide(req.ent, r, llaves)).map((r) => sinContrasena(req.ent, r)));
  };
  router.get('/:entidad/:a', obtener);
  router.get('/:entidad/:a/:b', obtener);

  router.post('/:entidad', (req, res) => {
    const { ent, tabla } = req;
    const nuevo = { ...POR_DEFECTO[ent.id]?.(), ...req.body };
    for (const u of UNICOS[ent.id] || []) {
      if (tabla.some((r) => String(r[u]).toLowerCase() === String(nuevo[u]).toLowerCase())) return res.json(false);
    }
    if (ent.keys.length === 1) {
      const k = ent.keys[0];
      nuevo[k] = tabla.reduce((m, r) => Math.max(m, Number(r[k]) || 0), 0) + 1;
    } else if (tabla.some((r) => coincide(ent, r, ent.keys.map((k) => nuevo[k])))) {
      return res.json(false); // llave compuesta duplicada
    }
    tabla.push(nuevo);
    return res.json(true);
  });

  router.put('/:entidad/:a?', (req, res) => {
    const { ent, tabla } = req;
    const i = tabla.findIndex((r) => coincide(ent, r, ent.keys.map((k) => req.body[k])));
    if (i < 0) return res.json(false);
    for (const u of UNICOS[ent.id] || []) {
      if (tabla.some((r, j) => j !== i && String(r[u]).toLowerCase() === String(req.body[u]).toLowerCase())) return res.json(false);
    }
    tabla[i] = { ...tabla[i], ...req.body };
    return res.json(true);
  });

  const eliminar = (req, res) => {
    const llaves = [req.params.a, req.params.b].filter((v) => v !== undefined);
    const i = req.tabla.findIndex((r) => coincide(req.ent, r, llaves));
    if (i < 0) return res.json(false);
    req.tabla.splice(i, 1);
    return res.json(true);
  };
  router.delete('/:entidad/:a', eliminar);
  router.delete('/:entidad/:a/:b', eliminar);

  return router;
}
