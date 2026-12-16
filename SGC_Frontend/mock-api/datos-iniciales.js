/**
 * Datos de prueba de la API simulada.
 * Son los mismos del script sgc_completo.sql (sección 2. DATOS DE PRUEBA).
 */
const filas = (columnas, valores, idCol) =>
  valores.map((v, i) => Object.fromEntries([...(idCol ? [[idCol, i + 1]] : []), ...columnas.map((c, j) => [c, v[j]])]));

const roles = filas(['nombre_rol', 'descripcion'], [
  ['Gerente', 'Administra la empresa y aprueba pedidos'],
  ['Vendedor', 'Gestiona clientes y cotizaciones'],
  ['Maestro de obra', 'Consulta productos y rendimientos'],
  ['Auxiliar de bodega', 'Controla inventario y despachos'],
  ['Contador', 'Facturación y cartera'],
  ['Aplicador', 'Consulta fichas técnicas de productos'],
  ['Equipo TI', 'Administra el sistema y los usuarios'],
], 'id_rol');

const HASH = '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy';
const usuarios = filas(['nombre_completo', 'correo', 'contrasena_hash', 'id_rol', 'estado', 'intentos_fallidos', 'bloqueado_hasta', 'fecha_creacion', 'ultimo_acceso'], [
  ['Ricardo Alberto Salazar', 'gerente@sgc-estucos.com', HASH, 1, 'activo', 0, null, '2026-08-01T08:00:00', '2026-09-29T07:45:00'],
  ['Diana Carolina Muñoz', 'vendedor@sgc-estucos.com', HASH, 2, 'activo', 0, null, '2026-08-01T08:05:00', '2026-09-29T08:10:00'],
  ['Jorge Iván Valencia', 'maestro@sgc-estucos.com', HASH, 3, 'inactivo', 0, null, '2026-08-01T08:10:00', '2026-09-10T16:00:00'],
  ['Sandra Milena Torres', 'bodega@sgc-estucos.com', HASH, 4, 'activo', 0, null, '2026-08-01T08:15:00', '2026-09-29T07:30:00'],
  ['Héctor Fabio Giraldo', 'contador@sgc-estucos.com', HASH, 5, 'activo', 0, null, '2026-08-01T08:20:00', '2026-09-28T17:20:00'],
  ['Wilson Andrés Cifuentes', 'aplicador@sgc-estucos.com', HASH, 6, 'bloqueado', 5, '2026-09-29T20:30:00', '2026-08-01T08:25:00', '2026-09-27T09:00:00'],
  ['Laura Sofía Peña', 'ti@sgc-estucos.com', HASH, 7, 'activo', 0, null, '2026-08-01T08:30:00', '2026-09-29T08:00:00'],
], 'id_usuario');

const MODULOS = ['usuarios', 'clientes', 'productos', 'inventario', 'ventas', 'facturacion', 'configuracion'];
const ACCIONES = ['leer', 'escribir', 'eliminar'];
const permisos = MODULOS.flatMap((modulo) => ACCIONES.map((accion) => ({ modulo, accion })))
  .map((p, i) => ({ id_permiso: i + 1, ...p }));
const idPermiso = (m, a) => permisos.find((p) => p.modulo === m && p.accion === a).id_permiso;

const asignaciones = [
  [2, 'clientes', 'leer'], [2, 'clientes', 'escribir'], [2, 'productos', 'leer'], [2, 'ventas', 'leer'], [2, 'ventas', 'escribir'],
  [3, 'productos', 'leer'],
  [4, 'productos', 'leer'], [4, 'productos', 'escribir'], [4, 'inventario', 'leer'], [4, 'inventario', 'escribir'],
  [5, 'clientes', 'leer'], [5, 'ventas', 'leer'], [5, 'facturacion', 'leer'], [5, 'facturacion', 'escribir'],
  [6, 'productos', 'leer'],
  [7, 'usuarios', 'leer'], [7, 'usuarios', 'escribir'], [7, 'usuarios', 'eliminar'], [7, 'configuracion', 'leer'], [7, 'configuracion', 'escribir'],
];
const rol_permiso = [
  ...permisos.map((p) => ({ id_rol: 1, id_permiso: p.id_permiso })),
  ...asignaciones.map(([id_rol, m, a]) => ({ id_rol, id_permiso: idPermiso(m, a) })),
];

const clientes = filas(['tipo_persona', 'razon_social', 'nit_cc', 'direccion', 'telefono', 'correo', 'categoria', 'cupo_credito', 'saldo_actual', 'fecha_registro'], [
  ['juridica', 'Constructora Andina S.A.S.', '900123456-1', 'Carrera 100 # 14-25, Cali', '3105551001', 'compras@constructoraandina.com', 'contratista', 20000000, 2888414.75, '2026-08-05T10:00:00'],
  ['juridica', 'Ferretería El Constructor Ltda.', '800234567-2', 'Calle 30 # 8-12, Palmira', '3115551002', 'pedidos@elconstructor.com', 'mayorista', 10000000, 2656080, '2026-08-06T11:00:00'],
  ['natural', 'Carlos Andrés Mejía Ruiz', '1112345678', 'Barrio Centro, Candelaria', '3125551003', 'carlos.mejia@correo.com', 'minorista', 0, 0, '2026-08-10T15:30:00'],
  ['natural', 'María Fernanda Ortiz Cano', '31456789', 'Carrera 5 # 22-10, Pradera', '3135551004', 'mafe.ortiz@correo.com', 'minorista', 0, 0, '2026-08-12T09:45:00'],
  ['juridica', 'Acabados y Remodelaciones J&M S.A.S.', '901345678-5', 'Avenida 6N # 25-40, Cali', '3145551005', 'gerencia@acabadosjm.com', 'contratista', 15000000, 0, '2026-08-15T14:00:00'],
  ['natural', 'Luis Eduardo Barona', '16789012', 'Calle 12 # 3-45, Florida', '3155551006', 'luis.barona@correo.com', 'contratista', 3000000, 0, '2026-08-18T16:20:00'],
], 'id_cliente');

const listas = filas(['nombre'], [['minorista'], ['mayorista'], ['contratista']], 'id_lista');

const productos = filas(['referencia', 'nombre', 'descripcion', 'unidad_medida', 'precio_base', 'ficha_tecnica_url', 'es_quimico', 'stock_minimo', 'stock_actual', 'activo'], [
  ['EST-PLA-25', 'Estuco plástico interior', 'Estuco listo para uso en muros y techos interiores', 'Bulto 25 kg', 42000, '/fichas/est-pla-25.pdf', true, 40, 150, true],
  ['EST-ACR-20', 'Estuco acrílico exterior', 'Estuco acrílico resistente a la intemperie', 'Cuñete 20 kg', 68000, '/fichas/est-acr-20.pdf', true, 20, 100, true],
  ['PIN-V1-GAL', 'Pintura vinilo tipo 1 blanco', 'Pintura lavable de alta cubrición para interiores', 'Galón', 52000, '/fichas/pin-v1-gal.pdf', true, 30, 120, true],
  ['PIN-V1-CUN', 'Pintura vinilo tipo 1 blanco', 'Presentación cuñete de 5 galones', 'Cuñete 5 gal', 235000, '/fichas/pin-v1-cun.pdf', true, 45, 40, true],
  ['GRA-FAC-25', 'Graniplast para fachada', 'Revestimiento texturizado para fachadas', 'Cuñete 25 kg', 89000, '/fichas/gra-fac-25.pdf', true, 15, 50, true],
  ['SEL-ACR-GAL', 'Sellador acrílico', 'Sellador base agua para preparar superficies', 'Galón', 46000, '/fichas/sel-acr-gal.pdf', true, 20, 60, true],
  ['MAS-PLA-5', 'Masilla plástica', 'Masilla para resanes y nivelación de muros', 'Bolsa 5 kg', 28000, '/fichas/mas-pla-5.pdf', true, 25, 100, true],
  ['ROD-9P', 'Rodillo de 9 pulgadas', 'Rodillo de felpa media para pintura', 'Unidad', 14000, null, false, 10, 50, true],
], 'id_producto');

const factor = { minorista: 1, mayorista: 0.9, contratista: 0.85 };
const producto_precio = productos.flatMap((p) => listas.map((l) => ({
  id_producto: p.id_producto, id_lista: l.id_lista, precio: Math.round(p.precio_base * factor[l.nombre] * 100) / 100,
})));

const proveedores = filas(['nombre', 'nit', 'telefono', 'direccion'], [
  ['Pinturas y Estucos del Valle S.A.S.', '900456789-3', '3155551234', 'Zona Industrial Acopi, Yumbo'],
  ['Graniplast de Colombia Ltda.', '800567890-4', '6015550199', 'Autopista Sur Km 3, Bogotá'],
  ['Ferretería y Herramientas de Occidente S.A.S.', '901678901-6', '3175557788', 'Carrera 8 # 12-30, Cali'],
], 'id_proveedor');

const entradas = filas(['id_proveedor', 'numero_factura', 'id_usuario', 'fecha', 'documento_url'], [
  [1, 'FV-10245', 4, '2026-08-20T10:00:00', '/docs/proveedores/FV-10245.pdf'],
  [2, 'GP-5589', 4, '2026-08-25T14:30:00', '/docs/proveedores/GP-5589.pdf'],
  [3, 'FH-3321', 4, '2026-08-28T09:15:00', '/docs/proveedores/FH-3321.jpg'],
], 'id_entrada');

const entradaDetalle = filas(['id_entrada', 'id_producto', 'cantidad', 'fecha_vencimiento'], [
  [1, 1, 200, '2027-09-30T00:00:00'], [1, 2, 100, '2027-09-30T00:00:00'], [1, 3, 150, '2028-03-31T00:00:00'], [1, 4, 40, '2028-03-31T00:00:00'],
  [2, 5, 60, '2027-12-31T00:00:00'], [2, 6, 80, '2027-12-31T00:00:00'], [2, 7, 100, '2027-06-30T00:00:00'], [3, 8, 50, null],
], 'id_detalle');

const cotizaciones = filas(['id_cliente', 'id_usuario', 'fecha', 'estado', 'subtotal', 'iva', 'total'], [
  [1, 2, '2026-09-01T09:30:00', 'convertida', 2541500, 482885, 3024385],
  [2, 2, '2026-09-03T11:00:00', 'convertida', 2232000, 424080, 2656080],
  [3, 2, '2026-09-10T15:20:00', 'convertida', 132000, 25080, 157080],
  [5, 2, '2026-09-22T10:10:00', 'pendiente', 1394000, 264860, 1658860],
  [4, 2, '2026-09-15T16:45:00', 'rechazada', 235000, 44650, 279650],
], 'id_cotizacion');

const cotDetalle = filas(['id_cotizacion', 'id_producto', 'cantidad', 'precio_unitario', 'subtotal'], [
  [1, 1, 50, 35700, 1785000], [1, 5, 10, 75650, 756500], [2, 3, 30, 46800, 1404000], [2, 6, 20, 41400, 828000],
  [3, 3, 2, 52000, 104000], [3, 8, 2, 14000, 28000], [4, 2, 20, 57800, 1156000], [4, 7, 10, 23800, 238000], [5, 4, 1, 235000, 235000],
], 'id_detalle');

const pedidos = filas(['id_cotizacion', 'id_cliente', 'estado', 'aprobado_por', 'fecha_creacion', 'fecha_aprobacion'], [
  [1, 1, 'entregado', 1, '2026-09-02T08:00:00', '2026-09-02T08:15:00'],
  [2, 2, 'despachado', 1, '2026-09-04T09:00:00', '2026-09-04T09:20:00'],
  [3, 3, 'pendiente_despacho', 1, '2026-09-11T10:00:00', '2026-09-11T10:10:00'],
], 'id_pedido');

const pedidoDetalle = pedidos.flatMap((p) => cotDetalle.filter((d) => d.id_cotizacion === p.id_cotizacion)
  .map((d) => ({ id_pedido: p.id_pedido, id_producto: d.id_producto, cantidad: d.cantidad })))
  .map((d, i) => ({ id_detalle: i + 1, ...d }));

const despachos = filas(['id_pedido', 'id_usuario', 'numero_remision', 'fecha', 'observaciones'], [
  [1, 4, 'REM-0001', '2026-09-03T14:00:00', 'Entrega en obra, recibido por el maestro de obra del cliente'],
  [2, 4, 'REM-0002', '2026-09-05T10:30:00', 'Entrega en el almacén del cliente'],
], 'id_despacho');

const movimientos = [
  ...entradaDetalle.map((d) => ({ id_producto: d.id_producto, tipo: 'entrada', cantidad: d.cantidad, fecha: entradas[d.id_entrada - 1].fecha, referencia_tipo: 'entrada_inventario', referencia_id: d.id_entrada })),
  ...despachos.flatMap((ds) => pedidoDetalle.filter((pd) => pd.id_pedido === ds.id_pedido)
    .map((pd) => ({ id_producto: pd.id_producto, tipo: 'salida', cantidad: pd.cantidad, fecha: ds.fecha, referencia_tipo: 'despacho', referencia_id: ds.id_despacho }))),
].map((m, i) => ({ id_movimiento: i + 1, ...m }));

// stock_actual = entradas - salidas (igual que el UPDATE del script)
for (const p of productos) {
  p.stock_actual = movimientos.filter((m) => m.id_producto === p.id_producto)
    .reduce((s, m) => s + (m.tipo === 'entrada' ? m.cantidad : -m.cantidad), 0);
}

export const datosIniciales = {
  rol: roles,
  usuario: usuarios,
  permiso: permisos,
  rol_permiso,
  token_recuperacion: filas(['id_usuario', 'token', 'fecha_expiracion', 'usado', 'fecha_creacion'], [
    [2, 'tok_7f3a9c1e5b2d4a68b0c9e1f2a3b4c5d6', '2026-09-29T21:00:00', false, '2026-09-29T20:00:00'],
    [5, 'tok_1a2b3c4d5e6f708192a3b4c5d6e7f809', '2026-09-25T10:30:00', true, '2026-09-25T09:30:00'],
  ], 'id_token'),
  log_auditoria: filas(['id_usuario', 'accion', 'tabla_afectada', 'id_registro_afectado', 'detalle', 'ip_origen', 'fecha'], [
    [2, 'CREAR_COTIZACION', 'cotizaciones', 1, 'Cotización creada para Constructora Andina S.A.S.', '192.168.1.15', '2026-09-01T09:30:00'],
    [1, 'APROBAR_PEDIDO', 'pedidos', 1, 'Pedido aprobado por el gerente', '192.168.1.10', '2026-09-02T08:15:00'],
    [4, 'CREAR_DESPACHO', 'despachos', 1, 'Despacho REM-0001 registrado', '192.168.1.20', '2026-09-03T14:00:00'],
    [5, 'GENERAR_FACTURA', 'facturas_electronicas', 1, 'Factura electrónica generada y validada ante la DIAN', '192.168.1.25', '2026-09-03T16:00:00'],
    [null, 'INTENTO_LOGIN_FALLIDO', 'usuarios', 6, 'Cinco intentos fallidos consecutivos, cuenta bloqueada', '190.85.10.22', '2026-09-29T20:15:00'],
  ], 'id_log'),
  cliente: clientes,
  lista_precio: listas,
  producto: productos,
  producto_precio,
  proveedor: proveedores,
  entrada_inventario: entradas,
  entrada_detalle: entradaDetalle,
  movimiento_inventario: movimientos,
  cotizacion: cotizaciones,
  cotizacion_detalle: cotDetalle,
  pedido: pedidos,
  pedido_detalle: pedidoDetalle,
  despacho: despachos,
  factura_electronica: filas(['id_pedido', 'id_cliente', 'cufe', 'xml_ubl', 'estado_dian', 'subtotal', 'iva', 'retefuente', 'reteiva', 'total', 'fecha_emision'], [
    [1, 1, '6f1c0b6e2f4d8a9b7c5e3a1d9f8e7c6b5a4d3c2b1a0f9e8d7c6b5a4f3e2d1c0b9a8f7e6d5c4b3a2f1e0d9c8b7a6', '<?xml version="1.0" encoding="UTF-8"?><Invoice><ID>FE-0001</ID></Invoice>', 'validada', 2541500, 482885, 63537.5, 72432.75, 2888414.75, '2026-09-03T16:00:00'],
    [2, 2, null, null, 'generada', 2232000, 424080, 0, 0, 2656080, '2026-09-05T12:00:00'],
  ], 'id_factura'),
  documento_proveedor: filas(['id_entrada', 'archivo_url', 'tipo_archivo', 'id_usuario', 'fecha'], [
    [1, '/docs/proveedores/FV-10245.pdf', 'pdf', 4, '2026-08-20T10:05:00'],
    [2, '/docs/proveedores/GP-5589.pdf', 'pdf', 4, '2026-08-25T14:35:00'],
    [3, '/docs/proveedores/FH-3321.jpg', 'jpg', 4, '2026-08-28T09:20:00'],
  ], 'id_documento'),
  configuracion_empresa: filas(['nombre', 'nit', 'direccion', 'telefono', 'correo', 'logo_url'], [
    ['Distribuidora de Estucos y Pinturas S.A.S.', '900555123-7', 'Calle 15 # 30-20, Cali, Valle del Cauca', '6025550123', 'info@sgc-estucos.com', '/img/logo.png'],
  ], 'id_config'),
  impuesto: filas(['nombre', 'porcentaje', 'fecha_vigencia_desde'], [
    ['IVA', 19, '2017-01-01T00:00:00'], ['ReteIVA', 15, '2017-01-01T00:00:00'], ['ReteFuente', 2.5, '2017-01-01T00:00:00'],
  ], 'id_impuesto'),
  respaldo: filas(['fecha', 'tipo', 'estado', 'ruta_archivo'], [
    ['2026-09-27T23:00:00', 'automatico', 'exitoso', 'D:\\respaldos\\sgc_2026-09-27.bak'],
    ['2026-09-28T23:00:00', 'automatico', 'fallido', null],
    ['2026-09-29T07:00:00', 'manual', 'exitoso', 'D:\\respaldos\\sgc_2026-09-29_manual.bak'],
  ], 'id_respaldo'),
  notificacion: filas(['id_cliente', 'id_usuario', 'tipo', 'mensaje', 'fecha', 'enviado'], [
    [1, null, 'pedido_despachado', 'Su pedido #1 fue despachado con la remisión REM-0001.', '2026-09-03T14:05:00', true],
    [2, null, 'factura_generada', 'Se generó la factura del pedido #2.', '2026-09-05T12:05:00', true],
    [null, 4, 'stock_bajo', 'El producto PIN-V1-CUN está por debajo del stock mínimo.', '2026-09-29T08:00:00', false],
    [null, 1, 'cotizacion_pendiente', 'La cotización #4 está pendiente de aprobación.', '2026-09-22T10:15:00', false],
  ], 'id_notificacion'),
};
