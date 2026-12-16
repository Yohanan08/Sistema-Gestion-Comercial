/**
 * Datos de prueba para el ciclo CRUD de cada interfaz contra la API real.
 * Orden: primero las tablas que otras referencian (llaves foráneas).
 *
 *  muestra(ctx, u)  -> cuerpo del POST (ctx tiene el primer id existente de cada tabla)
 *  cambio(u)        -> campos que se modifican en el PUT y luego se verifican
 *  preparar / limpiar -> crean y borran un registro auxiliar (llaves compuestas)
 */
export const ORDEN_PRUEBAS = [
  'rol', 'usuario', 'permiso', 'rol_permiso', 'token_recuperacion', 'log_auditoria',
  'cliente', 'lista_precio', 'producto', 'producto_precio',
  'proveedor', 'entrada_inventario', 'entrada_detalle', 'movimiento_inventario',
  'cotizacion', 'cotizacion_detalle', 'pedido', 'pedido_detalle', 'despacho',
  'factura_electronica', 'documento_proveedor',
  'configuracion_empresa', 'impuesto', 'respaldo', 'notificacion',
];

export const CASOS_FUNCIONALES = {
  rol: {
    muestra: (c, u) => ({ nombre_rol: `Rol prueba ${u}`, descripcion: 'Creado por las pruebas funcionales' }),
    cambio: () => ({ descripcion: 'Editado por las pruebas funcionales' }),
  },
  usuario: {
    muestra: (c, u) => ({ nombre_completo: `Usuario Prueba ${u}`, correo: `prueba${u}@sgc-test.com`, contrasena_hash: 'Prueba123*', id_rol: c.rol, estado: 'activo' }),
    cambio: (u) => ({ nombre_completo: `Usuario Editado ${u}` }),
  },
  permiso: {
    muestra: (c, u) => ({ modulo: `prueba${u}`, accion: 'leer' }),
    cambio: () => ({ accion: 'escribir' }),
  },
  rol_permiso: {
    preparar: async (api, ent, u) => {
      await api.registrar(ent.permiso, { modulo: `aux${u}`, accion: 'leer' });
      const p = (await api.listar(ent.permiso)).find((x) => x.modulo === `aux${u}`);
      return { auxPermiso: p.id_permiso };
    },
    limpiar: (api, ent, aux) => api.eliminar(ent.permiso, [aux.auxPermiso]),
    muestra: (c) => ({ id_rol: c.rol, id_permiso: c.auxPermiso }),
    cambio: null, // la tabla solo tiene las dos llaves
  },
  token_recuperacion: {
    muestra: (c, u) => ({ id_usuario: c.usuario, token: `tok_prueba_${u}`, fecha_expiracion: '2027-01-01T12:00:00', usado: false }),
    cambio: () => ({ usado: true }),
  },
  log_auditoria: {
    muestra: (c) => ({ id_usuario: c.usuario, accion: 'PRUEBA_FUNCIONAL', tabla_afectada: 'clientes', id_registro_afectado: 1, detalle: 'Registro creado por las pruebas funcionales', ip_origen: '127.0.0.1' }),
    cambio: () => ({ accion: 'PRUEBA_EDITADA' }),
  },
  cliente: {
    muestra: (c, u) => ({ tipo_persona: 'juridica', razon_social: `Cliente Prueba ${u}`, nit_cc: `900${u}-1`, direccion: 'Calle 1 # 2-3', telefono: '3001234567', correo: `cliente${u}@test.com`, categoria: 'minorista', cupo_credito: 1000000 }),
    cambio: () => ({ categoria: 'mayorista' }),
  },
  lista_precio: {
    muestra: (c, u) => ({ nombre: `lista_${u}` }),
    cambio: (u) => ({ nombre: `lista_editada_${u}` }),
  },
  producto: {
    muestra: (c, u) => ({ referencia: `PRB-${u}`, nombre: 'Producto de prueba', descripcion: 'Creado por las pruebas', unidad_medida: 'Galón', precio_base: 50000, ficha_tecnica_url: null, es_quimico: false, stock_minimo: 5, stock_actual: 10, activo: true }),
    cambio: () => ({ precio_base: 55000 }),
  },
  producto_precio: {
    preparar: async (api, ent, u) => {
      await api.registrar(ent.lista_precio, { nombre: `aux_${u}` });
      const l = (await api.listar(ent.lista_precio)).find((x) => x.nombre === `aux_${u}`);
      return { auxLista: l.id_lista };
    },
    limpiar: (api, ent, aux) => api.eliminar(ent.lista_precio, [aux.auxLista]),
    muestra: (c) => ({ id_producto: c.producto, id_lista: c.auxLista, precio: 40000 }),
    cambio: () => ({ precio: 41000 }),
  },
  proveedor: {
    muestra: (c, u) => ({ nombre: `Proveedor Prueba ${u}`, nit: `800${u}-2`, telefono: '3009876543', direccion: 'Zona industrial' }),
    cambio: () => ({ telefono: '3000000000' }),
  },
  entrada_inventario: {
    muestra: (c, u) => ({ id_proveedor: c.proveedor, numero_factura: `FP-${u}`, id_usuario: c.usuario, documento_url: null }),
    cambio: (u) => ({ numero_factura: `FP-${u}-E` }),
  },
  entrada_detalle: {
    muestra: (c) => ({ id_entrada: c.entrada_inventario, id_producto: c.producto, cantidad: 5, fecha_vencimiento: '2028-01-01' }),
    cambio: () => ({ cantidad: 7 }),
  },
  movimiento_inventario: {
    muestra: (c) => ({ id_producto: c.producto, tipo: 'entrada', cantidad: 1, referencia_tipo: null, referencia_id: null }),
    cambio: () => ({ cantidad: 2 }),
  },
  cotizacion: {
    muestra: (c) => ({ id_cliente: c.cliente, id_usuario: c.usuario, estado: 'pendiente', subtotal: 100000, iva: 19000, total: 119000 }),
    cambio: () => ({ estado: 'rechazada' }),
  },
  cotizacion_detalle: {
    muestra: (c) => ({ id_cotizacion: c.cotizacion, id_producto: c.producto, cantidad: 2, precio_unitario: 50000, subtotal: 100000 }),
    cambio: () => ({ cantidad: 3, subtotal: 150000 }),
  },
  pedido: {
    muestra: (c) => ({ id_cotizacion: c.cotizacion, id_cliente: c.cliente, estado: 'pendiente_despacho', aprobado_por: c.usuario, fecha_aprobacion: null }),
    cambio: () => ({ estado: 'cancelado' }),
  },
  pedido_detalle: {
    muestra: (c) => ({ id_pedido: c.pedido, id_producto: c.producto, cantidad: 1 }),
    cambio: () => ({ cantidad: 2 }),
  },
  despacho: {
    muestra: (c, u) => ({ id_pedido: c.pedido, id_usuario: c.usuario, numero_remision: `REM-P${u}`, observaciones: 'Despacho de prueba' }),
    cambio: () => ({ observaciones: 'Despacho editado' }),
  },
  factura_electronica: {
    muestra: (c) => ({ id_pedido: c.pedido, id_cliente: c.cliente, cufe: null, xml_ubl: null, estado_dian: 'generada', subtotal: 100000, iva: 19000, retefuente: 0, reteiva: 0, total: 119000 }),
    cambio: () => ({ estado_dian: 'validada' }),
  },
  documento_proveedor: {
    muestra: (c, u) => ({ id_entrada: c.entrada_inventario, archivo_url: `/docs/prueba_${u}.pdf`, tipo_archivo: 'pdf', id_usuario: c.usuario }),
    cambio: () => ({ tipo_archivo: 'jpg' }),
  },
  configuracion_empresa: {
    muestra: (c, u) => ({ nombre: `Empresa Prueba ${u}`, nit: '900000000-0', direccion: 'Calle 10 # 20-30', telefono: '6020000000', correo: 'empresa@test.com', logo_url: '/img/logo.png' }),
    cambio: () => ({ telefono: '6021111111' }),
  },
  impuesto: {
    muestra: (c, u) => ({ nombre: `IMP_${u}`, porcentaje: 5, fecha_vigencia_desde: '2026-01-01' }),
    cambio: () => ({ porcentaje: 8 }),
  },
  respaldo: {
    muestra: (c, u) => ({ tipo: 'manual', estado: 'exitoso', ruta_archivo: `D:\\respaldos\\prueba_${u}.bak` }),
    cambio: () => ({ estado: 'fallido' }),
  },
  notificacion: {
    muestra: (c) => ({ id_cliente: c.cliente, id_usuario: null, tipo: 'sistema', mensaje: 'Notificación de prueba', enviado: false }),
    cambio: () => ({ enviado: true }),
  },
};

/** Compara el valor guardado con el esperado (números, booleanos, fechas y texto). */
export function valoresIguales(guardado, esperado) {
  if (typeof esperado === 'number') return Number(guardado) === esperado;
  if (typeof esperado === 'boolean') return guardado === esperado || String(guardado).toLowerCase() === String(esperado);
  if (esperado === null) return guardado === null || guardado === '' || guardado === undefined;
  return String(guardado ?? '').trim().toLowerCase() === String(esperado).trim().toLowerCase();
}
