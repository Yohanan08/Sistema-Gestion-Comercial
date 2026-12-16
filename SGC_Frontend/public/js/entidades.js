/**
 * Definición de las 25 entidades del SGC (instancias de la clase Entidad).
 *
 * Cada entidad describe:
 *  - endpoint: nombre del controlador en SGC_API (api/{endpoint})
 *  - keys:     llave(s) primaria(s). Dos llaves = ruta compuesta api/x/{a}/{b}
 *  - campos:   campos del formulario (mismos nombres que los modelos C#)
 *  - columnas: columnas que se muestran en la tabla
 *  - permiso:  módulo de la tabla `permisos` que controla el acceso
 *
 * Las reglas (opciones, longitudes, obligatorios) salen del script
 * sgc_completo.sql (CHECK, NOT NULL, VARCHAR(n)).
 */

import { Entidad, capitalizar } from './nucleo/Entidad.js';

export { Entidad, capitalizar };

const OP = (...valores) => valores.map((v) => (typeof v === 'string' ? { value: v, label: capitalizar(v) } : v));


const nombreUsuario = (u) => u.nombre_completo;
const fmtId = (prefijo, id) => `${prefijo}-${String(id).padStart(4, '0')}`;

const DEFINICIONES = {
  /* ───────────── E-01 · SEGURIDAD Y USUARIOS ───────────── */
  usuario: {
    endpoint: 'usuario', nombre: 'Usuarios', singular: 'usuario', icono: 'badge',
    permiso: 'usuarios', descripcion: 'Cuentas de acceso al sistema y su rol asignado.',
    keys: ['id_usuario'],
    etiqueta: nombreUsuario,
    columnas: ['id_usuario', 'nombre_completo', 'correo', 'id_rol', 'estado', 'fecha_creacion'],
    campos: [
      { name: 'nombre_completo', label: 'Nombre completo', required: true, maxLength: 150, icon: 'person' },
      { name: 'correo', label: 'Correo electrónico', type: 'email', required: true, maxLength: 150, icon: 'alternate_email' },
      { name: 'contrasena_hash', label: 'Contraseña', type: 'password', required: true, minLength: 6, maxLength: 255, icon: 'lock', soloFormulario: true, ayuda: 'Al editar, escriba la contraseña actual o una nueva.' },
      { name: 'id_rol', label: 'Rol', type: 'fk', ref: 'rol', required: true },
      { name: 'estado', label: 'Estado', type: 'select', required: true, options: OP('activo', 'bloqueado', 'inactivo'), default: 'activo' },
      { name: 'fecha_creacion', label: 'Fecha de creación', type: 'datetime', readonly: true },
    ],
  },
  rol: {
    endpoint: 'rol', nombre: 'Roles', singular: 'rol', icono: 'admin_panel_settings',
    permiso: 'usuarios', descripcion: 'Perfiles de usuario de la empresa (Gerente, Vendedor, Bodega…).',
    keys: ['id_rol'],
    etiqueta: (r) => r.nombre_rol,
    columnas: ['id_rol', 'nombre_rol', 'descripcion'],
    campos: [
      { name: 'nombre_rol', label: 'Nombre del rol', required: true, maxLength: 50, icon: 'shield' },
      { name: 'descripcion', label: 'Descripción', type: 'textarea', maxLength: 255 },
    ],
  },
  permiso: {
    endpoint: 'permiso', nombre: 'Permisos', singular: 'permiso', icono: 'key',
    permiso: 'usuarios', descripcion: 'Acciones permitidas por módulo (leer, escribir, eliminar).',
    keys: ['id_permiso'],
    etiqueta: (p) => `${capitalizar(p.modulo)} · ${p.accion}`,
    columnas: ['id_permiso', 'modulo', 'accion'],
    campos: [
      { name: 'modulo', label: 'Módulo', type: 'select', required: true, maxLength: 50,
        options: OP('usuarios', 'clientes', 'productos', 'inventario', 'ventas', 'facturacion', 'configuracion'), permitirOtro: true },
      { name: 'accion', label: 'Acción', type: 'select', required: true, options: OP('leer', 'escribir', 'eliminar') },
    ],
  },
  rol_permiso: {
    endpoint: 'rol_permiso', nombre: 'Permisos por rol', singular: 'permiso del rol', icono: 'rule',
    permiso: 'usuarios', descripcion: 'Asignación de permisos a cada rol.',
    keys: ['id_rol', 'id_permiso'],
    sinEdicion: true,
    columnas: ['id_rol', 'id_permiso'],
    campos: [
      { name: 'id_rol', label: 'Rol', type: 'fk', ref: 'rol', required: true },
      { name: 'id_permiso', label: 'Permiso', type: 'fk', ref: 'permiso', required: true },
    ],
  },
  token_recuperacion: {
    endpoint: 'token_recuperacion', nombre: 'Tokens de recuperación', singular: 'token', icono: 'lock_reset',
    permiso: 'usuarios', descripcion: 'Códigos temporales para recuperar contraseñas.',
    keys: ['id_token'],
    columnas: ['id_token', 'id_usuario', 'token', 'fecha_expiracion', 'usado'],
    campos: [
      { name: 'id_usuario', label: 'Usuario', type: 'fk', ref: 'usuario', required: true },
      { name: 'token', label: 'Token', required: true, maxLength: 255, icon: 'vpn_key' },
      { name: 'fecha_expiracion', label: 'Fecha de expiración', type: 'datetime', required: true },
      { name: 'usado', label: 'Token usado', type: 'bool', default: false },
      { name: 'fecha_creacion', label: 'Creado', type: 'datetime', readonly: true },
    ],
  },
  log_auditoria: {
    endpoint: 'log_auditoria', nombre: 'Auditoría', singular: 'registro de auditoría', icono: 'history',
    permiso: 'usuarios', descripcion: 'Bitácora de acciones realizadas en el sistema.',
    keys: ['id_log'],
    columnas: ['id_log', 'fecha', 'id_usuario', 'accion', 'tabla_afectada', 'ip_origen'],
    campos: [
      { name: 'id_usuario', label: 'Usuario', type: 'fk', ref: 'usuario', nullable: true },
      { name: 'accion', label: 'Acción', required: true, maxLength: 100, icon: 'bolt' },
      { name: 'tabla_afectada', label: 'Tabla afectada', maxLength: 100, nullable: true },
      { name: 'id_registro_afectado', label: 'ID del registro afectado', type: 'int', min: 1, nullable: true },
      { name: 'detalle', label: 'Detalle', type: 'textarea', nullable: true },
      { name: 'ip_origen', label: 'IP de origen', maxLength: 45, nullable: true, pattern: /^[0-9a-fA-F:.]+$/, patternMsg: 'Escriba una IP válida (ej. 192.168.1.10).' },
      { name: 'fecha', label: 'Fecha', type: 'datetime', readonly: true },
    ],
  },

  /* ───────────── E-03 · CLIENTES Y CATÁLOGO ───────────── */
  cliente: {
    endpoint: 'cliente', nombre: 'Clientes', singular: 'cliente', icono: 'groups',
    permiso: 'clientes', descripcion: 'Personas naturales y jurídicas, su categoría y cupo de crédito.',
    keys: ['id_cliente'],
    etiqueta: (c) => c.razon_social,
    columnas: ['id_cliente', 'razon_social', 'nit_cc', 'tipo_persona', 'categoria', 'telefono', 'correo', 'cupo_credito', 'saldo_actual'],
    campos: [
      { name: 'tipo_persona', label: 'Tipo de persona', type: 'select', required: true, options: OP('natural', { value: 'juridica', label: 'Jurídica' }) },
      { name: 'razon_social', label: 'Nombre o razón social', required: true, maxLength: 150, icon: 'storefront' },
      { name: 'nit_cc', label: 'NIT / C.C.', required: true, maxLength: 20, icon: 'fingerprint', pattern: /^[0-9-]+$/, patternMsg: 'Solo números y guion (ej. 900123456-1).' },
      { name: 'direccion', label: 'Dirección', maxLength: 200, icon: 'place', soloFormulario: true },
      { name: 'telefono', label: 'Teléfono', type: 'tel', maxLength: 20, icon: 'call' },
      { name: 'correo', label: 'Correo', type: 'email', maxLength: 150, icon: 'mail' },
      { name: 'categoria', label: 'Categoría', type: 'select', required: true, options: OP('minorista', 'mayorista', 'contratista'), default: 'minorista' },
      { name: 'cupo_credito', label: 'Cupo de crédito', type: 'money', min: 0, default: 0 },
      { name: 'saldo_actual', label: 'Saldo actual', type: 'money', readonly: true },
    ],
  },
  producto: {
    endpoint: 'producto', nombre: 'Productos', singular: 'producto', icono: 'format_paint',
    permiso: 'productos', descripcion: 'Catálogo de estucos, pinturas y graniplast con su stock.',
    keys: ['id_producto'],
    etiqueta: (p) => `${p.referencia} · ${p.nombre}`,
    columnas: ['id_producto', 'referencia', 'nombre', 'unidad_medida', 'precio_base', 'stock_actual', 'stock_minimo', 'activo'],
    campos: [
      { name: 'referencia', label: 'Referencia', required: true, maxLength: 30, icon: 'qr_code', mayusculas: true },
      { name: 'nombre', label: 'Nombre', required: true, maxLength: 150, icon: 'inventory_2' },
      { name: 'descripcion', label: 'Descripción', type: 'textarea', nullable: true },
      { name: 'unidad_medida', label: 'Unidad de medida', required: true, maxLength: 20, sugerencias: ['Bulto 25 kg', 'Cuñete 20 kg', 'Cuñete 25 kg', 'Cuñete 5 gal', 'Galón', 'Unidad'] },
      { name: 'precio_base', label: 'Precio base', type: 'money', required: true, min: 1 },
      { name: 'ficha_tecnica_url', label: 'Ficha técnica (ruta o URL)', maxLength: 255, nullable: true, icon: 'description', soloFormulario: true },
      { name: 'stock_minimo', label: 'Stock mínimo', type: 'int', min: 0, default: 0 },
      { name: 'stock_actual', label: 'Stock actual', type: 'int', min: 0, default: 0 },
      { name: 'es_quimico', label: 'Es producto químico', type: 'bool', default: false },
      { name: 'activo', label: 'Producto activo', type: 'bool', default: true },
    ],
  },
  lista_precio: {
    endpoint: 'lista_precio', nombre: 'Listas de precios', singular: 'lista de precios', icono: 'sell',
    permiso: 'productos', descripcion: 'Listas por tipo de cliente (minorista, mayorista, contratista).',
    keys: ['id_lista'],
    etiqueta: (l) => capitalizar(l.nombre),
    columnas: ['id_lista', 'nombre'],
    campos: [{ name: 'nombre', label: 'Nombre de la lista', required: true, maxLength: 50, icon: 'sell' }],
  },
  producto_precio: {
    endpoint: 'producto_precio', nombre: 'Precios por lista', singular: 'precio', icono: 'price_change',
    permiso: 'productos', descripcion: 'Precio de cada producto según la lista de precios.',
    keys: ['id_producto', 'id_lista'],
    columnas: ['id_producto', 'id_lista', 'precio'],
    campos: [
      { name: 'id_producto', label: 'Producto', type: 'fk', ref: 'producto', required: true },
      { name: 'id_lista', label: 'Lista de precios', type: 'fk', ref: 'lista_precio', required: true },
      { name: 'precio', label: 'Precio', type: 'money', required: true, min: 1 },
    ],
  },

  /* ───────────── E-04 · INVENTARIO ───────────── */
  proveedor: {
    endpoint: 'proveedor', nombre: 'Proveedores', singular: 'proveedor', icono: 'local_shipping',
    permiso: 'inventario', descripcion: 'Empresas que abastecen la bodega.',
    keys: ['id_proveedor'],
    etiqueta: (p) => p.nombre,
    columnas: ['id_proveedor', 'nombre', 'nit', 'telefono', 'direccion'],
    campos: [
      { name: 'nombre', label: 'Nombre', required: true, maxLength: 150, icon: 'factory' },
      { name: 'nit', label: 'NIT', required: true, maxLength: 20, icon: 'fingerprint', pattern: /^[0-9-]+$/, patternMsg: 'Solo números y guion.' },
      { name: 'telefono', label: 'Teléfono', type: 'tel', maxLength: 20, nullable: true, icon: 'call' },
      { name: 'direccion', label: 'Dirección', maxLength: 200, nullable: true, icon: 'place' },
    ],
  },
  entrada_inventario: {
    endpoint: 'entrada_inventario', nombre: 'Entradas de inventario', singular: 'entrada', icono: 'move_to_inbox',
    permiso: 'inventario', descripcion: 'Recepción de mercancía con factura del proveedor.',
    keys: ['id_entrada'],
    etiqueta: (e) => `#${e.id_entrada} · Fact. ${e.numero_factura}`,
    columnas: ['id_entrada', 'fecha', 'id_proveedor', 'numero_factura', 'id_usuario', 'documento_url'],
    campos: [
      { name: 'id_proveedor', label: 'Proveedor', type: 'fk', ref: 'proveedor', required: true },
      { name: 'numero_factura', label: 'N.º de factura', required: true, maxLength: 50, icon: 'receipt' },
      { name: 'id_usuario', label: 'Recibido por', type: 'fk', ref: 'usuario', required: true, usuarioActual: true },
      { name: 'documento_url', label: 'Documento soporte (ruta o URL)', maxLength: 255, nullable: true, icon: 'attach_file' },
      { name: 'fecha', label: 'Fecha', type: 'datetime', readonly: true },
    ],
  },
  entrada_detalle: {
    endpoint: 'entrada_detalle', nombre: 'Detalle de entradas', singular: 'detalle de entrada', icono: 'playlist_add',
    permiso: 'inventario', descripcion: 'Productos y cantidades recibidas en cada entrada.',
    keys: ['id_detalle'],
    columnas: ['id_detalle', 'id_entrada', 'id_producto', 'cantidad', 'fecha_vencimiento'],
    campos: [
      { name: 'id_entrada', label: 'Entrada', type: 'fk', ref: 'entrada_inventario', required: true },
      { name: 'id_producto', label: 'Producto', type: 'fk', ref: 'producto', required: true },
      { name: 'cantidad', label: 'Cantidad', type: 'int', required: true, min: 1 },
      { name: 'fecha_vencimiento', label: 'Fecha de vencimiento', type: 'date', nullable: true },
    ],
  },
  movimiento_inventario: {
    endpoint: 'movimiento_inventario', nombre: 'Movimientos', singular: 'movimiento', icono: 'swap_vert',
    permiso: 'inventario', descripcion: 'Kardex de entradas y salidas de cada producto.',
    keys: ['id_movimiento'],
    columnas: ['id_movimiento', 'fecha', 'id_producto', 'tipo', 'cantidad', 'referencia_tipo', 'referencia_id'],
    campos: [
      { name: 'id_producto', label: 'Producto', type: 'fk', ref: 'producto', required: true },
      { name: 'tipo', label: 'Tipo', type: 'select', required: true, options: OP('entrada', 'salida') },
      { name: 'cantidad', label: 'Cantidad', type: 'int', required: true, min: 1 },
      { name: 'referencia_tipo', label: 'Origen', type: 'select', nullable: true, options: [{ value: '', label: 'Sin referencia' }, ...OP({ value: 'entrada_inventario', label: 'Entrada de inventario' }, 'despacho')] },
      { name: 'referencia_id', label: 'ID del origen', type: 'int', min: 1, nullable: true },
      { name: 'fecha', label: 'Fecha', type: 'datetime', readonly: true },
    ],
  },

  /* ───────────── E-05 · VENTAS ───────────── */
  cotizacion: {
    endpoint: 'cotizacion', nombre: 'Cotizaciones', singular: 'cotización', icono: 'request_quote',
    permiso: 'ventas', descripcion: 'Propuestas comerciales enviadas a los clientes.',
    keys: ['id_cotizacion'],
    etiqueta: (c) => `${fmtId('COT', c.id_cotizacion)} · ${c.estado}`,
    columnas: ['id_cotizacion', 'fecha', 'id_cliente', 'id_usuario', 'estado', 'subtotal', 'iva', 'total'],
    campos: [
      { name: 'id_cliente', label: 'Cliente', type: 'fk', ref: 'cliente', required: true },
      { name: 'id_usuario', label: 'Vendedor', type: 'fk', ref: 'usuario', required: true, usuarioActual: true },
      { name: 'estado', label: 'Estado', type: 'select', required: true, options: OP('pendiente', 'aprobada', 'rechazada', 'convertida'), default: 'pendiente' },
      { name: 'subtotal', label: 'Subtotal', type: 'money', min: 0, default: 0, required: true },
      { name: 'iva', label: 'IVA', type: 'money', min: 0, default: 0, required: true, ayuda: 'Use el botón % para calcular el 19 %.', ivaDe: 'subtotal' },
      { name: 'total', label: 'Total', type: 'money', min: 0, default: 0, required: true, calculado: true },
      { name: 'fecha', label: 'Fecha', type: 'datetime', readonly: true },
    ],
  },
  cotizacion_detalle: {
    endpoint: 'cotizacion_detalle', nombre: 'Detalle de cotizaciones', singular: 'ítem de cotización', icono: 'list_alt',
    permiso: 'ventas', descripcion: 'Productos, cantidades y precios de cada cotización.',
    keys: ['id_detalle'],
    columnas: ['id_detalle', 'id_cotizacion', 'id_producto', 'cantidad', 'precio_unitario', 'subtotal'],
    campos: [
      { name: 'id_cotizacion', label: 'Cotización', type: 'fk', ref: 'cotizacion', required: true },
      { name: 'id_producto', label: 'Producto', type: 'fk', ref: 'producto', required: true, copiaPrecio: 'precio_unitario' },
      { name: 'cantidad', label: 'Cantidad', type: 'int', required: true, min: 1 },
      { name: 'precio_unitario', label: 'Precio unitario', type: 'money', required: true, min: 1 },
      { name: 'subtotal', label: 'Subtotal', type: 'money', required: true, min: 0, calculado: true },
    ],
  },
  pedido: {
    endpoint: 'pedido', nombre: 'Pedidos', singular: 'pedido', icono: 'shopping_cart',
    permiso: 'ventas', descripcion: 'Cotizaciones aprobadas convertidas en pedido.',
    keys: ['id_pedido'],
    etiqueta: (p) => `${fmtId('PED', p.id_pedido)} · ${capitalizar(p.estado)}`,
    columnas: ['id_pedido', 'fecha_creacion', 'id_cotizacion', 'id_cliente', 'estado', 'aprobado_por', 'fecha_aprobacion'],
    campos: [
      { name: 'id_cotizacion', label: 'Cotización', type: 'fk', ref: 'cotizacion', required: true },
      { name: 'id_cliente', label: 'Cliente', type: 'fk', ref: 'cliente', required: true },
      { name: 'estado', label: 'Estado', type: 'select', required: true, options: OP('pendiente_despacho', 'despachado', 'entregado', 'cancelado'), default: 'pendiente_despacho' },
      { name: 'aprobado_por', label: 'Aprobado por', type: 'fk', ref: 'usuario', nullable: true },
      { name: 'fecha_aprobacion', label: 'Fecha de aprobación', type: 'datetime', nullable: true },
      { name: 'fecha_creacion', label: 'Creado', type: 'datetime', readonly: true },
    ],
  },
  pedido_detalle: {
    endpoint: 'pedido_detalle', nombre: 'Detalle de pedidos', singular: 'ítem de pedido', icono: 'checklist',
    permiso: 'ventas', descripcion: 'Productos y cantidades de cada pedido.',
    keys: ['id_detalle'],
    columnas: ['id_detalle', 'id_pedido', 'id_producto', 'cantidad'],
    campos: [
      { name: 'id_pedido', label: 'Pedido', type: 'fk', ref: 'pedido', required: true },
      { name: 'id_producto', label: 'Producto', type: 'fk', ref: 'producto', required: true },
      { name: 'cantidad', label: 'Cantidad', type: 'int', required: true, min: 1 },
    ],
  },
  despacho: {
    endpoint: 'despacho', nombre: 'Despachos', singular: 'despacho', icono: 'local_shipping',
    permiso: 'ventas', descripcion: 'Remisiones de salida de mercancía por pedido.',
    keys: ['id_despacho'],
    columnas: ['id_despacho', 'fecha', 'numero_remision', 'id_pedido', 'id_usuario', 'observaciones'],
    campos: [
      { name: 'id_pedido', label: 'Pedido', type: 'fk', ref: 'pedido', required: true },
      { name: 'id_usuario', label: 'Despachado por', type: 'fk', ref: 'usuario', required: true, usuarioActual: true },
      { name: 'numero_remision', label: 'N.º de remisión', required: true, maxLength: 30, icon: 'confirmation_number', mayusculas: true },
      { name: 'observaciones', label: 'Observaciones', type: 'textarea', nullable: true },
      { name: 'fecha', label: 'Fecha', type: 'datetime', readonly: true },
    ],
  },

  /* ───────────── E-02 · DOCUMENTOS Y FACTURACIÓN ───────────── */
  factura_electronica: {
    endpoint: 'factura_electronica', nombre: 'Facturas electrónicas', singular: 'factura', icono: 'receipt_long',
    permiso: 'facturacion', descripcion: 'Facturas emitidas y su estado ante la DIAN.',
    keys: ['id_factura'],
    columnas: ['id_factura', 'fecha_emision', 'id_pedido', 'id_cliente', 'estado_dian', 'subtotal', 'iva', 'total'],
    campos: [
      { name: 'id_pedido', label: 'Pedido', type: 'fk', ref: 'pedido', required: true },
      { name: 'id_cliente', label: 'Cliente', type: 'fk', ref: 'cliente', required: true },
      { name: 'estado_dian', label: 'Estado DIAN', type: 'select', required: true, options: OP('generada', 'validada', 'rechazada'), default: 'generada' },
      { name: 'cufe', label: 'CUFE', maxLength: 255, nullable: true, icon: 'verified', soloFormulario: true },
      { name: 'subtotal', label: 'Subtotal', type: 'money', required: true, min: 0 },
      { name: 'iva', label: 'IVA', type: 'money', required: true, min: 0, ivaDe: 'subtotal' },
      { name: 'retefuente', label: 'ReteFuente', type: 'money', min: 0, default: 0, soloFormulario: true },
      { name: 'reteiva', label: 'ReteIVA', type: 'money', min: 0, default: 0, soloFormulario: true },
      { name: 'total', label: 'Total a pagar', type: 'money', required: true, min: 0, calculado: true },
      { name: 'xml_ubl', label: 'XML UBL 2.1', type: 'textarea', nullable: true, soloFormulario: true },
      { name: 'fecha_emision', label: 'Emitida', type: 'datetime', readonly: true },
    ],
  },
  documento_proveedor: {
    endpoint: 'documento_proveedor', nombre: 'Documentos de proveedor', singular: 'documento', icono: 'folder_open',
    permiso: 'inventario', descripcion: 'Facturas y soportes escaneados de las entradas.',
    keys: ['id_documento'],
    columnas: ['id_documento', 'fecha', 'id_entrada', 'archivo_url', 'tipo_archivo', 'id_usuario'],
    campos: [
      { name: 'id_entrada', label: 'Entrada de inventario', type: 'fk', ref: 'entrada_inventario', required: true },
      { name: 'archivo_url', label: 'Ruta del archivo', required: true, maxLength: 255, icon: 'attach_file' },
      { name: 'tipo_archivo', label: 'Tipo de archivo', type: 'select', required: true, options: [{ value: 'pdf', label: 'PDF' }, { value: 'jpg', label: 'JPG' }] },
      { name: 'id_usuario', label: 'Cargado por', type: 'fk', ref: 'usuario', required: true, usuarioActual: true },
      { name: 'fecha', label: 'Fecha', type: 'datetime', readonly: true },
    ],
  },

  /* ───────────── E-06 · CONFIGURACIÓN ───────────── */
  configuracion_empresa: {
    endpoint: 'configuracion_empresa', nombre: 'Datos de la empresa', singular: 'configuración', icono: 'apartment',
    permiso: 'configuracion', descripcion: 'Información legal y de contacto que aparece en los documentos.',
    keys: ['id_config'],
    columnas: ['id_config', 'nombre', 'nit', 'telefono', 'correo', 'direccion'],
    campos: [
      { name: 'nombre', label: 'Nombre de la empresa', required: true, maxLength: 150, icon: 'apartment' },
      { name: 'nit', label: 'NIT', required: true, maxLength: 20, icon: 'fingerprint', pattern: /^[0-9-]+$/, patternMsg: 'Solo números y guion.' },
      { name: 'direccion', label: 'Dirección', maxLength: 200, icon: 'place' },
      { name: 'telefono', label: 'Teléfono', type: 'tel', maxLength: 20, icon: 'call' },
      { name: 'correo', label: 'Correo', type: 'email', maxLength: 150, icon: 'mail' },
      { name: 'logo_url', label: 'Logo (ruta o URL)', maxLength: 255, icon: 'image', soloFormulario: true },
    ],
  },
  impuesto: {
    endpoint: 'impuesto', nombre: 'Impuestos', singular: 'impuesto', icono: 'percent',
    permiso: 'configuracion', descripcion: 'Tarifas de IVA y retenciones vigentes.',
    keys: ['id_impuesto'],
    columnas: ['id_impuesto', 'nombre', 'porcentaje', 'fecha_vigencia_desde'],
    campos: [
      { name: 'nombre', label: 'Nombre', required: true, maxLength: 50, sugerencias: ['IVA', 'ReteIVA', 'ReteFuente'] },
      { name: 'porcentaje', label: 'Porcentaje (%)', type: 'decimal', required: true, min: 0, max: 100, step: '0.01' },
      { name: 'fecha_vigencia_desde', label: 'Vigente desde', type: 'date', required: true },
    ],
  },
  respaldo: {
    endpoint: 'respaldo', nombre: 'Respaldos', singular: 'respaldo', icono: 'backup',
    permiso: 'configuracion', descripcion: 'Historial de copias de seguridad de la base de datos.',
    keys: ['id_respaldo'],
    columnas: ['id_respaldo', 'fecha', 'tipo', 'estado', 'ruta_archivo'],
    campos: [
      { name: 'tipo', label: 'Tipo', type: 'select', required: true, options: OP({ value: 'automatico', label: 'Automático' }, 'manual') },
      { name: 'estado', label: 'Resultado', type: 'select', required: true, options: OP('exitoso', 'fallido') },
      { name: 'ruta_archivo', label: 'Ruta del archivo .bak', maxLength: 255, nullable: true, icon: 'folder' },
      { name: 'fecha', label: 'Fecha', type: 'datetime', readonly: true },
    ],
  },
  notificacion: {
    endpoint: 'notificacion', nombre: 'Notificaciones', singular: 'notificación', icono: 'notifications',
    permiso: 'configuracion', descripcion: 'Mensajes enviados a clientes y usuarios.',
    keys: ['id_notificacion'],
    columnas: ['id_notificacion', 'fecha', 'tipo', 'id_cliente', 'id_usuario', 'mensaje', 'enviado'],
    campos: [
      { name: 'tipo', label: 'Tipo', required: true, maxLength: 50, sugerencias: ['stock_bajo', 'cotizacion', 'pedido', 'cartera', 'sistema'] },
      { name: 'id_cliente', label: 'Cliente', type: 'fk', ref: 'cliente', nullable: true },
      { name: 'id_usuario', label: 'Usuario', type: 'fk', ref: 'usuario', nullable: true },
      { name: 'mensaje', label: 'Mensaje', type: 'textarea', required: true },
      { name: 'enviado', label: 'Enviada', type: 'bool', default: false },
      { name: 'fecha', label: 'Fecha', type: 'datetime', readonly: true },
    ],
  },
};

/** Agrupación del menú lateral por módulos / épicas del proyecto. */
export const MODULOS = [
  { id: 'seguridad', nombre: 'Seguridad y usuarios', epica: 'E-01', entidades: ['usuario', 'rol', 'permiso', 'rol_permiso', 'token_recuperacion', 'log_auditoria'] },
  { id: 'catalogo', nombre: 'Clientes y catálogo', epica: 'E-03', entidades: ['cliente', 'producto', 'lista_precio', 'producto_precio'] },
  { id: 'inventario', nombre: 'Inventario', epica: 'E-04', entidades: ['proveedor', 'entrada_inventario', 'entrada_detalle', 'movimiento_inventario'] },
  { id: 'ventas', nombre: 'Ventas', epica: 'E-05', entidades: ['cotizacion', 'cotizacion_detalle', 'pedido', 'pedido_detalle', 'despacho'] },
  { id: 'facturacion', nombre: 'Documentos y facturación', epica: 'E-02', entidades: ['factura_electronica', 'documento_proveedor'] },
  { id: 'configuracion', nombre: 'Configuración', epica: 'E-06', entidades: ['configuracion_empresa', 'impuesto', 'respaldo', 'notificacion'] },
];

/** Las 25 entidades como objetos de la clase Entidad. */
export const ENTIDADES = Object.fromEntries(
  Object.entries(DEFINICIONES).map(([id, definicion]) => {
    const entidad = new Entidad(id, definicion);
    entidad.modulo = MODULOS.find((m) => m.entidades.includes(id))?.id;
    return [id, entidad];
  }),
);

export function obtenerEntidad(id) {
  return ENTIDADES[id] || null;
}

/* Funciones de apoyo (delegan en los métodos de la clase Entidad) */
export const campoPorNombre = (entidad, nombre) => entidad.campo(nombre);
export const camposEditables = (entidad) => entidad.camposEditables();
export const llaveDe = (entidad, registro) => entidad.llaveDe(registro);
export const etiquetaDe = (entidad, registro) => entidad.etiquetaDe(registro);
