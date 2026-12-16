CREATE DATABASE sgc_estucos_pintura;
go
USE sgc_estucos_pintura;
go

-- =====================================================
-- SGC Estucos y Pintura - Script para SQL Server (T-SQL)
-- Migrado desde MySQL
-- =====================================================
USE sgc_estucos_pintura;
GO

-- =====================================================
-- MÓDULO 1: SEGURIDAD Y USUARIOS (E-01)
-- =====================================================

CREATE TABLE roles (
  id_rol INT IDENTITY(1,1) PRIMARY KEY,
  nombre_rol VARCHAR(50) NOT NULL UNIQUE,
  descripcion VARCHAR(255) NULL
);
GO

CREATE TABLE usuarios (
  id_usuario INT IDENTITY(1,1) PRIMARY KEY,
  nombre_completo VARCHAR(150) NOT NULL,
  correo VARCHAR(150) NOT NULL UNIQUE,
  contrasena_hash VARCHAR(255) NOT NULL,
  id_rol INT NOT NULL,
  estado VARCHAR(20) NOT NULL DEFAULT 'activo',
  intentos_fallidos INT NOT NULL DEFAULT 0,
  bloqueado_hasta DATETIME2 NULL,
  fecha_creacion DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  ultimo_acceso DATETIME2 NULL,
  CONSTRAINT ck_usuarios_estado CHECK (estado IN ('activo','bloqueado','inactivo')),
  CONSTRAINT fk_usuarios_roles FOREIGN KEY (id_rol) REFERENCES roles(id_rol)
);
GO

CREATE TABLE permisos (
  id_permiso INT IDENTITY(1,1) PRIMARY KEY,
  modulo VARCHAR(50) NOT NULL,
  accion VARCHAR(20) NOT NULL,
  CONSTRAINT ck_permisos_accion CHECK (accion IN ('leer','escribir','eliminar')),
  CONSTRAINT uq_modulo_accion UNIQUE (modulo, accion)
);
GO

CREATE TABLE rol_permisos (
  id_rol INT NOT NULL,
  id_permiso INT NOT NULL,
  activo BIT NOT NULL DEFAULT 1,
  PRIMARY KEY (id_rol, id_permiso),
  CONSTRAINT fk_rolperm_roles FOREIGN KEY (id_rol) REFERENCES roles(id_rol) ON DELETE CASCADE,
  CONSTRAINT fk_rolperm_permisos FOREIGN KEY (id_permiso) REFERENCES permisos(id_permiso) ON DELETE CASCADE
);
GO

CREATE TABLE tokens_recuperacion (
  id_token INT IDENTITY(1,1) PRIMARY KEY,
  id_usuario INT NOT NULL,
  token VARCHAR(255) NOT NULL UNIQUE,
  fecha_expiracion DATETIME2 NOT NULL,
  usado BIT NOT NULL DEFAULT 0,
  fecha_creacion DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  CONSTRAINT fk_tokens_usuarios FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
);
GO

CREATE TABLE log_auditoria (
  id_log INT IDENTITY(1,1) PRIMARY KEY,
  id_usuario INT NULL,
  accion VARCHAR(100) NOT NULL,
  tabla_afectada VARCHAR(100) NULL,
  id_registro_afectado INT NULL,
  detalle NVARCHAR(MAX) NULL,
  ip_origen VARCHAR(45) NULL,
  fecha DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  CONSTRAINT fk_log_usuarios FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
);
GO

-- =====================================================
-- MÓDULO 2: CLIENTES Y CATÁLOGO (E-03)
-- =====================================================

CREATE TABLE clientes (
  id_cliente INT IDENTITY(1,1) PRIMARY KEY,
  tipo_persona VARCHAR(20) NOT NULL,
  razon_social VARCHAR(150) NOT NULL,
  nit_cc VARCHAR(20) NOT NULL UNIQUE,
  direccion VARCHAR(200) NULL,
  telefono VARCHAR(20) NULL,
  correo VARCHAR(150) NULL,
  categoria VARCHAR(20) NOT NULL DEFAULT 'minorista',
  cupo_credito DECIMAL(12,2) NOT NULL DEFAULT 0,
  saldo_actual DECIMAL(12,2) NOT NULL DEFAULT 0,
  fecha_registro DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  CONSTRAINT ck_clientes_tipo CHECK (tipo_persona IN ('natural','juridica')),
  CONSTRAINT ck_clientes_categoria CHECK (categoria IN ('minorista','mayorista','contratista'))
);
GO

CREATE TABLE listas_precios (
  id_lista INT IDENTITY(1,1) PRIMARY KEY,
  nombre VARCHAR(50) NOT NULL UNIQUE  -- minorista, mayorista, contratista
);
GO

CREATE TABLE productos (
  id_producto INT IDENTITY(1,1) PRIMARY KEY,
  referencia VARCHAR(30) NOT NULL UNIQUE,
  nombre VARCHAR(150) NOT NULL,
  descripcion NVARCHAR(MAX) NULL,
  unidad_medida VARCHAR(20) NOT NULL,
  precio_base DECIMAL(12,2) NOT NULL,
  ficha_tecnica_url VARCHAR(255) NULL,
  es_quimico BIT NOT NULL DEFAULT 0,
  stock_minimo INT NOT NULL DEFAULT 0,
  stock_actual INT NOT NULL DEFAULT 0,
  activo BIT NOT NULL DEFAULT 1
);
GO

CREATE TABLE producto_precios (
  id_producto INT NOT NULL,
  id_lista INT NOT NULL,
  precio DECIMAL(12,2) NOT NULL,
  PRIMARY KEY (id_producto, id_lista),
  CONSTRAINT fk_prodprecios_productos FOREIGN KEY (id_producto) REFERENCES productos(id_producto) ON DELETE CASCADE,
  CONSTRAINT fk_prodprecios_listas FOREIGN KEY (id_lista) REFERENCES listas_precios(id_lista) ON DELETE CASCADE
);
GO

-- =====================================================
-- MÓDULO 3: INVENTARIO (E-04)
-- =====================================================

CREATE TABLE proveedores (
  id_proveedor INT IDENTITY(1,1) PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  nit VARCHAR(20) NOT NULL UNIQUE,
  telefono VARCHAR(20) NULL,
  direccion VARCHAR(200) NULL
);
GO

CREATE TABLE entradas_inventario (
  id_entrada INT IDENTITY(1,1) PRIMARY KEY,
  id_proveedor INT NOT NULL,
  numero_factura VARCHAR(50) NOT NULL,
  id_usuario INT NOT NULL,
  fecha DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  documento_url VARCHAR(255) NULL,
  CONSTRAINT fk_entradas_proveedores FOREIGN KEY (id_proveedor) REFERENCES proveedores(id_proveedor),
  CONSTRAINT fk_entradas_usuarios FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
);
GO

CREATE TABLE entrada_detalle (
  id_detalle INT IDENTITY(1,1) PRIMARY KEY,
  id_entrada INT NOT NULL,
  id_producto INT NOT NULL,
  cantidad INT NOT NULL,
  fecha_vencimiento DATE NULL,
  CONSTRAINT fk_entdet_entradas FOREIGN KEY (id_entrada) REFERENCES entradas_inventario(id_entrada) ON DELETE CASCADE,
  CONSTRAINT fk_entdet_productos FOREIGN KEY (id_producto) REFERENCES productos(id_producto)
);
GO

CREATE TABLE movimientos_inventario (
  id_movimiento INT IDENTITY(1,1) PRIMARY KEY,
  id_producto INT NOT NULL,
  tipo VARCHAR(10) NOT NULL,
  cantidad INT NOT NULL,
  fecha DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  referencia_tipo VARCHAR(30) NULL,   -- 'entrada_inventario' o 'despacho'
  referencia_id INT NULL,
  CONSTRAINT ck_movinv_tipo CHECK (tipo IN ('entrada','salida')),
  CONSTRAINT fk_movinv_productos FOREIGN KEY (id_producto) REFERENCES productos(id_producto)
);
GO

-- =====================================================
-- MÓDULO 4: VENTAS (E-05)
-- =====================================================

CREATE TABLE cotizaciones (
  id_cotizacion INT IDENTITY(1,1) PRIMARY KEY,
  id_cliente INT NOT NULL,
  id_usuario INT NOT NULL,
  fecha DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  estado VARCHAR(20) NOT NULL DEFAULT 'pendiente',
  subtotal DECIMAL(12,2) NOT NULL DEFAULT 0,
  iva DECIMAL(12,2) NOT NULL DEFAULT 0,
  total DECIMAL(12,2) NOT NULL DEFAULT 0,
  CONSTRAINT ck_cotizaciones_estado CHECK (estado IN ('pendiente','aprobada','rechazada','convertida')),
  CONSTRAINT fk_cotiz_clientes FOREIGN KEY (id_cliente) REFERENCES clientes(id_cliente),
  CONSTRAINT fk_cotiz_usuarios FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
);
GO

CREATE TABLE cotizacion_detalle (
  id_detalle INT IDENTITY(1,1) PRIMARY KEY,
  id_cotizacion INT NOT NULL,
  id_producto INT NOT NULL,
  cantidad INT NOT NULL,
  precio_unitario DECIMAL(12,2) NOT NULL,
  subtotal DECIMAL(12,2) NOT NULL,
  CONSTRAINT fk_cotdet_cotiz FOREIGN KEY (id_cotizacion) REFERENCES cotizaciones(id_cotizacion) ON DELETE CASCADE,
  CONSTRAINT fk_cotdet_productos FOREIGN KEY (id_producto) REFERENCES productos(id_producto)
);
GO

CREATE TABLE pedidos (
  id_pedido INT IDENTITY(1,1) PRIMARY KEY,
  id_cotizacion INT NOT NULL,
  id_cliente INT NOT NULL,
  estado VARCHAR(30) NOT NULL DEFAULT 'pendiente_despacho',
  aprobado_por INT NULL,
  fecha_creacion DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  fecha_aprobacion DATETIME2 NULL,
  CONSTRAINT ck_pedidos_estado CHECK (estado IN ('pendiente_despacho','despachado','entregado','cancelado')),
  CONSTRAINT fk_pedidos_cotiz FOREIGN KEY (id_cotizacion) REFERENCES cotizaciones(id_cotizacion),
  CONSTRAINT fk_pedidos_clientes FOREIGN KEY (id_cliente) REFERENCES clientes(id_cliente),
  CONSTRAINT fk_pedidos_aprobador FOREIGN KEY (aprobado_por) REFERENCES usuarios(id_usuario)
);
GO

CREATE TABLE pedido_detalle (
  id_detalle INT IDENTITY(1,1) PRIMARY KEY,
  id_pedido INT NOT NULL,
  id_producto INT NOT NULL,
  cantidad INT NOT NULL,
  CONSTRAINT fk_peddet_pedidos FOREIGN KEY (id_pedido) REFERENCES pedidos(id_pedido) ON DELETE CASCADE,
  CONSTRAINT fk_peddet_productos FOREIGN KEY (id_producto) REFERENCES productos(id_producto)
);
GO

CREATE TABLE despachos (
  id_despacho INT IDENTITY(1,1) PRIMARY KEY,
  id_pedido INT NOT NULL,
  id_usuario INT NOT NULL,
  numero_remision VARCHAR(30) NOT NULL UNIQUE,
  fecha DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  observaciones NVARCHAR(MAX) NULL,
  CONSTRAINT fk_despachos_pedidos FOREIGN KEY (id_pedido) REFERENCES pedidos(id_pedido),
  CONSTRAINT fk_despachos_usuarios FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
);
GO

-- =====================================================
-- MÓDULO 5: DOCUMENTOS Y FACTURACIÓN (E-02)
-- =====================================================

CREATE TABLE facturas_electronicas (
  id_factura INT IDENTITY(1,1) PRIMARY KEY,
  id_pedido INT NOT NULL,
  id_cliente INT NOT NULL,
  cufe VARCHAR(255) NULL,
  xml_ubl NVARCHAR(MAX) NULL,
  estado_dian VARCHAR(20) NOT NULL DEFAULT 'generada',
  subtotal DECIMAL(12,2) NOT NULL,
  iva DECIMAL(12,2) NOT NULL,
  retefuente DECIMAL(12,2) NOT NULL DEFAULT 0,
  reteiva DECIMAL(12,2) NOT NULL DEFAULT 0,
  total DECIMAL(12,2) NOT NULL,
  fecha_emision DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  CONSTRAINT ck_facturas_estado CHECK (estado_dian IN ('generada','validada','rechazada')),
  CONSTRAINT fk_facturas_pedidos FOREIGN KEY (id_pedido) REFERENCES pedidos(id_pedido),
  CONSTRAINT fk_facturas_clientes FOREIGN KEY (id_cliente) REFERENCES clientes(id_cliente)
);
GO

-- En SQL Server un UNIQUE normal solo permite UN NULL.
-- Este índice filtrado permite varios CUFE nulos (como en MySQL) y evita duplicados reales.
CREATE UNIQUE INDEX uq_facturas_cufe ON facturas_electronicas(cufe) WHERE cufe IS NOT NULL;
GO

CREATE TABLE documentos_proveedores (
  id_documento INT IDENTITY(1,1) PRIMARY KEY,
  id_entrada INT NOT NULL,
  archivo_url VARCHAR(255) NOT NULL,
  tipo_archivo VARCHAR(10) NOT NULL,
  id_usuario INT NOT NULL,
  fecha DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  CONSTRAINT ck_docprov_tipo CHECK (tipo_archivo IN ('pdf','jpg')),
  CONSTRAINT fk_docprov_entradas FOREIGN KEY (id_entrada) REFERENCES entradas_inventario(id_entrada),
  CONSTRAINT fk_docprov_usuarios FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
);
GO

-- =====================================================
-- MÓDULO 6: CONFIGURACIÓN DEL SISTEMA (E-06)
-- =====================================================

CREATE TABLE configuracion_empresa (
  id_config INT IDENTITY(1,1) PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  nit VARCHAR(20) NOT NULL,
  direccion VARCHAR(200) NULL,
  telefono VARCHAR(20) NULL,
  correo VARCHAR(150) NULL,
  logo_url VARCHAR(255) NULL
);
GO

CREATE TABLE impuestos (
  id_impuesto INT IDENTITY(1,1) PRIMARY KEY,
  nombre VARCHAR(50) NOT NULL,   -- IVA, ReteIVA, ReteFuente
  porcentaje DECIMAL(5,2) NOT NULL,
  fecha_vigencia_desde DATE NOT NULL
);
GO

CREATE TABLE respaldos (
  id_respaldo INT IDENTITY(1,1) PRIMARY KEY,
  fecha DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  tipo VARCHAR(20) NOT NULL,
  estado VARCHAR(20) NOT NULL,
  ruta_archivo VARCHAR(255) NULL,
  CONSTRAINT ck_respaldos_tipo CHECK (tipo IN ('automatico','manual')),
  CONSTRAINT ck_respaldos_estado CHECK (estado IN ('exitoso','fallido'))
);
GO

CREATE TABLE notificaciones (
  id_notificacion INT IDENTITY(1,1) PRIMARY KEY,
  id_cliente INT NULL,
  id_usuario INT NULL,
  tipo VARCHAR(50) NOT NULL,
  mensaje NVARCHAR(MAX) NOT NULL,
  fecha DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  enviado BIT NOT NULL DEFAULT 0,
  CONSTRAINT fk_notif_clientes FOREIGN KEY (id_cliente) REFERENCES clientes(id_cliente),
  CONSTRAINT fk_notif_usuarios FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
);
GO

-- =====================================================
-- ÍNDICES ADICIONALES DE RENDIMIENTO
-- =====================================================
CREATE INDEX idx_productos_stock ON productos(stock_actual, stock_minimo);
CREATE INDEX idx_clientes_categoria ON clientes(categoria);
CREATE INDEX idx_cotizaciones_estado ON cotizaciones(estado);
CREATE INDEX idx_pedidos_estado ON pedidos(estado);
GO

-- =====================================================
-- VERIFICACIÓN: debe listar las 25 tablas
-- =====================================================
SELECT name FROM sys.tables ORDER BY name;
GO

-- =====================================================
-- SGC Estucos y Pintura - DATOS DE PRUEBA (SQL Server)
-- Inserta registros en las 25 tablas, respetando el orden de las llaves foráneas.
--
-- ATENCIÓN: la sección 1 BORRA todos los datos de las tablas y reinicia los
-- IDENTITY para que los ids empiecen en 1. Úsalo solo con datos de prueba.
-- =====================================================
USE sgc_estucos_pintura;
GO

-- =====================================================
-- 1. LIMPIEZA (permite ejecutar el script varias veces)
-- =====================================================
DELETE FROM notificaciones;
DELETE FROM respaldos;
DELETE FROM impuestos;
DELETE FROM configuracion_empresa;
DELETE FROM documentos_proveedores;
DELETE FROM facturas_electronicas;
DELETE FROM movimientos_inventario;
DELETE FROM despachos;
DELETE FROM pedido_detalle;
DELETE FROM pedidos;
DELETE FROM cotizacion_detalle;
DELETE FROM cotizaciones;
DELETE FROM entrada_detalle;
DELETE FROM entradas_inventario;
DELETE FROM proveedores;
DELETE FROM producto_precios;
DELETE FROM productos;
DELETE FROM listas_precios;
DELETE FROM clientes;
DELETE FROM log_auditoria;
DELETE FROM tokens_recuperacion;
DELETE FROM rol_permisos;
DELETE FROM permisos;
DELETE FROM usuarios;
DELETE FROM roles;

-- Reinicia los contadores IDENTITY solo en tablas que ya generaron ids
DECLARE @sql NVARCHAR(MAX) = N'';
SELECT @sql += N'DBCC CHECKIDENT(''' + QUOTENAME(OBJECT_NAME(object_id)) + N''', RESEED, 0) WITH NO_INFOMSGS;'
FROM sys.identity_columns
WHERE last_value IS NOT NULL
  AND OBJECTPROPERTY(object_id, 'IsUserTable') = 1;
EXEC sp_executesql @sql;
GO

-- =====================================================
-- 2. INSERCIÓN (todo o nada: si algo falla se deshace)
-- =====================================================
SET XACT_ABORT ON;
BEGIN TRANSACTION;

-- ---------- MÓDULO 1: SEGURIDAD Y USUARIOS (E-01) ----------

INSERT INTO roles (nombre_rol, descripcion) VALUES
('Gerente',            'Administra la empresa y aprueba pedidos'),
('Vendedor',           'Gestiona clientes y cotizaciones'),
('Maestro de obra',    'Consulta productos y rendimientos'),
('Auxiliar de bodega', 'Controla inventario y despachos'),
('Contador',           'Facturación y cartera'),
('Aplicador',          'Consulta fichas técnicas de productos'),
('Equipo TI',          'Administra el sistema y los usuarios');

-- Hash de prueba (no es una contraseña real)
INSERT INTO usuarios (nombre_completo, correo, contrasena_hash, id_rol, estado, intentos_fallidos, bloqueado_hasta, fecha_creacion, ultimo_acceso) VALUES
('Ricardo Alberto Salazar', 'gerente@sgc-estucos.com',   '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 1, 'activo',    0, NULL,                  '2026-08-01T08:00:00', '2026-09-29T07:45:00'),
('Diana Carolina Muñoz',    'vendedor@sgc-estucos.com',  '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 2, 'activo',    0, NULL,                  '2026-08-01T08:05:00', '2026-09-29T08:10:00'),
('Jorge Iván Valencia',     'maestro@sgc-estucos.com',   '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 3, 'inactivo',  0, NULL,                  '2026-08-01T08:10:00', '2026-09-10T16:00:00'),
('Sandra Milena Torres',    'bodega@sgc-estucos.com',    '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 4, 'activo',    0, NULL,                  '2026-08-01T08:15:00', '2026-09-29T07:30:00'),
('Héctor Fabio Giraldo',    'contador@sgc-estucos.com',  '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 5, 'activo',    0, NULL,                  '2026-08-01T08:20:00', '2026-09-28T17:20:00'),
('Wilson Andrés Cifuentes', 'aplicador@sgc-estucos.com', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 6, 'bloqueado', 5, '2026-09-29T20:30:00', '2026-08-01T08:25:00', '2026-09-27T09:00:00'),
('Laura Sofía Peña',        'ti@sgc-estucos.com',        '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 7, 'activo',    0, NULL,                  '2026-08-01T08:30:00', '2026-09-29T08:00:00');

-- 7 módulos x 3 acciones = 21 permisos
INSERT INTO permisos (modulo, accion)
SELECT m.modulo, a.accion
FROM (VALUES ('usuarios'),('clientes'),('productos'),('inventario'),('ventas'),('facturacion'),('configuracion')) AS m(modulo)
CROSS JOIN (VALUES ('leer'),('escribir'),('eliminar')) AS a(accion);

-- El Gerente tiene todos los permisos
INSERT INTO rol_permisos (id_rol, id_permiso, activo)
SELECT r.id_rol, p.id_permiso, 1
FROM roles r CROSS JOIN permisos p
WHERE r.nombre_rol = 'Gerente';

-- Permisos de los demás roles
INSERT INTO rol_permisos (id_rol, id_permiso, activo)
SELECT r.id_rol, p.id_permiso, 1
FROM (VALUES
  ('Vendedor',           'clientes',      'leer'),
  ('Vendedor',           'clientes',      'escribir'),
  ('Vendedor',           'productos',     'leer'),
  ('Vendedor',           'ventas',        'leer'),
  ('Vendedor',           'ventas',        'escribir'),
  ('Maestro de obra',    'productos',     'leer'),
  ('Auxiliar de bodega', 'productos',     'leer'),
  ('Auxiliar de bodega', 'productos',     'escribir'),
  ('Auxiliar de bodega', 'inventario',    'leer'),
  ('Auxiliar de bodega', 'inventario',    'escribir'),
  ('Contador',           'clientes',      'leer'),
  ('Contador',           'ventas',        'leer'),
  ('Contador',           'facturacion',   'leer'),
  ('Contador',           'facturacion',   'escribir'),
  ('Aplicador',          'productos',     'leer'),
  ('Equipo TI',          'usuarios',      'leer'),
  ('Equipo TI',          'usuarios',      'escribir'),
  ('Equipo TI',          'usuarios',      'eliminar'),
  ('Equipo TI',          'configuracion', 'leer'),
  ('Equipo TI',          'configuracion', 'escribir')
) AS x(rol, modulo, accion)
JOIN roles r    ON r.nombre_rol = x.rol
JOIN permisos p ON p.modulo = x.modulo AND p.accion = x.accion;

INSERT INTO tokens_recuperacion (id_usuario, token, fecha_expiracion, usado, fecha_creacion) VALUES
(2, 'tok_7f3a9c1e5b2d4a68b0c9e1f2a3b4c5d6', '2026-09-29T21:00:00', 0, '2026-09-29T20:00:00'),
(5, 'tok_1a2b3c4d5e6f708192a3b4c5d6e7f809', '2026-09-25T10:30:00', 1, '2026-09-25T09:30:00');

INSERT INTO log_auditoria (id_usuario, accion, tabla_afectada, id_registro_afectado, detalle, ip_origen, fecha) VALUES
(2,    'CREAR_COTIZACION',      'cotizaciones',          1, 'Cotización creada para Constructora Andina S.A.S.',            '192.168.1.15', '2026-09-01T09:30:00'),
(1,    'APROBAR_PEDIDO',        'pedidos',               1, 'Pedido aprobado por el gerente',                               '192.168.1.10', '2026-09-02T08:15:00'),
(4,    'CREAR_DESPACHO',        'despachos',             1, 'Despacho REM-0001 registrado',                                 '192.168.1.20', '2026-09-03T14:00:00'),
(5,    'GENERAR_FACTURA',       'facturas_electronicas', 1, 'Factura electrónica generada y validada ante la DIAN',         '192.168.1.25', '2026-09-03T16:00:00'),
(NULL, 'INTENTO_LOGIN_FALLIDO', 'usuarios',              6, 'Cinco intentos fallidos consecutivos, cuenta bloqueada',       '190.85.10.22', '2026-09-29T20:15:00');

-- ---------- MÓDULO 2: CLIENTES Y CATÁLOGO (E-03) ----------

INSERT INTO clientes (tipo_persona, razon_social, nit_cc, direccion, telefono, correo, categoria, cupo_credito, saldo_actual, fecha_registro) VALUES
('juridica', 'Constructora Andina S.A.S.',              '900123456-1', 'Carrera 100 # 14-25, Cali',   '3105551001', 'compras@constructoraandina.com', 'contratista', 20000000, 2888414.75, '2026-08-05T10:00:00'),
('juridica', 'Ferretería El Constructor Ltda.',         '800234567-2', 'Calle 30 # 8-12, Palmira',    '3115551002', 'pedidos@elconstructor.com',      'mayorista',   10000000, 2656080.00, '2026-08-06T11:00:00'),
('natural',  'Carlos Andrés Mejía Ruiz',                '1112345678',  'Barrio Centro, Candelaria',   '3125551003', 'carlos.mejia@correo.com',        'minorista',          0,       0.00, '2026-08-10T15:30:00'),
('natural',  'María Fernanda Ortiz Cano',               '31456789',    'Carrera 5 # 22-10, Pradera',  '3135551004', 'mafe.ortiz@correo.com',          'minorista',          0,       0.00, '2026-08-12T09:45:00'),
('juridica', 'Acabados y Remodelaciones J&M S.A.S.',    '901345678-5', 'Avenida 6N # 25-40, Cali',    '3145551005', 'gerencia@acabadosjm.com',        'contratista', 15000000,       0.00, '2026-08-15T14:00:00'),
('natural',  'Luis Eduardo Barona',                     '16789012',    'Calle 12 # 3-45, Florida',    '3155551006', 'luis.barona@correo.com',         'contratista',  3000000,       0.00, '2026-08-18T16:20:00');

INSERT INTO listas_precios (nombre) VALUES ('minorista'), ('mayorista'), ('contratista');

-- stock_actual se calcula al final a partir de los movimientos de inventario
INSERT INTO productos (referencia, nombre, descripcion, unidad_medida, precio_base, ficha_tecnica_url, es_quimico, stock_minimo, stock_actual, activo) VALUES
('EST-PLA-25',  'Estuco plástico interior',        'Estuco listo para uso en muros y techos interiores',       'Bulto 25 kg',  42000.00, '/fichas/est-pla-25.pdf',  1, 40, 0, 1),
('EST-ACR-20',  'Estuco acrílico exterior',        'Estuco acrílico resistente a la intemperie',               'Cuñete 20 kg', 68000.00, '/fichas/est-acr-20.pdf',  1, 20, 0, 1),
('PIN-V1-GAL',  'Pintura vinilo tipo 1 blanco',    'Pintura lavable de alta cubrición para interiores',        'Galón',        52000.00, '/fichas/pin-v1-gal.pdf',  1, 30, 0, 1),
('PIN-V1-CUN',  'Pintura vinilo tipo 1 blanco',    'Presentación cuñete de 5 galones',                         'Cuñete 5 gal', 235000.00,'/fichas/pin-v1-cun.pdf',  1, 45, 0, 1),
('GRA-FAC-25',  'Graniplast para fachada',         'Revestimiento texturizado para fachadas',                  'Cuñete 25 kg', 89000.00, '/fichas/gra-fac-25.pdf',  1, 15, 0, 1),
('SEL-ACR-GAL', 'Sellador acrílico',               'Sellador base agua para preparar superficies',             'Galón',        46000.00, '/fichas/sel-acr-gal.pdf', 1, 20, 0, 1),
('MAS-PLA-5',   'Masilla plástica',                'Masilla para resanes y nivelación de muros',               'Bolsa 5 kg',   28000.00, '/fichas/mas-pla-5.pdf',   1, 25, 0, 1),
('ROD-9P',      'Rodillo de 9 pulgadas',           'Rodillo de felpa media para pintura',                      'Unidad',       14000.00, NULL,                      0, 10, 0, 1);

-- Precio por lista calculado desde el precio base: minorista 100%, mayorista 90%, contratista 85%
INSERT INTO producto_precios (id_producto, id_lista, precio)
SELECT p.id_producto,
       l.id_lista,
       CAST(ROUND(p.precio_base * CASE l.nombre
                                    WHEN 'minorista'   THEN 1.00
                                    WHEN 'mayorista'   THEN 0.90
                                    WHEN 'contratista' THEN 0.85
                                  END, 2) AS DECIMAL(12,2))
FROM productos p CROSS JOIN listas_precios l;

-- ---------- MÓDULO 3: INVENTARIO (E-04) ----------

INSERT INTO proveedores (nombre, nit, telefono, direccion) VALUES
('Pinturas y Estucos del Valle S.A.S.',            '900456789-3', '3155551234', 'Zona Industrial Acopi, Yumbo'),
('Graniplast de Colombia Ltda.',                   '800567890-4', '6015550199', 'Autopista Sur Km 3, Bogotá'),
('Ferretería y Herramientas de Occidente S.A.S.',  '901678901-6', '3175557788', 'Carrera 8 # 12-30, Cali');

INSERT INTO entradas_inventario (id_proveedor, numero_factura, id_usuario, fecha, documento_url) VALUES
(1, 'FV-10245', 4, '2026-08-20T10:00:00', '/docs/proveedores/FV-10245.pdf'),
(2, 'GP-5589',  4, '2026-08-25T14:30:00', '/docs/proveedores/GP-5589.pdf'),
(3, 'FH-3321',  4, '2026-08-28T09:15:00', '/docs/proveedores/FH-3321.jpg');

INSERT INTO entrada_detalle (id_entrada, id_producto, cantidad, fecha_vencimiento) VALUES
(1, 1, 200, '2027-09-30'),
(1, 2, 100, '2027-09-30'),
(1, 3, 150, '2028-03-31'),
(1, 4,  40, '2028-03-31'),
(2, 5,  60, '2027-12-31'),
(2, 6,  80, '2027-12-31'),
(2, 7, 100, '2027-06-30'),
(3, 8,  50, NULL);

-- ---------- MÓDULO 4: VENTAS (E-05) ----------
-- IVA 19%. Precios unitarios tomados de la lista de cada cliente.

INSERT INTO cotizaciones (id_cliente, id_usuario, fecha, estado, subtotal, iva, total) VALUES
(1, 2, '2026-09-01T09:30:00', 'convertida', 2541500.00, 482885.00, 3024385.00),
(2, 2, '2026-09-03T11:00:00', 'convertida', 2232000.00, 424080.00, 2656080.00),
(3, 2, '2026-09-10T15:20:00', 'convertida',  132000.00,  25080.00,  157080.00),
(5, 2, '2026-09-22T10:10:00', 'pendiente',  1394000.00, 264860.00, 1658860.00),
(4, 2, '2026-09-15T16:45:00', 'rechazada',   235000.00,  44650.00,  279650.00);

INSERT INTO cotizacion_detalle (id_cotizacion, id_producto, cantidad, precio_unitario, subtotal) VALUES
(1, 1, 50, 35700.00, 1785000.00),
(1, 5, 10, 75650.00,  756500.00),
(2, 3, 30, 46800.00, 1404000.00),
(2, 6, 20, 41400.00,  828000.00),
(3, 3,  2, 52000.00,  104000.00),
(3, 8,  2, 14000.00,   28000.00),
(4, 2, 20, 57800.00, 1156000.00),
(4, 7, 10, 23800.00,  238000.00),
(5, 4,  1, 235000.00, 235000.00);

-- Pedidos generados desde las cotizaciones convertidas, aprobados por el Gerente (usuario 1)
INSERT INTO pedidos (id_cotizacion, id_cliente, estado, aprobado_por, fecha_creacion, fecha_aprobacion) VALUES
(1, 1, 'entregado',          1, '2026-09-02T08:00:00', '2026-09-02T08:15:00'),
(2, 2, 'despachado',         1, '2026-09-04T09:00:00', '2026-09-04T09:20:00'),
(3, 3, 'pendiente_despacho', 1, '2026-09-11T10:00:00', '2026-09-11T10:10:00');

-- El detalle del pedido copia el detalle de su cotización
INSERT INTO pedido_detalle (id_pedido, id_producto, cantidad)
SELECT p.id_pedido, cd.id_producto, cd.cantidad
FROM pedidos p
JOIN cotizacion_detalle cd ON cd.id_cotizacion = p.id_cotizacion;

INSERT INTO despachos (id_pedido, id_usuario, numero_remision, fecha, observaciones) VALUES
(1, 4, 'REM-0001', '2026-09-03T14:00:00', 'Entrega en obra, recibido por el maestro de obra del cliente'),
(2, 4, 'REM-0002', '2026-09-05T10:30:00', 'Entrega en el almacén del cliente');

-- Movimientos de inventario: entradas desde las facturas de proveedor y salidas desde los despachos
INSERT INTO movimientos_inventario (id_producto, tipo, cantidad, fecha, referencia_tipo, referencia_id)
SELECT d.id_producto, 'entrada', d.cantidad, e.fecha, 'entrada_inventario', e.id_entrada
FROM entrada_detalle d
JOIN entradas_inventario e ON e.id_entrada = d.id_entrada;

INSERT INTO movimientos_inventario (id_producto, tipo, cantidad, fecha, referencia_tipo, referencia_id)
SELECT pd.id_producto, 'salida', pd.cantidad, ds.fecha, 'despacho', ds.id_despacho
FROM despachos ds
JOIN pedido_detalle pd ON pd.id_pedido = ds.id_pedido;

-- stock_actual = entradas - salidas
UPDATE p
SET stock_actual = ISNULL((SELECT SUM(CASE m.tipo WHEN 'entrada' THEN m.cantidad ELSE -m.cantidad END)
                           FROM movimientos_inventario m
                           WHERE m.id_producto = p.id_producto), 0)
FROM productos p;

-- ---------- MÓDULO 5: DOCUMENTOS Y FACTURACIÓN (E-02) ----------
-- Factura 1: validada ante la DIAN, con CUFE (SHA-384 de prueba). Cliente retenedor: ReteFuente 2.5% y ReteIVA 15% del IVA.
-- Factura 2: generada pero aún sin CUFE (NULL): el índice único filtrado permite varios NULL.

INSERT INTO facturas_electronicas (id_pedido, id_cliente, cufe, xml_ubl, estado_dian, subtotal, iva, retefuente, reteiva, total, fecha_emision) VALUES
(1, 1, LOWER(CONVERT(VARCHAR(96), HASHBYTES('SHA2_384', 'FE-0001'), 2)),
   '<?xml version="1.0" encoding="UTF-8"?><Invoice><ID>FE-0001</ID></Invoice>',
   'validada', 2541500.00, 482885.00, 63537.50, 72432.75, 2888414.75, '2026-09-03T16:00:00'),
(2, 2, NULL, NULL,
   'generada', 2232000.00, 424080.00, 0.00, 0.00, 2656080.00, '2026-09-05T12:00:00');

INSERT INTO documentos_proveedores (id_entrada, archivo_url, tipo_archivo, id_usuario, fecha) VALUES
(1, '/docs/proveedores/FV-10245.pdf', 'pdf', 4, '2026-08-20T10:05:00'),
(2, '/docs/proveedores/GP-5589.pdf',  'pdf', 4, '2026-08-25T14:35:00'),
(3, '/docs/proveedores/FH-3321.jpg',  'jpg', 4, '2026-08-28T09:20:00');

-- ---------- MÓDULO 6: CONFIGURACIÓN DEL SISTEMA (E-06) ----------

INSERT INTO configuracion_empresa (nombre, nit, direccion, telefono, correo, logo_url) VALUES
('Distribuidora de Estucos y Pinturas S.A.S.', '900555123-7', 'Calle 15 # 30-20, Cali, Valle del Cauca', '6025550123', 'info@sgc-estucos.com', '/img/logo.png');

INSERT INTO impuestos (nombre, porcentaje, fecha_vigencia_desde) VALUES
('IVA',        19.00, '2017-01-01'),
('ReteIVA',    15.00, '2017-01-01'),
('ReteFuente',  2.50, '2017-01-01');

INSERT INTO respaldos (fecha, tipo, estado, ruta_archivo) VALUES
('2026-09-27T23:00:00', 'automatico', 'exitoso', 'D:\respaldos\sgc_2026-09-27.bak'),
('2026-09-28T23:00:00', 'automatico', 'fallido', NULL),
('2026-09-29T07:00:00', 'manual',     'exitoso', 'D:\respaldos\sgc_2026-09-29_manual.bak');

INSERT INTO notificaciones (id_cliente, id_usuario, tipo, mensaje, fecha, enviado) VALUES
(1,    NULL, 'pedido_despachado',    'Su pedido #1 fue despachado con la remisión REM-0001.',                 '2026-09-03T14:05:00', 1),
(2,    NULL, 'factura_generada',     'Se generó la factura del pedido #2.',                                   '2026-09-05T12:05:00', 1),
(NULL, 4,    'stock_bajo',           'El producto PIN-V1-CUN está por debajo del stock mínimo.',              '2026-09-29T08:00:00', 0),
(NULL, 1,    'cotizacion_pendiente', 'La cotización #4 está pendiente de aprobación.',                        '2026-09-22T10:15:00', 0);

COMMIT TRANSACTION;
GO

-- =====================================================
-- 3. VERIFICACIÓN
-- =====================================================

-- 3.1 Cantidad de registros por tabla (las 25 deben tener datos)
SELECT t.name AS tabla, SUM(ps.row_count) AS registros
FROM sys.tables t
JOIN sys.dm_db_partition_stats ps ON ps.object_id = t.object_id AND ps.index_id IN (0, 1)
GROUP BY t.name
ORDER BY t.name;

-- 3.2 Productos por debajo del stock mínimo (debe aparecer PIN-V1-CUN)
SELECT referencia, nombre, stock_actual, stock_minimo
FROM productos
WHERE stock_actual < stock_minimo;

-- 3.3 Pedidos con cliente, estado, total y remisión
SELECT p.id_pedido, c.razon_social, p.estado, cot.total, d.numero_remision
FROM pedidos p
JOIN clientes c       ON c.id_cliente = p.id_cliente
JOIN cotizaciones cot ON cot.id_cotizacion = p.id_cotizacion
LEFT JOIN despachos d ON d.id_pedido = p.id_pedido
ORDER BY p.id_pedido;

-- 3.4 Permisos por rol
SELECT r.nombre_rol, COUNT(*) AS permisos_activos
FROM rol_permisos rp
JOIN roles r ON r.id_rol = rp.id_rol
WHERE rp.activo = 1
GROUP BY r.nombre_rol
ORDER BY r.nombre_rol;
GO

-- =====================================================
-- SGC Estucos y Pintura - PROCEDIMIENTOS ALMACENADOS
-- Tabla: clientes
--   a. Registrar   b. Actualizar   c. Eliminar   d. Consultar   e. Listar
-- =====================================================
USE sgc_estucos_pintura;
GO

-- =====================================================
-- a. REGISTRAR
-- =====================================================
CREATE OR ALTER PROCEDURE dbo.usp_clientes_registrar
    @tipo_persona  VARCHAR(20),
    @razon_social  VARCHAR(150),
    @nit_cc        VARCHAR(20),
    @direccion     VARCHAR(200)  = NULL,
    @telefono      VARCHAR(20)   = NULL,
    @correo        VARCHAR(150)  = NULL,
    @categoria     VARCHAR(20)   = 'minorista',
    @cupo_credito  DECIMAL(12,2) = 0,
    @id_cliente    INT = NULL OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF ISNULL(@tipo_persona, '') NOT IN ('natural', 'juridica')
        THROW 50001, 'El tipo de persona debe ser natural o juridica.', 1;

    IF LTRIM(RTRIM(ISNULL(@razon_social, ''))) = ''
        THROW 50002, 'La razón social o nombre es obligatorio.', 1;

    IF LTRIM(RTRIM(ISNULL(@nit_cc, ''))) = ''
        THROW 50003, 'El NIT o cédula es obligatorio.', 1;

    IF ISNULL(@categoria, '') NOT IN ('minorista', 'mayorista', 'contratista')
        THROW 50004, 'La categoría debe ser minorista, mayorista o contratista.', 1;

    IF ISNULL(@cupo_credito, -1) < 0
        THROW 50005, 'El cupo de crédito no puede ser negativo.', 1;

    IF EXISTS (SELECT 1 FROM dbo.clientes WHERE nit_cc = @nit_cc)
        THROW 50006, 'Ya existe un cliente registrado con ese NIT o cédula.', 1;

    INSERT INTO dbo.clientes (tipo_persona, razon_social, nit_cc, direccion, telefono, correo, categoria, cupo_credito)
    VALUES (@tipo_persona, @razon_social, @nit_cc, @direccion, @telefono, @correo, @categoria, @cupo_credito);

    SET @id_cliente = SCOPE_IDENTITY();

    SELECT @id_cliente AS id_cliente, 'Cliente registrado correctamente.' AS mensaje;
END;
GO

-- =====================================================
-- b. ACTUALIZAR
-- (saldo_actual no se modifica aquí: lo controlan las facturas y pagos)
-- =====================================================
CREATE OR ALTER PROCEDURE dbo.usp_clientes_actualizar
    @id_cliente    INT,
    @tipo_persona  VARCHAR(20),
    @razon_social  VARCHAR(150),
    @nit_cc        VARCHAR(20),
    @direccion     VARCHAR(200)  = NULL,
    @telefono      VARCHAR(20)   = NULL,
    @correo        VARCHAR(150)  = NULL,
    @categoria     VARCHAR(20)   = 'minorista',
    @cupo_credito  DECIMAL(12,2) = 0
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.clientes WHERE id_cliente = @id_cliente)
        THROW 50010, 'El cliente que intenta actualizar no existe.', 1;

    IF ISNULL(@tipo_persona, '') NOT IN ('natural', 'juridica')
        THROW 50001, 'El tipo de persona debe ser natural o juridica.', 1;

    IF LTRIM(RTRIM(ISNULL(@razon_social, ''))) = ''
        THROW 50002, 'La razón social o nombre es obligatorio.', 1;

    IF LTRIM(RTRIM(ISNULL(@nit_cc, ''))) = ''
        THROW 50003, 'El NIT o cédula es obligatorio.', 1;

    IF ISNULL(@categoria, '') NOT IN ('minorista', 'mayorista', 'contratista')
        THROW 50004, 'La categoría debe ser minorista, mayorista o contratista.', 1;

    IF ISNULL(@cupo_credito, -1) < 0
        THROW 50005, 'El cupo de crédito no puede ser negativo.', 1;

    IF EXISTS (SELECT 1 FROM dbo.clientes WHERE nit_cc = @nit_cc AND id_cliente <> @id_cliente)
        THROW 50006, 'Ya existe otro cliente con ese NIT o cédula.', 1;

    UPDATE dbo.clientes
    SET tipo_persona = @tipo_persona,
        razon_social = @razon_social,
        nit_cc       = @nit_cc,
        direccion    = @direccion,
        telefono     = @telefono,
        correo       = @correo,
        categoria    = @categoria,
        cupo_credito = @cupo_credito
    WHERE id_cliente = @id_cliente;

    SELECT @id_cliente AS id_cliente, 'Cliente actualizado correctamente.' AS mensaje;
END;
GO

-- =====================================================
-- c. ELIMINAR
-- No permite borrar clientes con historial (cotizaciones, pedidos, facturas, notificaciones)
-- =====================================================
CREATE OR ALTER PROCEDURE dbo.usp_clientes_eliminar
    @id_cliente INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.clientes WHERE id_cliente = @id_cliente)
        THROW 50010, 'El cliente que intenta eliminar no existe.', 1;

    IF EXISTS (SELECT 1 FROM dbo.cotizaciones         WHERE id_cliente = @id_cliente)
    OR EXISTS (SELECT 1 FROM dbo.pedidos              WHERE id_cliente = @id_cliente)
    OR EXISTS (SELECT 1 FROM dbo.facturas_electronicas WHERE id_cliente = @id_cliente)
    OR EXISTS (SELECT 1 FROM dbo.notificaciones       WHERE id_cliente = @id_cliente)
        THROW 50011, 'No se puede eliminar: el cliente tiene cotizaciones, pedidos, facturas o notificaciones asociadas.', 1;

    DELETE FROM dbo.clientes WHERE id_cliente = @id_cliente;

    SELECT @id_cliente AS id_cliente, 'Cliente eliminado correctamente.' AS mensaje;
END;
GO

-- =====================================================
-- d. CONSULTAR (un cliente, por id o por NIT/cédula)
-- =====================================================
CREATE OR ALTER PROCEDURE dbo.usp_clientes_consultar
    @id_cliente INT         = NULL,
    @nit_cc     VARCHAR(20) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF @id_cliente IS NULL AND @nit_cc IS NULL
        THROW 50020, 'Indique el id_cliente o el nit_cc que desea consultar.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.clientes
                   WHERE (@id_cliente IS NULL OR id_cliente = @id_cliente)
                     AND (@nit_cc     IS NULL OR nit_cc     = @nit_cc))
        THROW 50021, 'No se encontró ningún cliente con ese dato.', 1;

    SELECT id_cliente, tipo_persona, razon_social, nit_cc, direccion, telefono, correo,
           categoria, cupo_credito, saldo_actual,
           cupo_credito - saldo_actual AS cupo_disponible,
           fecha_registro
    FROM dbo.clientes
    WHERE (@id_cliente IS NULL OR id_cliente = @id_cliente)
      AND (@nit_cc     IS NULL OR nit_cc     = @nit_cc);
END;
GO

-- =====================================================
-- e. LISTAR (todos, o filtrados por categoría y/o texto)
-- =====================================================
CREATE OR ALTER PROCEDURE dbo.usp_clientes_listar
    @categoria VARCHAR(20)  = NULL,
    @buscar    VARCHAR(150) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT id_cliente, tipo_persona, razon_social, nit_cc, telefono, correo,
           categoria, cupo_credito, saldo_actual,
           cupo_credito - saldo_actual AS cupo_disponible
    FROM dbo.clientes
    WHERE (@categoria IS NULL OR categoria = @categoria)
      AND (@buscar    IS NULL OR razon_social LIKE '%' + @buscar + '%'
                              OR nit_cc       LIKE '%' + @buscar + '%')
    ORDER BY razon_social;
END;
GO

-- =====================================================
-- PRUEBAS (requiere los datos de prueba cargados)
-- =====================================================

-- a. Registrar
DECLARE @nuevo INT;
EXEC dbo.usp_clientes_registrar
     @tipo_persona = 'natural',
     @razon_social = 'Sara Carrillo',
     @nit_cc       = '545454',
     @direccion    = 'Calle 10 # 5-20, Cartagena',
     @telefono     = '3445654321',
     @correo       = 'saracar@gmail.com',
     @categoria    = 'minorista',
     @id_cliente   = @nuevo OUTPUT;

-- d. Consultar (por NIT)
EXEC dbo.usp_clientes_consultar @nit_cc = '545454';

-- b. Actualizar (sube a contratista y le da cupo de crédito)
EXEC dbo.usp_clientes_actualizar
     @id_cliente   = @nuevo,
     @tipo_persona = 'natural',
     @razon_social = 'Sara Carrillo Pérez',
     @nit_cc       = '545454',
     @direccion    = 'Calle 10 # 5-20, Cartagena',
     @telefono     = '3445654321',
     @correo       = 'saracar@gmail.com',
     @categoria    = 'contratista',
     @cupo_credito = 2000000;

-- d. Consultar (por id, para ver el cambio)
EXEC dbo.usp_clientes_consultar @id_cliente = @nuevo;

-- e. Listar (todos, y solo contratistas)
EXEC dbo.usp_clientes_listar;
EXEC dbo.usp_clientes_listar @categoria = 'contratista';
EXEC dbo.usp_clientes_listar @buscar = 'Sara';

-- c. Eliminar (el cliente nuevo no tiene historial, se puede borrar)
EXEC dbo.usp_clientes_eliminar @id_cliente = @nuevo;
GO

-- Pruebas de errores controlados (deben mostrar el mensaje, no romper el script)
BEGIN TRY
    EXEC dbo.usp_clientes_eliminar @id_cliente = 1;   -- tiene pedidos y facturas
END TRY
BEGIN CATCH
    SELECT ERROR_NUMBER() AS codigo, ERROR_MESSAGE() AS error;
END CATCH;

BEGIN TRY
    DECLARE @x INT;
    EXEC dbo.usp_clientes_registrar 'natural', 'Repetido', '900123456-1', @id_cliente = @x OUTPUT;   -- NIT duplicado
END TRY
BEGIN CATCH
    SELECT ERROR_NUMBER() AS codigo, ERROR_MESSAGE() AS error;
END CATCH;
GO

-- =====================================================
-- SGC Estucos y Pintura - PROCEDIMIENTOS ALMACENADOS (todas las tablas)
-- Para cada tabla: registrar, actualizar, eliminar, consultar y listar.
-- La tabla clientes ya tiene sus procedimientos en el script anterior
-- (sgc_procedimientos_clientes.sql), por eso aquí se crean las otras 24.
--
-- Convención:  dbo.usp_<tabla>_<accion>
-- Errores controlados con THROW:
--   50001 campo obligatorio       50002 valor no permitido
--   50003 registro duplicado      50004 la llave foránea no existe
--   50005 número inválido         50010 registro no encontrado
--   50011 tiene registros asociados (no se puede eliminar)
-- =====================================================
USE sgc_estucos_pintura;
GO

-- =====================================================
-- 1. TABLA: roles
-- =====================================================

CREATE OR ALTER PROCEDURE dbo.usp_roles_registrar
    @nombre_rol VARCHAR(50),
    @descripcion VARCHAR(255) = NULL,
    @id_rol INT = NULL OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF LTRIM(RTRIM(ISNULL(@nombre_rol, ''))) = ''
        THROW 50001, 'El campo nombre_rol es obligatorio.', 1;

    IF EXISTS (SELECT 1 FROM dbo.roles WHERE nombre_rol = @nombre_rol)
        THROW 50003, 'Ya existe un registro con ese valor de nombre_rol.', 1;

    INSERT INTO dbo.roles (nombre_rol, descripcion)
    VALUES (@nombre_rol, @descripcion);

    SET @id_rol = SCOPE_IDENTITY();
    SELECT @id_rol AS id_rol, 'Registro creado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_roles_actualizar
    @id_rol INT,
    @nombre_rol VARCHAR(50) = NULL,
    @descripcion VARCHAR(255) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.roles WHERE id_rol = @id_rol)
        THROW 50010, 'El registro que intenta actualizar no existe.', 1;

    IF @nombre_rol IS NOT NULL AND LTRIM(RTRIM(@nombre_rol)) = ''
        THROW 50001, 'El campo nombre_rol no puede quedar vacío.', 1;

    IF @nombre_rol IS NOT NULL AND EXISTS (SELECT 1 FROM dbo.roles WHERE nombre_rol = @nombre_rol AND NOT (id_rol = @id_rol))
        THROW 50003, 'Ya existe un registro con ese valor de nombre_rol.', 1;

    UPDATE dbo.roles
    SET nombre_rol = ISNULL(@nombre_rol, nombre_rol),
        descripcion = ISNULL(@descripcion, descripcion)
    WHERE id_rol = @id_rol;

    SELECT 'Registro actualizado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_roles_eliminar
    @id_rol INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.roles WHERE id_rol = @id_rol)
        THROW 50010, 'El registro que intenta eliminar no existe.', 1;

    IF EXISTS (SELECT 1 FROM dbo.usuarios WHERE id_rol = @id_rol)
        THROW 50011, 'No se puede eliminar: existen registros asociados en la tabla usuarios.', 1;

    DELETE FROM dbo.roles WHERE id_rol = @id_rol;

    SELECT 'Registro eliminado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_roles_consultar
    @id_rol INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.roles WHERE id_rol = @id_rol)
        THROW 50010, 'No se encontró el registro solicitado.', 1;

    SELECT id_rol, nombre_rol, descripcion
    FROM dbo.roles
    WHERE id_rol = @id_rol;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_roles_listar
    @buscar VARCHAR(150) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT id_rol, nombre_rol, descripcion
    FROM dbo.roles
    WHERE (@buscar IS NULL OR nombre_rol LIKE '%' + @buscar + '%' OR descripcion LIKE '%' + @buscar + '%')
    ORDER BY id_rol;
END;
GO

-- =====================================================
-- 2. TABLA: usuarios
-- =====================================================

CREATE OR ALTER PROCEDURE dbo.usp_usuarios_registrar
    @nombre_completo VARCHAR(150),
    @correo VARCHAR(150),
    @contrasena_hash VARCHAR(255),
    @id_rol INT,
    @estado VARCHAR(20) = NULL,
    @intentos_fallidos INT = NULL,
    @bloqueado_hasta DATETIME2 = NULL,
    @fecha_creacion DATETIME2 = NULL,
    @ultimo_acceso DATETIME2 = NULL,
    @id_usuario INT = NULL OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF LTRIM(RTRIM(ISNULL(@nombre_completo, ''))) = ''
        THROW 50001, 'El campo nombre_completo es obligatorio.', 1;

    IF LTRIM(RTRIM(ISNULL(@correo, ''))) = ''
        THROW 50001, 'El campo correo es obligatorio.', 1;

    IF LTRIM(RTRIM(ISNULL(@contrasena_hash, ''))) = ''
        THROW 50001, 'El campo contrasena_hash es obligatorio.', 1;

    IF @id_rol IS NULL
        THROW 50001, 'El campo id_rol es obligatorio.', 1;

    IF @id_rol IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.roles WHERE id_rol = @id_rol)
        THROW 50004, 'El valor de id_rol no existe en la tabla roles.', 1;

    IF @estado IS NOT NULL AND @estado NOT IN ('activo', 'bloqueado', 'inactivo')
        THROW 50002, 'El valor de estado no es válido. Valores permitidos: activo, bloqueado, inactivo.', 1;

    IF @intentos_fallidos IS NOT NULL AND @intentos_fallidos < 0
        THROW 50005, 'El campo intentos_fallidos no puede ser negativo.', 1;

    IF EXISTS (SELECT 1 FROM dbo.usuarios WHERE correo = @correo)
        THROW 50003, 'Ya existe un registro con ese valor de correo.', 1;

    INSERT INTO dbo.usuarios (nombre_completo, correo, contrasena_hash, id_rol, estado, intentos_fallidos, bloqueado_hasta, fecha_creacion, ultimo_acceso)
    VALUES (@nombre_completo, @correo, @contrasena_hash, @id_rol, ISNULL(@estado, 'activo'), ISNULL(@intentos_fallidos, 0), @bloqueado_hasta, ISNULL(@fecha_creacion, SYSDATETIME()), @ultimo_acceso);

    SET @id_usuario = SCOPE_IDENTITY();
    SELECT @id_usuario AS id_usuario, 'Registro creado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_usuarios_actualizar
    @id_usuario INT,
    @nombre_completo VARCHAR(150) = NULL,
    @correo VARCHAR(150) = NULL,
    @contrasena_hash VARCHAR(255) = NULL,
    @id_rol INT = NULL,
    @estado VARCHAR(20) = NULL,
    @intentos_fallidos INT = NULL,
    @bloqueado_hasta DATETIME2 = NULL,
    @fecha_creacion DATETIME2 = NULL,
    @ultimo_acceso DATETIME2 = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.usuarios WHERE id_usuario = @id_usuario)
        THROW 50010, 'El registro que intenta actualizar no existe.', 1;

    IF @nombre_completo IS NOT NULL AND LTRIM(RTRIM(@nombre_completo)) = ''
        THROW 50001, 'El campo nombre_completo no puede quedar vacío.', 1;

    IF @correo IS NOT NULL AND LTRIM(RTRIM(@correo)) = ''
        THROW 50001, 'El campo correo no puede quedar vacío.', 1;

    IF @contrasena_hash IS NOT NULL AND LTRIM(RTRIM(@contrasena_hash)) = ''
        THROW 50001, 'El campo contrasena_hash no puede quedar vacío.', 1;

    IF @id_rol IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.roles WHERE id_rol = @id_rol)
        THROW 50004, 'El valor de id_rol no existe en la tabla roles.', 1;

    IF @estado IS NOT NULL AND @estado NOT IN ('activo', 'bloqueado', 'inactivo')
        THROW 50002, 'El valor de estado no es válido. Valores permitidos: activo, bloqueado, inactivo.', 1;

    IF @intentos_fallidos IS NOT NULL AND @intentos_fallidos < 0
        THROW 50005, 'El campo intentos_fallidos no puede ser negativo.', 1;

    IF @correo IS NOT NULL AND EXISTS (SELECT 1 FROM dbo.usuarios WHERE correo = @correo AND NOT (id_usuario = @id_usuario))
        THROW 50003, 'Ya existe un registro con ese valor de correo.', 1;

    UPDATE dbo.usuarios
    SET nombre_completo = ISNULL(@nombre_completo, nombre_completo),
        correo = ISNULL(@correo, correo),
        contrasena_hash = ISNULL(@contrasena_hash, contrasena_hash),
        id_rol = ISNULL(@id_rol, id_rol),
        estado = ISNULL(@estado, estado),
        intentos_fallidos = ISNULL(@intentos_fallidos, intentos_fallidos),
        bloqueado_hasta = ISNULL(@bloqueado_hasta, bloqueado_hasta),
        fecha_creacion = ISNULL(@fecha_creacion, fecha_creacion),
        ultimo_acceso = ISNULL(@ultimo_acceso, ultimo_acceso)
    WHERE id_usuario = @id_usuario;

    SELECT 'Registro actualizado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_usuarios_eliminar
    @id_usuario INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.usuarios WHERE id_usuario = @id_usuario)
        THROW 50010, 'El registro que intenta eliminar no existe.', 1;

    IF EXISTS (SELECT 1 FROM dbo.tokens_recuperacion WHERE id_usuario = @id_usuario)
        THROW 50011, 'No se puede eliminar: existen registros asociados en la tabla tokens_recuperacion.', 1;

    IF EXISTS (SELECT 1 FROM dbo.log_auditoria WHERE id_usuario = @id_usuario)
        THROW 50011, 'No se puede eliminar: existen registros asociados en la tabla log_auditoria.', 1;

    IF EXISTS (SELECT 1 FROM dbo.entradas_inventario WHERE id_usuario = @id_usuario)
        THROW 50011, 'No se puede eliminar: existen registros asociados en la tabla entradas_inventario.', 1;

    IF EXISTS (SELECT 1 FROM dbo.cotizaciones WHERE id_usuario = @id_usuario)
        THROW 50011, 'No se puede eliminar: existen registros asociados en la tabla cotizaciones.', 1;

    IF EXISTS (SELECT 1 FROM dbo.pedidos WHERE aprobado_por = @id_usuario)
        THROW 50011, 'No se puede eliminar: existen registros asociados en la tabla pedidos.', 1;

    IF EXISTS (SELECT 1 FROM dbo.despachos WHERE id_usuario = @id_usuario)
        THROW 50011, 'No se puede eliminar: existen registros asociados en la tabla despachos.', 1;

    IF EXISTS (SELECT 1 FROM dbo.documentos_proveedores WHERE id_usuario = @id_usuario)
        THROW 50011, 'No se puede eliminar: existen registros asociados en la tabla documentos_proveedores.', 1;

    IF EXISTS (SELECT 1 FROM dbo.notificaciones WHERE id_usuario = @id_usuario)
        THROW 50011, 'No se puede eliminar: existen registros asociados en la tabla notificaciones.', 1;

    DELETE FROM dbo.usuarios WHERE id_usuario = @id_usuario;

    SELECT 'Registro eliminado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_usuarios_consultar
    @id_usuario INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.usuarios WHERE id_usuario = @id_usuario)
        THROW 50010, 'No se encontró el registro solicitado.', 1;

    SELECT id_usuario, nombre_completo, correo, id_rol, estado, intentos_fallidos, bloqueado_hasta, fecha_creacion, ultimo_acceso
    FROM dbo.usuarios
    WHERE id_usuario = @id_usuario;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_usuarios_listar
    @id_rol INT = NULL,
    @estado VARCHAR(20) = NULL,
    @buscar VARCHAR(150) = NULL,
    @fecha_desde DATE = NULL,
    @fecha_hasta DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT id_usuario, nombre_completo, correo, id_rol, estado, intentos_fallidos, bloqueado_hasta, fecha_creacion, ultimo_acceso
    FROM dbo.usuarios
    WHERE (@id_rol IS NULL OR id_rol = @id_rol)
      AND (@estado IS NULL OR estado = @estado)
      AND (@buscar IS NULL OR nombre_completo LIKE '%' + @buscar + '%' OR correo LIKE '%' + @buscar + '%')
      AND (@fecha_desde IS NULL OR fecha_creacion >= @fecha_desde)
      AND (@fecha_hasta IS NULL OR fecha_creacion < DATEADD(DAY, 1, @fecha_hasta))
    ORDER BY id_usuario;
END;
GO

-- =====================================================
-- 3. TABLA: permisos
-- =====================================================

CREATE OR ALTER PROCEDURE dbo.usp_permisos_registrar
    @modulo VARCHAR(50),
    @accion VARCHAR(20),
    @id_permiso INT = NULL OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF LTRIM(RTRIM(ISNULL(@modulo, ''))) = ''
        THROW 50001, 'El campo modulo es obligatorio.', 1;

    IF LTRIM(RTRIM(ISNULL(@accion, ''))) = ''
        THROW 50001, 'El campo accion es obligatorio.', 1;

    IF @accion IS NOT NULL AND @accion NOT IN ('leer', 'escribir', 'eliminar')
        THROW 50002, 'El valor de accion no es válido. Valores permitidos: leer, escribir, eliminar.', 1;

    IF EXISTS (SELECT 1 FROM dbo.permisos WHERE modulo = @modulo AND accion = @accion)
        THROW 50003, 'Ya existe un registro con esa combinación de modulo y accion.', 1;

    INSERT INTO dbo.permisos (modulo, accion)
    VALUES (@modulo, @accion);

    SET @id_permiso = SCOPE_IDENTITY();
    SELECT @id_permiso AS id_permiso, 'Registro creado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_permisos_actualizar
    @id_permiso INT,
    @modulo VARCHAR(50) = NULL,
    @accion VARCHAR(20) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.permisos WHERE id_permiso = @id_permiso)
        THROW 50010, 'El registro que intenta actualizar no existe.', 1;

    IF @modulo IS NOT NULL AND LTRIM(RTRIM(@modulo)) = ''
        THROW 50001, 'El campo modulo no puede quedar vacío.', 1;

    IF @accion IS NOT NULL AND @accion NOT IN ('leer', 'escribir', 'eliminar')
        THROW 50002, 'El valor de accion no es válido. Valores permitidos: leer, escribir, eliminar.', 1;

    IF (@modulo IS NOT NULL OR @accion IS NOT NULL) AND EXISTS (SELECT 1 FROM dbo.permisos x WHERE x.modulo = ISNULL(@modulo, (SELECT modulo FROM dbo.permisos WHERE id_permiso = @id_permiso)) AND x.accion = ISNULL(@accion, (SELECT accion FROM dbo.permisos WHERE id_permiso = @id_permiso)) AND NOT (x.id_permiso = @id_permiso))
        THROW 50003, 'Ya existe un registro con esa combinación de modulo y accion.', 1;

    UPDATE dbo.permisos
    SET modulo = ISNULL(@modulo, modulo),
        accion = ISNULL(@accion, accion)
    WHERE id_permiso = @id_permiso;

    SELECT 'Registro actualizado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_permisos_eliminar
    @id_permiso INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.permisos WHERE id_permiso = @id_permiso)
        THROW 50010, 'El registro que intenta eliminar no existe.', 1;

    DELETE FROM dbo.permisos WHERE id_permiso = @id_permiso;

    SELECT 'Registro eliminado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_permisos_consultar
    @id_permiso INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.permisos WHERE id_permiso = @id_permiso)
        THROW 50010, 'No se encontró el registro solicitado.', 1;

    SELECT id_permiso, modulo, accion
    FROM dbo.permisos
    WHERE id_permiso = @id_permiso;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_permisos_listar
    @accion VARCHAR(20) = NULL,
    @buscar VARCHAR(150) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT id_permiso, modulo, accion
    FROM dbo.permisos
    WHERE (@accion IS NULL OR accion = @accion)
      AND (@buscar IS NULL OR modulo LIKE '%' + @buscar + '%')
    ORDER BY id_permiso;
END;
GO

-- =====================================================
-- 4. TABLA: rol_permisos
-- =====================================================

CREATE OR ALTER PROCEDURE dbo.usp_rol_permisos_registrar
    @id_rol INT,
    @id_permiso INT,
    @activo BIT = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF @id_rol IS NULL
        THROW 50001, 'El campo id_rol es obligatorio.', 1;

    IF @id_rol IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.roles WHERE id_rol = @id_rol)
        THROW 50004, 'El valor de id_rol no existe en la tabla roles.', 1;

    IF @id_permiso IS NULL
        THROW 50001, 'El campo id_permiso es obligatorio.', 1;

    IF @id_permiso IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.permisos WHERE id_permiso = @id_permiso)
        THROW 50004, 'El valor de id_permiso no existe en la tabla permisos.', 1;

    IF EXISTS (SELECT 1 FROM dbo.rol_permisos WHERE id_rol = @id_rol AND id_permiso = @id_permiso)
        THROW 50003, 'Ya existe un registro con esa combinación de id_rol y id_permiso.', 1;

    INSERT INTO dbo.rol_permisos (id_rol, id_permiso, activo)
    VALUES (@id_rol, @id_permiso, ISNULL(@activo, 1));

    SELECT 'Registro creado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_rol_permisos_actualizar
    @id_rol INT,
    @id_permiso INT,
    @activo BIT = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.rol_permisos WHERE id_rol = @id_rol AND id_permiso = @id_permiso)
        THROW 50010, 'El registro que intenta actualizar no existe.', 1;

    UPDATE dbo.rol_permisos
    SET activo = ISNULL(@activo, activo)
    WHERE id_rol = @id_rol AND id_permiso = @id_permiso;

    SELECT 'Registro actualizado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_rol_permisos_eliminar
    @id_rol INT,
    @id_permiso INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.rol_permisos WHERE id_rol = @id_rol AND id_permiso = @id_permiso)
        THROW 50010, 'El registro que intenta eliminar no existe.', 1;

    DELETE FROM dbo.rol_permisos WHERE id_rol = @id_rol AND id_permiso = @id_permiso;

    SELECT 'Registro eliminado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_rol_permisos_consultar
    @id_rol INT,
    @id_permiso INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.rol_permisos WHERE id_rol = @id_rol AND id_permiso = @id_permiso)
        THROW 50010, 'No se encontró el registro solicitado.', 1;

    SELECT id_rol, id_permiso, activo
    FROM dbo.rol_permisos
    WHERE id_rol = @id_rol AND id_permiso = @id_permiso;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_rol_permisos_listar
    @id_rol INT = NULL,
    @id_permiso INT = NULL,
    @activo BIT = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT id_rol, id_permiso, activo
    FROM dbo.rol_permisos
    WHERE (@id_rol IS NULL OR id_rol = @id_rol)
      AND (@id_permiso IS NULL OR id_permiso = @id_permiso)
      AND (@activo IS NULL OR activo = @activo)
    ORDER BY id_rol, id_permiso;
END;
GO

-- =====================================================
-- 5. TABLA: tokens_recuperacion
-- =====================================================

CREATE OR ALTER PROCEDURE dbo.usp_tokens_recuperacion_registrar
    @id_usuario INT,
    @token VARCHAR(255),
    @fecha_expiracion DATETIME2,
    @usado BIT = NULL,
    @fecha_creacion DATETIME2 = NULL,
    @id_token INT = NULL OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF @id_usuario IS NULL
        THROW 50001, 'El campo id_usuario es obligatorio.', 1;

    IF @id_usuario IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.usuarios WHERE id_usuario = @id_usuario)
        THROW 50004, 'El valor de id_usuario no existe en la tabla usuarios.', 1;

    IF LTRIM(RTRIM(ISNULL(@token, ''))) = ''
        THROW 50001, 'El campo token es obligatorio.', 1;

    IF @fecha_expiracion IS NULL
        THROW 50001, 'El campo fecha_expiracion es obligatorio.', 1;

    IF EXISTS (SELECT 1 FROM dbo.tokens_recuperacion WHERE token = @token)
        THROW 50003, 'Ya existe un registro con ese valor de token.', 1;

    INSERT INTO dbo.tokens_recuperacion (id_usuario, token, fecha_expiracion, usado, fecha_creacion)
    VALUES (@id_usuario, @token, @fecha_expiracion, ISNULL(@usado, 0), ISNULL(@fecha_creacion, SYSDATETIME()));

    SET @id_token = SCOPE_IDENTITY();
    SELECT @id_token AS id_token, 'Registro creado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_tokens_recuperacion_actualizar
    @id_token INT,
    @id_usuario INT = NULL,
    @token VARCHAR(255) = NULL,
    @fecha_expiracion DATETIME2 = NULL,
    @usado BIT = NULL,
    @fecha_creacion DATETIME2 = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.tokens_recuperacion WHERE id_token = @id_token)
        THROW 50010, 'El registro que intenta actualizar no existe.', 1;

    IF @id_usuario IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.usuarios WHERE id_usuario = @id_usuario)
        THROW 50004, 'El valor de id_usuario no existe en la tabla usuarios.', 1;

    IF @token IS NOT NULL AND LTRIM(RTRIM(@token)) = ''
        THROW 50001, 'El campo token no puede quedar vacío.', 1;

    IF @token IS NOT NULL AND EXISTS (SELECT 1 FROM dbo.tokens_recuperacion WHERE token = @token AND NOT (id_token = @id_token))
        THROW 50003, 'Ya existe un registro con ese valor de token.', 1;

    UPDATE dbo.tokens_recuperacion
    SET id_usuario = ISNULL(@id_usuario, id_usuario),
        token = ISNULL(@token, token),
        fecha_expiracion = ISNULL(@fecha_expiracion, fecha_expiracion),
        usado = ISNULL(@usado, usado),
        fecha_creacion = ISNULL(@fecha_creacion, fecha_creacion)
    WHERE id_token = @id_token;

    SELECT 'Registro actualizado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_tokens_recuperacion_eliminar
    @id_token INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.tokens_recuperacion WHERE id_token = @id_token)
        THROW 50010, 'El registro que intenta eliminar no existe.', 1;

    DELETE FROM dbo.tokens_recuperacion WHERE id_token = @id_token;

    SELECT 'Registro eliminado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_tokens_recuperacion_consultar
    @id_token INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.tokens_recuperacion WHERE id_token = @id_token)
        THROW 50010, 'No se encontró el registro solicitado.', 1;

    SELECT id_token, id_usuario, token, fecha_expiracion, usado, fecha_creacion
    FROM dbo.tokens_recuperacion
    WHERE id_token = @id_token;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_tokens_recuperacion_listar
    @id_usuario INT = NULL,
    @usado BIT = NULL,
    @buscar VARCHAR(150) = NULL,
    @fecha_desde DATE = NULL,
    @fecha_hasta DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT id_token, id_usuario, token, fecha_expiracion, usado, fecha_creacion
    FROM dbo.tokens_recuperacion
    WHERE (@id_usuario IS NULL OR id_usuario = @id_usuario)
      AND (@usado IS NULL OR usado = @usado)
      AND (@buscar IS NULL OR token LIKE '%' + @buscar + '%')
      AND (@fecha_desde IS NULL OR fecha_creacion >= @fecha_desde)
      AND (@fecha_hasta IS NULL OR fecha_creacion < DATEADD(DAY, 1, @fecha_hasta))
    ORDER BY fecha_creacion DESC;
END;
GO

-- =====================================================
-- 6. TABLA: log_auditoria
-- =====================================================

CREATE OR ALTER PROCEDURE dbo.usp_log_auditoria_registrar
    @accion VARCHAR(100),
    @id_usuario INT = NULL,
    @tabla_afectada VARCHAR(100) = NULL,
    @id_registro_afectado INT = NULL,
    @detalle NVARCHAR(MAX) = NULL,
    @ip_origen VARCHAR(45) = NULL,
    @fecha DATETIME2 = NULL,
    @id_log INT = NULL OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF @id_usuario IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.usuarios WHERE id_usuario = @id_usuario)
        THROW 50004, 'El valor de id_usuario no existe en la tabla usuarios.', 1;

    IF LTRIM(RTRIM(ISNULL(@accion, ''))) = ''
        THROW 50001, 'El campo accion es obligatorio.', 1;

    INSERT INTO dbo.log_auditoria (id_usuario, accion, tabla_afectada, id_registro_afectado, detalle, ip_origen, fecha)
    VALUES (@id_usuario, @accion, @tabla_afectada, @id_registro_afectado, @detalle, @ip_origen, ISNULL(@fecha, SYSDATETIME()));

    SET @id_log = SCOPE_IDENTITY();
    SELECT @id_log AS id_log, 'Registro creado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_log_auditoria_actualizar
    @id_log INT,
    @id_usuario INT = NULL,
    @accion VARCHAR(100) = NULL,
    @tabla_afectada VARCHAR(100) = NULL,
    @id_registro_afectado INT = NULL,
    @detalle NVARCHAR(MAX) = NULL,
    @ip_origen VARCHAR(45) = NULL,
    @fecha DATETIME2 = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.log_auditoria WHERE id_log = @id_log)
        THROW 50010, 'El registro que intenta actualizar no existe.', 1;

    IF @id_usuario IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.usuarios WHERE id_usuario = @id_usuario)
        THROW 50004, 'El valor de id_usuario no existe en la tabla usuarios.', 1;

    IF @accion IS NOT NULL AND LTRIM(RTRIM(@accion)) = ''
        THROW 50001, 'El campo accion no puede quedar vacío.', 1;

    UPDATE dbo.log_auditoria
    SET id_usuario = ISNULL(@id_usuario, id_usuario),
        accion = ISNULL(@accion, accion),
        tabla_afectada = ISNULL(@tabla_afectada, tabla_afectada),
        id_registro_afectado = ISNULL(@id_registro_afectado, id_registro_afectado),
        detalle = ISNULL(@detalle, detalle),
        ip_origen = ISNULL(@ip_origen, ip_origen),
        fecha = ISNULL(@fecha, fecha)
    WHERE id_log = @id_log;

    SELECT 'Registro actualizado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_log_auditoria_eliminar
    @id_log INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.log_auditoria WHERE id_log = @id_log)
        THROW 50010, 'El registro que intenta eliminar no existe.', 1;

    DELETE FROM dbo.log_auditoria WHERE id_log = @id_log;

    SELECT 'Registro eliminado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_log_auditoria_consultar
    @id_log INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.log_auditoria WHERE id_log = @id_log)
        THROW 50010, 'No se encontró el registro solicitado.', 1;

    SELECT id_log, id_usuario, accion, tabla_afectada, id_registro_afectado, detalle, ip_origen, fecha
    FROM dbo.log_auditoria
    WHERE id_log = @id_log;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_log_auditoria_listar
    @id_usuario INT = NULL,
    @buscar VARCHAR(150) = NULL,
    @fecha_desde DATE = NULL,
    @fecha_hasta DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT id_log, id_usuario, accion, tabla_afectada, id_registro_afectado, ip_origen, fecha
    FROM dbo.log_auditoria
    WHERE (@id_usuario IS NULL OR id_usuario = @id_usuario)
      AND (@buscar IS NULL OR accion LIKE '%' + @buscar + '%' OR tabla_afectada LIKE '%' + @buscar + '%' OR ip_origen LIKE '%' + @buscar + '%')
      AND (@fecha_desde IS NULL OR fecha >= @fecha_desde)
      AND (@fecha_hasta IS NULL OR fecha < DATEADD(DAY, 1, @fecha_hasta))
    ORDER BY fecha DESC;
END;
GO

-- =====================================================
-- 7. TABLA: listas_precios
-- =====================================================

CREATE OR ALTER PROCEDURE dbo.usp_listas_precios_registrar
    @nombre VARCHAR(50),
    @id_lista INT = NULL OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF LTRIM(RTRIM(ISNULL(@nombre, ''))) = ''
        THROW 50001, 'El campo nombre es obligatorio.', 1;

    IF EXISTS (SELECT 1 FROM dbo.listas_precios WHERE nombre = @nombre)
        THROW 50003, 'Ya existe un registro con ese valor de nombre.', 1;

    INSERT INTO dbo.listas_precios (nombre)
    VALUES (@nombre);

    SET @id_lista = SCOPE_IDENTITY();
    SELECT @id_lista AS id_lista, 'Registro creado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_listas_precios_actualizar
    @id_lista INT,
    @nombre VARCHAR(50) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.listas_precios WHERE id_lista = @id_lista)
        THROW 50010, 'El registro que intenta actualizar no existe.', 1;

    IF @nombre IS NOT NULL AND LTRIM(RTRIM(@nombre)) = ''
        THROW 50001, 'El campo nombre no puede quedar vacío.', 1;

    IF @nombre IS NOT NULL AND EXISTS (SELECT 1 FROM dbo.listas_precios WHERE nombre = @nombre AND NOT (id_lista = @id_lista))
        THROW 50003, 'Ya existe un registro con ese valor de nombre.', 1;

    UPDATE dbo.listas_precios
    SET nombre = ISNULL(@nombre, nombre)
    WHERE id_lista = @id_lista;

    SELECT 'Registro actualizado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_listas_precios_eliminar
    @id_lista INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.listas_precios WHERE id_lista = @id_lista)
        THROW 50010, 'El registro que intenta eliminar no existe.', 1;

    DELETE FROM dbo.listas_precios WHERE id_lista = @id_lista;

    SELECT 'Registro eliminado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_listas_precios_consultar
    @id_lista INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.listas_precios WHERE id_lista = @id_lista)
        THROW 50010, 'No se encontró el registro solicitado.', 1;

    SELECT id_lista, nombre
    FROM dbo.listas_precios
    WHERE id_lista = @id_lista;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_listas_precios_listar
    @buscar VARCHAR(150) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT id_lista, nombre
    FROM dbo.listas_precios
    WHERE (@buscar IS NULL OR nombre LIKE '%' + @buscar + '%')
    ORDER BY id_lista;
END;
GO

-- =====================================================
-- 8. TABLA: productos
-- =====================================================

CREATE OR ALTER PROCEDURE dbo.usp_productos_registrar
    @referencia VARCHAR(30),
    @nombre VARCHAR(150),
    @unidad_medida VARCHAR(20),
    @precio_base DECIMAL(12,2),
    @descripcion NVARCHAR(MAX) = NULL,
    @ficha_tecnica_url VARCHAR(255) = NULL,
    @es_quimico BIT = NULL,
    @stock_minimo INT = NULL,
    @stock_actual INT = NULL,
    @activo BIT = NULL,
    @id_producto INT = NULL OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF LTRIM(RTRIM(ISNULL(@referencia, ''))) = ''
        THROW 50001, 'El campo referencia es obligatorio.', 1;

    IF LTRIM(RTRIM(ISNULL(@nombre, ''))) = ''
        THROW 50001, 'El campo nombre es obligatorio.', 1;

    IF LTRIM(RTRIM(ISNULL(@unidad_medida, ''))) = ''
        THROW 50001, 'El campo unidad_medida es obligatorio.', 1;

    IF @precio_base IS NULL
        THROW 50001, 'El campo precio_base es obligatorio.', 1;

    IF @precio_base IS NOT NULL AND @precio_base < 0
        THROW 50005, 'El campo precio_base no puede ser negativo.', 1;

    IF @stock_minimo IS NOT NULL AND @stock_minimo < 0
        THROW 50005, 'El campo stock_minimo no puede ser negativo.', 1;

    IF @stock_actual IS NOT NULL AND @stock_actual < 0
        THROW 50005, 'El campo stock_actual no puede ser negativo.', 1;

    IF EXISTS (SELECT 1 FROM dbo.productos WHERE referencia = @referencia)
        THROW 50003, 'Ya existe un registro con ese valor de referencia.', 1;

    INSERT INTO dbo.productos (referencia, nombre, descripcion, unidad_medida, precio_base, ficha_tecnica_url, es_quimico, stock_minimo, stock_actual, activo)
    VALUES (@referencia, @nombre, @descripcion, @unidad_medida, @precio_base, @ficha_tecnica_url, ISNULL(@es_quimico, 0), ISNULL(@stock_minimo, 0), ISNULL(@stock_actual, 0), ISNULL(@activo, 1));

    SET @id_producto = SCOPE_IDENTITY();
    SELECT @id_producto AS id_producto, 'Registro creado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_productos_actualizar
    @id_producto INT,
    @referencia VARCHAR(30) = NULL,
    @nombre VARCHAR(150) = NULL,
    @descripcion NVARCHAR(MAX) = NULL,
    @unidad_medida VARCHAR(20) = NULL,
    @precio_base DECIMAL(12,2) = NULL,
    @ficha_tecnica_url VARCHAR(255) = NULL,
    @es_quimico BIT = NULL,
    @stock_minimo INT = NULL,
    @stock_actual INT = NULL,
    @activo BIT = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.productos WHERE id_producto = @id_producto)
        THROW 50010, 'El registro que intenta actualizar no existe.', 1;

    IF @referencia IS NOT NULL AND LTRIM(RTRIM(@referencia)) = ''
        THROW 50001, 'El campo referencia no puede quedar vacío.', 1;

    IF @nombre IS NOT NULL AND LTRIM(RTRIM(@nombre)) = ''
        THROW 50001, 'El campo nombre no puede quedar vacío.', 1;

    IF @unidad_medida IS NOT NULL AND LTRIM(RTRIM(@unidad_medida)) = ''
        THROW 50001, 'El campo unidad_medida no puede quedar vacío.', 1;

    IF @precio_base IS NOT NULL AND @precio_base < 0
        THROW 50005, 'El campo precio_base no puede ser negativo.', 1;

    IF @stock_minimo IS NOT NULL AND @stock_minimo < 0
        THROW 50005, 'El campo stock_minimo no puede ser negativo.', 1;

    IF @stock_actual IS NOT NULL AND @stock_actual < 0
        THROW 50005, 'El campo stock_actual no puede ser negativo.', 1;

    IF @referencia IS NOT NULL AND EXISTS (SELECT 1 FROM dbo.productos WHERE referencia = @referencia AND NOT (id_producto = @id_producto))
        THROW 50003, 'Ya existe un registro con ese valor de referencia.', 1;

    UPDATE dbo.productos
    SET referencia = ISNULL(@referencia, referencia),
        nombre = ISNULL(@nombre, nombre),
        descripcion = ISNULL(@descripcion, descripcion),
        unidad_medida = ISNULL(@unidad_medida, unidad_medida),
        precio_base = ISNULL(@precio_base, precio_base),
        ficha_tecnica_url = ISNULL(@ficha_tecnica_url, ficha_tecnica_url),
        es_quimico = ISNULL(@es_quimico, es_quimico),
        stock_minimo = ISNULL(@stock_minimo, stock_minimo),
        stock_actual = ISNULL(@stock_actual, stock_actual),
        activo = ISNULL(@activo, activo)
    WHERE id_producto = @id_producto;

    SELECT 'Registro actualizado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_productos_eliminar
    @id_producto INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.productos WHERE id_producto = @id_producto)
        THROW 50010, 'El registro que intenta eliminar no existe.', 1;

    IF EXISTS (SELECT 1 FROM dbo.entrada_detalle WHERE id_producto = @id_producto)
        THROW 50011, 'No se puede eliminar: existen registros asociados en la tabla entrada_detalle.', 1;

    IF EXISTS (SELECT 1 FROM dbo.movimientos_inventario WHERE id_producto = @id_producto)
        THROW 50011, 'No se puede eliminar: existen registros asociados en la tabla movimientos_inventario.', 1;

    IF EXISTS (SELECT 1 FROM dbo.cotizacion_detalle WHERE id_producto = @id_producto)
        THROW 50011, 'No se puede eliminar: existen registros asociados en la tabla cotizacion_detalle.', 1;

    IF EXISTS (SELECT 1 FROM dbo.pedido_detalle WHERE id_producto = @id_producto)
        THROW 50011, 'No se puede eliminar: existen registros asociados en la tabla pedido_detalle.', 1;

    DELETE FROM dbo.productos WHERE id_producto = @id_producto;

    SELECT 'Registro eliminado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_productos_consultar
    @id_producto INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.productos WHERE id_producto = @id_producto)
        THROW 50010, 'No se encontró el registro solicitado.', 1;

    SELECT id_producto, referencia, nombre, descripcion, unidad_medida, precio_base, ficha_tecnica_url, es_quimico, stock_minimo, stock_actual, activo
    FROM dbo.productos
    WHERE id_producto = @id_producto;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_productos_listar
    @es_quimico BIT = NULL,
    @activo BIT = NULL,
    @buscar VARCHAR(150) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT id_producto, referencia, nombre, unidad_medida, precio_base, ficha_tecnica_url, es_quimico, stock_minimo, stock_actual, activo
    FROM dbo.productos
    WHERE (@es_quimico IS NULL OR es_quimico = @es_quimico)
      AND (@activo IS NULL OR activo = @activo)
      AND (@buscar IS NULL OR referencia LIKE '%' + @buscar + '%' OR nombre LIKE '%' + @buscar + '%' OR unidad_medida LIKE '%' + @buscar + '%' OR ficha_tecnica_url LIKE '%' + @buscar + '%')
    ORDER BY id_producto;
END;
GO

-- =====================================================
-- 9. TABLA: producto_precios
-- =====================================================

CREATE OR ALTER PROCEDURE dbo.usp_producto_precios_registrar
    @id_producto INT,
    @id_lista INT,
    @precio DECIMAL(12,2)
AS
BEGIN
    SET NOCOUNT ON;

    IF @id_producto IS NULL
        THROW 50001, 'El campo id_producto es obligatorio.', 1;

    IF @id_producto IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.productos WHERE id_producto = @id_producto)
        THROW 50004, 'El valor de id_producto no existe en la tabla productos.', 1;

    IF @id_lista IS NULL
        THROW 50001, 'El campo id_lista es obligatorio.', 1;

    IF @id_lista IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.listas_precios WHERE id_lista = @id_lista)
        THROW 50004, 'El valor de id_lista no existe en la tabla listas_precios.', 1;

    IF @precio IS NULL
        THROW 50001, 'El campo precio es obligatorio.', 1;

    IF @precio IS NOT NULL AND @precio < 0
        THROW 50005, 'El campo precio no puede ser negativo.', 1;

    IF EXISTS (SELECT 1 FROM dbo.producto_precios WHERE id_producto = @id_producto AND id_lista = @id_lista)
        THROW 50003, 'Ya existe un registro con esa combinación de id_producto y id_lista.', 1;

    INSERT INTO dbo.producto_precios (id_producto, id_lista, precio)
    VALUES (@id_producto, @id_lista, @precio);

    SELECT 'Registro creado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_producto_precios_actualizar
    @id_producto INT,
    @id_lista INT,
    @precio DECIMAL(12,2) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.producto_precios WHERE id_producto = @id_producto AND id_lista = @id_lista)
        THROW 50010, 'El registro que intenta actualizar no existe.', 1;

    IF @precio IS NOT NULL AND @precio < 0
        THROW 50005, 'El campo precio no puede ser negativo.', 1;

    UPDATE dbo.producto_precios
    SET precio = ISNULL(@precio, precio)
    WHERE id_producto = @id_producto AND id_lista = @id_lista;

    SELECT 'Registro actualizado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_producto_precios_eliminar
    @id_producto INT,
    @id_lista INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.producto_precios WHERE id_producto = @id_producto AND id_lista = @id_lista)
        THROW 50010, 'El registro que intenta eliminar no existe.', 1;

    DELETE FROM dbo.producto_precios WHERE id_producto = @id_producto AND id_lista = @id_lista;

    SELECT 'Registro eliminado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_producto_precios_consultar
    @id_producto INT,
    @id_lista INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.producto_precios WHERE id_producto = @id_producto AND id_lista = @id_lista)
        THROW 50010, 'No se encontró el registro solicitado.', 1;

    SELECT id_producto, id_lista, precio
    FROM dbo.producto_precios
    WHERE id_producto = @id_producto AND id_lista = @id_lista;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_producto_precios_listar
    @id_producto INT = NULL,
    @id_lista INT = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT id_producto, id_lista, precio
    FROM dbo.producto_precios
    WHERE (@id_producto IS NULL OR id_producto = @id_producto)
      AND (@id_lista IS NULL OR id_lista = @id_lista)
    ORDER BY id_producto, id_lista;
END;
GO

-- =====================================================
-- 10. TABLA: proveedores
-- =====================================================

CREATE OR ALTER PROCEDURE dbo.usp_proveedores_registrar
    @nombre VARCHAR(150),
    @nit VARCHAR(20),
    @telefono VARCHAR(20) = NULL,
    @direccion VARCHAR(200) = NULL,
    @id_proveedor INT = NULL OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF LTRIM(RTRIM(ISNULL(@nombre, ''))) = ''
        THROW 50001, 'El campo nombre es obligatorio.', 1;

    IF LTRIM(RTRIM(ISNULL(@nit, ''))) = ''
        THROW 50001, 'El campo nit es obligatorio.', 1;

    IF EXISTS (SELECT 1 FROM dbo.proveedores WHERE nit = @nit)
        THROW 50003, 'Ya existe un registro con ese valor de nit.', 1;

    INSERT INTO dbo.proveedores (nombre, nit, telefono, direccion)
    VALUES (@nombre, @nit, @telefono, @direccion);

    SET @id_proveedor = SCOPE_IDENTITY();
    SELECT @id_proveedor AS id_proveedor, 'Registro creado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_proveedores_actualizar
    @id_proveedor INT,
    @nombre VARCHAR(150) = NULL,
    @nit VARCHAR(20) = NULL,
    @telefono VARCHAR(20) = NULL,
    @direccion VARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.proveedores WHERE id_proveedor = @id_proveedor)
        THROW 50010, 'El registro que intenta actualizar no existe.', 1;

    IF @nombre IS NOT NULL AND LTRIM(RTRIM(@nombre)) = ''
        THROW 50001, 'El campo nombre no puede quedar vacío.', 1;

    IF @nit IS NOT NULL AND LTRIM(RTRIM(@nit)) = ''
        THROW 50001, 'El campo nit no puede quedar vacío.', 1;

    IF @nit IS NOT NULL AND EXISTS (SELECT 1 FROM dbo.proveedores WHERE nit = @nit AND NOT (id_proveedor = @id_proveedor))
        THROW 50003, 'Ya existe un registro con ese valor de nit.', 1;

    UPDATE dbo.proveedores
    SET nombre = ISNULL(@nombre, nombre),
        nit = ISNULL(@nit, nit),
        telefono = ISNULL(@telefono, telefono),
        direccion = ISNULL(@direccion, direccion)
    WHERE id_proveedor = @id_proveedor;

    SELECT 'Registro actualizado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_proveedores_eliminar
    @id_proveedor INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.proveedores WHERE id_proveedor = @id_proveedor)
        THROW 50010, 'El registro que intenta eliminar no existe.', 1;

    IF EXISTS (SELECT 1 FROM dbo.entradas_inventario WHERE id_proveedor = @id_proveedor)
        THROW 50011, 'No se puede eliminar: existen registros asociados en la tabla entradas_inventario.', 1;

    DELETE FROM dbo.proveedores WHERE id_proveedor = @id_proveedor;

    SELECT 'Registro eliminado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_proveedores_consultar
    @id_proveedor INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.proveedores WHERE id_proveedor = @id_proveedor)
        THROW 50010, 'No se encontró el registro solicitado.', 1;

    SELECT id_proveedor, nombre, nit, telefono, direccion
    FROM dbo.proveedores
    WHERE id_proveedor = @id_proveedor;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_proveedores_listar
    @buscar VARCHAR(150) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT id_proveedor, nombre, nit, telefono, direccion
    FROM dbo.proveedores
    WHERE (@buscar IS NULL OR nombre LIKE '%' + @buscar + '%' OR nit LIKE '%' + @buscar + '%' OR telefono LIKE '%' + @buscar + '%' OR direccion LIKE '%' + @buscar + '%')
    ORDER BY id_proveedor;
END;
GO

-- =====================================================
-- 11. TABLA: entradas_inventario
-- =====================================================

CREATE OR ALTER PROCEDURE dbo.usp_entradas_inventario_registrar
    @id_proveedor INT,
    @numero_factura VARCHAR(50),
    @id_usuario INT,
    @fecha DATETIME2 = NULL,
    @documento_url VARCHAR(255) = NULL,
    @id_entrada INT = NULL OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF @id_proveedor IS NULL
        THROW 50001, 'El campo id_proveedor es obligatorio.', 1;

    IF @id_proveedor IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.proveedores WHERE id_proveedor = @id_proveedor)
        THROW 50004, 'El valor de id_proveedor no existe en la tabla proveedores.', 1;

    IF LTRIM(RTRIM(ISNULL(@numero_factura, ''))) = ''
        THROW 50001, 'El campo numero_factura es obligatorio.', 1;

    IF @id_usuario IS NULL
        THROW 50001, 'El campo id_usuario es obligatorio.', 1;

    IF @id_usuario IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.usuarios WHERE id_usuario = @id_usuario)
        THROW 50004, 'El valor de id_usuario no existe en la tabla usuarios.', 1;

    INSERT INTO dbo.entradas_inventario (id_proveedor, numero_factura, id_usuario, fecha, documento_url)
    VALUES (@id_proveedor, @numero_factura, @id_usuario, ISNULL(@fecha, SYSDATETIME()), @documento_url);

    SET @id_entrada = SCOPE_IDENTITY();
    SELECT @id_entrada AS id_entrada, 'Registro creado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_entradas_inventario_actualizar
    @id_entrada INT,
    @id_proveedor INT = NULL,
    @numero_factura VARCHAR(50) = NULL,
    @id_usuario INT = NULL,
    @fecha DATETIME2 = NULL,
    @documento_url VARCHAR(255) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.entradas_inventario WHERE id_entrada = @id_entrada)
        THROW 50010, 'El registro que intenta actualizar no existe.', 1;

    IF @id_proveedor IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.proveedores WHERE id_proveedor = @id_proveedor)
        THROW 50004, 'El valor de id_proveedor no existe en la tabla proveedores.', 1;

    IF @numero_factura IS NOT NULL AND LTRIM(RTRIM(@numero_factura)) = ''
        THROW 50001, 'El campo numero_factura no puede quedar vacío.', 1;

    IF @id_usuario IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.usuarios WHERE id_usuario = @id_usuario)
        THROW 50004, 'El valor de id_usuario no existe en la tabla usuarios.', 1;

    UPDATE dbo.entradas_inventario
    SET id_proveedor = ISNULL(@id_proveedor, id_proveedor),
        numero_factura = ISNULL(@numero_factura, numero_factura),
        id_usuario = ISNULL(@id_usuario, id_usuario),
        fecha = ISNULL(@fecha, fecha),
        documento_url = ISNULL(@documento_url, documento_url)
    WHERE id_entrada = @id_entrada;

    SELECT 'Registro actualizado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_entradas_inventario_eliminar
    @id_entrada INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.entradas_inventario WHERE id_entrada = @id_entrada)
        THROW 50010, 'El registro que intenta eliminar no existe.', 1;

    IF EXISTS (SELECT 1 FROM dbo.documentos_proveedores WHERE id_entrada = @id_entrada)
        THROW 50011, 'No se puede eliminar: existen registros asociados en la tabla documentos_proveedores.', 1;

    DELETE FROM dbo.entradas_inventario WHERE id_entrada = @id_entrada;

    SELECT 'Registro eliminado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_entradas_inventario_consultar
    @id_entrada INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.entradas_inventario WHERE id_entrada = @id_entrada)
        THROW 50010, 'No se encontró el registro solicitado.', 1;

    SELECT id_entrada, id_proveedor, numero_factura, id_usuario, fecha, documento_url
    FROM dbo.entradas_inventario
    WHERE id_entrada = @id_entrada;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_entradas_inventario_listar
    @id_proveedor INT = NULL,
    @id_usuario INT = NULL,
    @buscar VARCHAR(150) = NULL,
    @fecha_desde DATE = NULL,
    @fecha_hasta DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT id_entrada, id_proveedor, numero_factura, id_usuario, fecha, documento_url
    FROM dbo.entradas_inventario
    WHERE (@id_proveedor IS NULL OR id_proveedor = @id_proveedor)
      AND (@id_usuario IS NULL OR id_usuario = @id_usuario)
      AND (@buscar IS NULL OR numero_factura LIKE '%' + @buscar + '%' OR documento_url LIKE '%' + @buscar + '%')
      AND (@fecha_desde IS NULL OR fecha >= @fecha_desde)
      AND (@fecha_hasta IS NULL OR fecha < DATEADD(DAY, 1, @fecha_hasta))
    ORDER BY fecha DESC;
END;
GO

-- =====================================================
-- 12. TABLA: entrada_detalle
-- =====================================================

CREATE OR ALTER PROCEDURE dbo.usp_entrada_detalle_registrar
    @id_entrada INT,
    @id_producto INT,
    @cantidad INT,
    @fecha_vencimiento DATE = NULL,
    @id_detalle INT = NULL OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF @id_entrada IS NULL
        THROW 50001, 'El campo id_entrada es obligatorio.', 1;

    IF @id_entrada IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.entradas_inventario WHERE id_entrada = @id_entrada)
        THROW 50004, 'El valor de id_entrada no existe en la tabla entradas_inventario.', 1;

    IF @id_producto IS NULL
        THROW 50001, 'El campo id_producto es obligatorio.', 1;

    IF @id_producto IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.productos WHERE id_producto = @id_producto)
        THROW 50004, 'El valor de id_producto no existe en la tabla productos.', 1;

    IF @cantidad IS NULL
        THROW 50001, 'El campo cantidad es obligatorio.', 1;

    IF @cantidad IS NOT NULL AND @cantidad <= 0
        THROW 50005, 'El campo cantidad debe ser mayor que cero.', 1;

    INSERT INTO dbo.entrada_detalle (id_entrada, id_producto, cantidad, fecha_vencimiento)
    VALUES (@id_entrada, @id_producto, @cantidad, @fecha_vencimiento);

    SET @id_detalle = SCOPE_IDENTITY();
    SELECT @id_detalle AS id_detalle, 'Registro creado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_entrada_detalle_actualizar
    @id_detalle INT,
    @id_entrada INT = NULL,
    @id_producto INT = NULL,
    @cantidad INT = NULL,
    @fecha_vencimiento DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.entrada_detalle WHERE id_detalle = @id_detalle)
        THROW 50010, 'El registro que intenta actualizar no existe.', 1;

    IF @id_entrada IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.entradas_inventario WHERE id_entrada = @id_entrada)
        THROW 50004, 'El valor de id_entrada no existe en la tabla entradas_inventario.', 1;

    IF @id_producto IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.productos WHERE id_producto = @id_producto)
        THROW 50004, 'El valor de id_producto no existe en la tabla productos.', 1;

    IF @cantidad IS NOT NULL AND @cantidad <= 0
        THROW 50005, 'El campo cantidad debe ser mayor que cero.', 1;

    UPDATE dbo.entrada_detalle
    SET id_entrada = ISNULL(@id_entrada, id_entrada),
        id_producto = ISNULL(@id_producto, id_producto),
        cantidad = ISNULL(@cantidad, cantidad),
        fecha_vencimiento = ISNULL(@fecha_vencimiento, fecha_vencimiento)
    WHERE id_detalle = @id_detalle;

    SELECT 'Registro actualizado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_entrada_detalle_eliminar
    @id_detalle INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.entrada_detalle WHERE id_detalle = @id_detalle)
        THROW 50010, 'El registro que intenta eliminar no existe.', 1;

    DELETE FROM dbo.entrada_detalle WHERE id_detalle = @id_detalle;

    SELECT 'Registro eliminado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_entrada_detalle_consultar
    @id_detalle INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.entrada_detalle WHERE id_detalle = @id_detalle)
        THROW 50010, 'No se encontró el registro solicitado.', 1;

    SELECT id_detalle, id_entrada, id_producto, cantidad, fecha_vencimiento
    FROM dbo.entrada_detalle
    WHERE id_detalle = @id_detalle;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_entrada_detalle_listar
    @id_entrada INT = NULL,
    @id_producto INT = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT id_detalle, id_entrada, id_producto, cantidad, fecha_vencimiento
    FROM dbo.entrada_detalle
    WHERE (@id_entrada IS NULL OR id_entrada = @id_entrada)
      AND (@id_producto IS NULL OR id_producto = @id_producto)
    ORDER BY id_detalle;
END;
GO

-- =====================================================
-- 13. TABLA: movimientos_inventario
-- =====================================================

CREATE OR ALTER PROCEDURE dbo.usp_movimientos_inventario_registrar
    @id_producto INT,
    @tipo VARCHAR(10),
    @cantidad INT,
    @fecha DATETIME2 = NULL,
    @referencia_tipo VARCHAR(30) = NULL,
    @referencia_id INT = NULL,
    @id_movimiento INT = NULL OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF @id_producto IS NULL
        THROW 50001, 'El campo id_producto es obligatorio.', 1;

    IF @id_producto IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.productos WHERE id_producto = @id_producto)
        THROW 50004, 'El valor de id_producto no existe en la tabla productos.', 1;

    IF LTRIM(RTRIM(ISNULL(@tipo, ''))) = ''
        THROW 50001, 'El campo tipo es obligatorio.', 1;

    IF @tipo IS NOT NULL AND @tipo NOT IN ('entrada', 'salida')
        THROW 50002, 'El valor de tipo no es válido. Valores permitidos: entrada, salida.', 1;

    IF @cantidad IS NULL
        THROW 50001, 'El campo cantidad es obligatorio.', 1;

    IF @cantidad IS NOT NULL AND @cantidad <= 0
        THROW 50005, 'El campo cantidad debe ser mayor que cero.', 1;

    INSERT INTO dbo.movimientos_inventario (id_producto, tipo, cantidad, fecha, referencia_tipo, referencia_id)
    VALUES (@id_producto, @tipo, @cantidad, ISNULL(@fecha, SYSDATETIME()), @referencia_tipo, @referencia_id);

    SET @id_movimiento = SCOPE_IDENTITY();
    SELECT @id_movimiento AS id_movimiento, 'Registro creado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_movimientos_inventario_actualizar
    @id_movimiento INT,
    @id_producto INT = NULL,
    @tipo VARCHAR(10) = NULL,
    @cantidad INT = NULL,
    @fecha DATETIME2 = NULL,
    @referencia_tipo VARCHAR(30) = NULL,
    @referencia_id INT = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.movimientos_inventario WHERE id_movimiento = @id_movimiento)
        THROW 50010, 'El registro que intenta actualizar no existe.', 1;

    IF @id_producto IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.productos WHERE id_producto = @id_producto)
        THROW 50004, 'El valor de id_producto no existe en la tabla productos.', 1;

    IF @tipo IS NOT NULL AND @tipo NOT IN ('entrada', 'salida')
        THROW 50002, 'El valor de tipo no es válido. Valores permitidos: entrada, salida.', 1;

    IF @cantidad IS NOT NULL AND @cantidad <= 0
        THROW 50005, 'El campo cantidad debe ser mayor que cero.', 1;

    UPDATE dbo.movimientos_inventario
    SET id_producto = ISNULL(@id_producto, id_producto),
        tipo = ISNULL(@tipo, tipo),
        cantidad = ISNULL(@cantidad, cantidad),
        fecha = ISNULL(@fecha, fecha),
        referencia_tipo = ISNULL(@referencia_tipo, referencia_tipo),
        referencia_id = ISNULL(@referencia_id, referencia_id)
    WHERE id_movimiento = @id_movimiento;

    SELECT 'Registro actualizado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_movimientos_inventario_eliminar
    @id_movimiento INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.movimientos_inventario WHERE id_movimiento = @id_movimiento)
        THROW 50010, 'El registro que intenta eliminar no existe.', 1;

    DELETE FROM dbo.movimientos_inventario WHERE id_movimiento = @id_movimiento;

    SELECT 'Registro eliminado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_movimientos_inventario_consultar
    @id_movimiento INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.movimientos_inventario WHERE id_movimiento = @id_movimiento)
        THROW 50010, 'No se encontró el registro solicitado.', 1;

    SELECT id_movimiento, id_producto, tipo, cantidad, fecha, referencia_tipo, referencia_id
    FROM dbo.movimientos_inventario
    WHERE id_movimiento = @id_movimiento;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_movimientos_inventario_listar
    @id_producto INT = NULL,
    @tipo VARCHAR(10) = NULL,
    @buscar VARCHAR(150) = NULL,
    @fecha_desde DATE = NULL,
    @fecha_hasta DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT id_movimiento, id_producto, tipo, cantidad, fecha, referencia_tipo, referencia_id
    FROM dbo.movimientos_inventario
    WHERE (@id_producto IS NULL OR id_producto = @id_producto)
      AND (@tipo IS NULL OR tipo = @tipo)
      AND (@buscar IS NULL OR referencia_tipo LIKE '%' + @buscar + '%')
      AND (@fecha_desde IS NULL OR fecha >= @fecha_desde)
      AND (@fecha_hasta IS NULL OR fecha < DATEADD(DAY, 1, @fecha_hasta))
    ORDER BY fecha DESC;
END;
GO

-- =====================================================
-- 14. TABLA: cotizaciones
-- =====================================================

CREATE OR ALTER PROCEDURE dbo.usp_cotizaciones_registrar
    @id_cliente INT,
    @id_usuario INT,
    @fecha DATETIME2 = NULL,
    @estado VARCHAR(20) = NULL,
    @subtotal DECIMAL(12,2) = NULL,
    @iva DECIMAL(12,2) = NULL,
    @total DECIMAL(12,2) = NULL,
    @id_cotizacion INT = NULL OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF @id_cliente IS NULL
        THROW 50001, 'El campo id_cliente es obligatorio.', 1;

    IF @id_cliente IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.clientes WHERE id_cliente = @id_cliente)
        THROW 50004, 'El valor de id_cliente no existe en la tabla clientes.', 1;

    IF @id_usuario IS NULL
        THROW 50001, 'El campo id_usuario es obligatorio.', 1;

    IF @id_usuario IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.usuarios WHERE id_usuario = @id_usuario)
        THROW 50004, 'El valor de id_usuario no existe en la tabla usuarios.', 1;

    IF @estado IS NOT NULL AND @estado NOT IN ('pendiente', 'aprobada', 'rechazada', 'convertida')
        THROW 50002, 'El valor de estado no es válido. Valores permitidos: pendiente, aprobada, rechazada, convertida.', 1;

    IF @subtotal IS NOT NULL AND @subtotal < 0
        THROW 50005, 'El campo subtotal no puede ser negativo.', 1;

    IF @iva IS NOT NULL AND @iva < 0
        THROW 50005, 'El campo iva no puede ser negativo.', 1;

    IF @total IS NOT NULL AND @total < 0
        THROW 50005, 'El campo total no puede ser negativo.', 1;

    INSERT INTO dbo.cotizaciones (id_cliente, id_usuario, fecha, estado, subtotal, iva, total)
    VALUES (@id_cliente, @id_usuario, ISNULL(@fecha, SYSDATETIME()), ISNULL(@estado, 'pendiente'), ISNULL(@subtotal, 0), ISNULL(@iva, 0), ISNULL(@total, 0));

    SET @id_cotizacion = SCOPE_IDENTITY();
    SELECT @id_cotizacion AS id_cotizacion, 'Registro creado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_cotizaciones_actualizar
    @id_cotizacion INT,
    @id_cliente INT = NULL,
    @id_usuario INT = NULL,
    @fecha DATETIME2 = NULL,
    @estado VARCHAR(20) = NULL,
    @subtotal DECIMAL(12,2) = NULL,
    @iva DECIMAL(12,2) = NULL,
    @total DECIMAL(12,2) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.cotizaciones WHERE id_cotizacion = @id_cotizacion)
        THROW 50010, 'El registro que intenta actualizar no existe.', 1;

    IF @id_cliente IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.clientes WHERE id_cliente = @id_cliente)
        THROW 50004, 'El valor de id_cliente no existe en la tabla clientes.', 1;

    IF @id_usuario IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.usuarios WHERE id_usuario = @id_usuario)
        THROW 50004, 'El valor de id_usuario no existe en la tabla usuarios.', 1;

    IF @estado IS NOT NULL AND @estado NOT IN ('pendiente', 'aprobada', 'rechazada', 'convertida')
        THROW 50002, 'El valor de estado no es válido. Valores permitidos: pendiente, aprobada, rechazada, convertida.', 1;

    IF @subtotal IS NOT NULL AND @subtotal < 0
        THROW 50005, 'El campo subtotal no puede ser negativo.', 1;

    IF @iva IS NOT NULL AND @iva < 0
        THROW 50005, 'El campo iva no puede ser negativo.', 1;

    IF @total IS NOT NULL AND @total < 0
        THROW 50005, 'El campo total no puede ser negativo.', 1;

    UPDATE dbo.cotizaciones
    SET id_cliente = ISNULL(@id_cliente, id_cliente),
        id_usuario = ISNULL(@id_usuario, id_usuario),
        fecha = ISNULL(@fecha, fecha),
        estado = ISNULL(@estado, estado),
        subtotal = ISNULL(@subtotal, subtotal),
        iva = ISNULL(@iva, iva),
        total = ISNULL(@total, total)
    WHERE id_cotizacion = @id_cotizacion;

    SELECT 'Registro actualizado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_cotizaciones_eliminar
    @id_cotizacion INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.cotizaciones WHERE id_cotizacion = @id_cotizacion)
        THROW 50010, 'El registro que intenta eliminar no existe.', 1;

    IF EXISTS (SELECT 1 FROM dbo.pedidos WHERE id_cotizacion = @id_cotizacion)
        THROW 50011, 'No se puede eliminar: existen registros asociados en la tabla pedidos.', 1;

    DELETE FROM dbo.cotizaciones WHERE id_cotizacion = @id_cotizacion;

    SELECT 'Registro eliminado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_cotizaciones_consultar
    @id_cotizacion INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.cotizaciones WHERE id_cotizacion = @id_cotizacion)
        THROW 50010, 'No se encontró el registro solicitado.', 1;

    SELECT id_cotizacion, id_cliente, id_usuario, fecha, estado, subtotal, iva, total
    FROM dbo.cotizaciones
    WHERE id_cotizacion = @id_cotizacion;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_cotizaciones_listar
    @id_cliente INT = NULL,
    @id_usuario INT = NULL,
    @estado VARCHAR(20) = NULL,
    @fecha_desde DATE = NULL,
    @fecha_hasta DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT id_cotizacion, id_cliente, id_usuario, fecha, estado, subtotal, iva, total
    FROM dbo.cotizaciones
    WHERE (@id_cliente IS NULL OR id_cliente = @id_cliente)
      AND (@id_usuario IS NULL OR id_usuario = @id_usuario)
      AND (@estado IS NULL OR estado = @estado)
      AND (@fecha_desde IS NULL OR fecha >= @fecha_desde)
      AND (@fecha_hasta IS NULL OR fecha < DATEADD(DAY, 1, @fecha_hasta))
    ORDER BY fecha DESC;
END;
GO

-- =====================================================
-- 15. TABLA: cotizacion_detalle
-- =====================================================

CREATE OR ALTER PROCEDURE dbo.usp_cotizacion_detalle_registrar
    @id_cotizacion INT,
    @id_producto INT,
    @cantidad INT,
    @precio_unitario DECIMAL(12,2),
    @subtotal DECIMAL(12,2) = NULL,
    @id_detalle INT = NULL OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF @id_cotizacion IS NULL
        THROW 50001, 'El campo id_cotizacion es obligatorio.', 1;

    IF @id_cotizacion IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.cotizaciones WHERE id_cotizacion = @id_cotizacion)
        THROW 50004, 'El valor de id_cotizacion no existe en la tabla cotizaciones.', 1;

    IF @id_producto IS NULL
        THROW 50001, 'El campo id_producto es obligatorio.', 1;

    IF @id_producto IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.productos WHERE id_producto = @id_producto)
        THROW 50004, 'El valor de id_producto no existe en la tabla productos.', 1;

    IF @cantidad IS NULL
        THROW 50001, 'El campo cantidad es obligatorio.', 1;

    IF @cantidad IS NOT NULL AND @cantidad <= 0
        THROW 50005, 'El campo cantidad debe ser mayor que cero.', 1;

    IF @precio_unitario IS NULL
        THROW 50001, 'El campo precio_unitario es obligatorio.', 1;

    IF @precio_unitario IS NOT NULL AND @precio_unitario < 0
        THROW 50005, 'El campo precio_unitario no puede ser negativo.', 1;

    IF @subtotal IS NOT NULL AND @subtotal < 0
        THROW 50005, 'El campo subtotal no puede ser negativo.', 1;

    INSERT INTO dbo.cotizacion_detalle (id_cotizacion, id_producto, cantidad, precio_unitario, subtotal)
    VALUES (@id_cotizacion, @id_producto, @cantidad, @precio_unitario, ISNULL(@subtotal, @cantidad * @precio_unitario));

    SET @id_detalle = SCOPE_IDENTITY();
    SELECT @id_detalle AS id_detalle, 'Registro creado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_cotizacion_detalle_actualizar
    @id_detalle INT,
    @id_cotizacion INT = NULL,
    @id_producto INT = NULL,
    @cantidad INT = NULL,
    @precio_unitario DECIMAL(12,2) = NULL,
    @subtotal DECIMAL(12,2) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.cotizacion_detalle WHERE id_detalle = @id_detalle)
        THROW 50010, 'El registro que intenta actualizar no existe.', 1;

    IF @id_cotizacion IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.cotizaciones WHERE id_cotizacion = @id_cotizacion)
        THROW 50004, 'El valor de id_cotizacion no existe en la tabla cotizaciones.', 1;

    IF @id_producto IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.productos WHERE id_producto = @id_producto)
        THROW 50004, 'El valor de id_producto no existe en la tabla productos.', 1;

    IF @cantidad IS NOT NULL AND @cantidad <= 0
        THROW 50005, 'El campo cantidad debe ser mayor que cero.', 1;

    IF @precio_unitario IS NOT NULL AND @precio_unitario < 0
        THROW 50005, 'El campo precio_unitario no puede ser negativo.', 1;

    IF @subtotal IS NOT NULL AND @subtotal < 0
        THROW 50005, 'El campo subtotal no puede ser negativo.', 1;

    UPDATE dbo.cotizacion_detalle
    SET id_cotizacion = ISNULL(@id_cotizacion, id_cotizacion),
        id_producto = ISNULL(@id_producto, id_producto),
        cantidad = ISNULL(@cantidad, cantidad),
        precio_unitario = ISNULL(@precio_unitario, precio_unitario),
        subtotal = ISNULL(@subtotal, subtotal)
    WHERE id_detalle = @id_detalle;

    SELECT 'Registro actualizado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_cotizacion_detalle_eliminar
    @id_detalle INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.cotizacion_detalle WHERE id_detalle = @id_detalle)
        THROW 50010, 'El registro que intenta eliminar no existe.', 1;

    DELETE FROM dbo.cotizacion_detalle WHERE id_detalle = @id_detalle;

    SELECT 'Registro eliminado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_cotizacion_detalle_consultar
    @id_detalle INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.cotizacion_detalle WHERE id_detalle = @id_detalle)
        THROW 50010, 'No se encontró el registro solicitado.', 1;

    SELECT id_detalle, id_cotizacion, id_producto, cantidad, precio_unitario, subtotal
    FROM dbo.cotizacion_detalle
    WHERE id_detalle = @id_detalle;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_cotizacion_detalle_listar
    @id_cotizacion INT = NULL,
    @id_producto INT = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT id_detalle, id_cotizacion, id_producto, cantidad, precio_unitario, subtotal
    FROM dbo.cotizacion_detalle
    WHERE (@id_cotizacion IS NULL OR id_cotizacion = @id_cotizacion)
      AND (@id_producto IS NULL OR id_producto = @id_producto)
    ORDER BY id_detalle;
END;
GO

-- =====================================================
-- 16. TABLA: pedidos
-- =====================================================

CREATE OR ALTER PROCEDURE dbo.usp_pedidos_registrar
    @id_cotizacion INT,
    @id_cliente INT,
    @estado VARCHAR(30) = NULL,
    @aprobado_por INT = NULL,
    @fecha_creacion DATETIME2 = NULL,
    @fecha_aprobacion DATETIME2 = NULL,
    @id_pedido INT = NULL OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF @id_cotizacion IS NULL
        THROW 50001, 'El campo id_cotizacion es obligatorio.', 1;

    IF @id_cotizacion IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.cotizaciones WHERE id_cotizacion = @id_cotizacion)
        THROW 50004, 'El valor de id_cotizacion no existe en la tabla cotizaciones.', 1;

    IF @id_cliente IS NULL
        THROW 50001, 'El campo id_cliente es obligatorio.', 1;

    IF @id_cliente IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.clientes WHERE id_cliente = @id_cliente)
        THROW 50004, 'El valor de id_cliente no existe en la tabla clientes.', 1;

    IF @estado IS NOT NULL AND @estado NOT IN ('pendiente_despacho', 'despachado', 'entregado', 'cancelado')
        THROW 50002, 'El valor de estado no es válido. Valores permitidos: pendiente_despacho, despachado, entregado, cancelado.', 1;

    IF @aprobado_por IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.usuarios WHERE id_usuario = @aprobado_por)
        THROW 50004, 'El valor de aprobado_por no existe en la tabla usuarios.', 1;

    INSERT INTO dbo.pedidos (id_cotizacion, id_cliente, estado, aprobado_por, fecha_creacion, fecha_aprobacion)
    VALUES (@id_cotizacion, @id_cliente, ISNULL(@estado, 'pendiente_despacho'), @aprobado_por, ISNULL(@fecha_creacion, SYSDATETIME()), @fecha_aprobacion);

    SET @id_pedido = SCOPE_IDENTITY();
    SELECT @id_pedido AS id_pedido, 'Registro creado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_pedidos_actualizar
    @id_pedido INT,
    @id_cotizacion INT = NULL,
    @id_cliente INT = NULL,
    @estado VARCHAR(30) = NULL,
    @aprobado_por INT = NULL,
    @fecha_creacion DATETIME2 = NULL,
    @fecha_aprobacion DATETIME2 = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.pedidos WHERE id_pedido = @id_pedido)
        THROW 50010, 'El registro que intenta actualizar no existe.', 1;

    IF @id_cotizacion IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.cotizaciones WHERE id_cotizacion = @id_cotizacion)
        THROW 50004, 'El valor de id_cotizacion no existe en la tabla cotizaciones.', 1;

    IF @id_cliente IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.clientes WHERE id_cliente = @id_cliente)
        THROW 50004, 'El valor de id_cliente no existe en la tabla clientes.', 1;

    IF @estado IS NOT NULL AND @estado NOT IN ('pendiente_despacho', 'despachado', 'entregado', 'cancelado')
        THROW 50002, 'El valor de estado no es válido. Valores permitidos: pendiente_despacho, despachado, entregado, cancelado.', 1;

    IF @aprobado_por IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.usuarios WHERE id_usuario = @aprobado_por)
        THROW 50004, 'El valor de aprobado_por no existe en la tabla usuarios.', 1;

    UPDATE dbo.pedidos
    SET id_cotizacion = ISNULL(@id_cotizacion, id_cotizacion),
        id_cliente = ISNULL(@id_cliente, id_cliente),
        estado = ISNULL(@estado, estado),
        aprobado_por = ISNULL(@aprobado_por, aprobado_por),
        fecha_creacion = ISNULL(@fecha_creacion, fecha_creacion),
        fecha_aprobacion = ISNULL(@fecha_aprobacion, fecha_aprobacion)
    WHERE id_pedido = @id_pedido;

    SELECT 'Registro actualizado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_pedidos_eliminar
    @id_pedido INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.pedidos WHERE id_pedido = @id_pedido)
        THROW 50010, 'El registro que intenta eliminar no existe.', 1;

    IF EXISTS (SELECT 1 FROM dbo.despachos WHERE id_pedido = @id_pedido)
        THROW 50011, 'No se puede eliminar: existen registros asociados en la tabla despachos.', 1;

    IF EXISTS (SELECT 1 FROM dbo.facturas_electronicas WHERE id_pedido = @id_pedido)
        THROW 50011, 'No se puede eliminar: existen registros asociados en la tabla facturas_electronicas.', 1;

    DELETE FROM dbo.pedidos WHERE id_pedido = @id_pedido;

    SELECT 'Registro eliminado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_pedidos_consultar
    @id_pedido INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.pedidos WHERE id_pedido = @id_pedido)
        THROW 50010, 'No se encontró el registro solicitado.', 1;

    SELECT id_pedido, id_cotizacion, id_cliente, estado, aprobado_por, fecha_creacion, fecha_aprobacion
    FROM dbo.pedidos
    WHERE id_pedido = @id_pedido;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_pedidos_listar
    @id_cotizacion INT = NULL,
    @id_cliente INT = NULL,
    @estado VARCHAR(30) = NULL,
    @aprobado_por INT = NULL,
    @fecha_desde DATE = NULL,
    @fecha_hasta DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT id_pedido, id_cotizacion, id_cliente, estado, aprobado_por, fecha_creacion, fecha_aprobacion
    FROM dbo.pedidos
    WHERE (@id_cotizacion IS NULL OR id_cotizacion = @id_cotizacion)
      AND (@id_cliente IS NULL OR id_cliente = @id_cliente)
      AND (@estado IS NULL OR estado = @estado)
      AND (@aprobado_por IS NULL OR aprobado_por = @aprobado_por)
      AND (@fecha_desde IS NULL OR fecha_creacion >= @fecha_desde)
      AND (@fecha_hasta IS NULL OR fecha_creacion < DATEADD(DAY, 1, @fecha_hasta))
    ORDER BY fecha_creacion DESC;
END;
GO

-- =====================================================
-- 17. TABLA: pedido_detalle
-- =====================================================

CREATE OR ALTER PROCEDURE dbo.usp_pedido_detalle_registrar
    @id_pedido INT,
    @id_producto INT,
    @cantidad INT,
    @id_detalle INT = NULL OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF @id_pedido IS NULL
        THROW 50001, 'El campo id_pedido es obligatorio.', 1;

    IF @id_pedido IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.pedidos WHERE id_pedido = @id_pedido)
        THROW 50004, 'El valor de id_pedido no existe en la tabla pedidos.', 1;

    IF @id_producto IS NULL
        THROW 50001, 'El campo id_producto es obligatorio.', 1;

    IF @id_producto IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.productos WHERE id_producto = @id_producto)
        THROW 50004, 'El valor de id_producto no existe en la tabla productos.', 1;

    IF @cantidad IS NULL
        THROW 50001, 'El campo cantidad es obligatorio.', 1;

    IF @cantidad IS NOT NULL AND @cantidad <= 0
        THROW 50005, 'El campo cantidad debe ser mayor que cero.', 1;

    INSERT INTO dbo.pedido_detalle (id_pedido, id_producto, cantidad)
    VALUES (@id_pedido, @id_producto, @cantidad);

    SET @id_detalle = SCOPE_IDENTITY();
    SELECT @id_detalle AS id_detalle, 'Registro creado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_pedido_detalle_actualizar
    @id_detalle INT,
    @id_pedido INT = NULL,
    @id_producto INT = NULL,
    @cantidad INT = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.pedido_detalle WHERE id_detalle = @id_detalle)
        THROW 50010, 'El registro que intenta actualizar no existe.', 1;

    IF @id_pedido IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.pedidos WHERE id_pedido = @id_pedido)
        THROW 50004, 'El valor de id_pedido no existe en la tabla pedidos.', 1;

    IF @id_producto IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.productos WHERE id_producto = @id_producto)
        THROW 50004, 'El valor de id_producto no existe en la tabla productos.', 1;

    IF @cantidad IS NOT NULL AND @cantidad <= 0
        THROW 50005, 'El campo cantidad debe ser mayor que cero.', 1;

    UPDATE dbo.pedido_detalle
    SET id_pedido = ISNULL(@id_pedido, id_pedido),
        id_producto = ISNULL(@id_producto, id_producto),
        cantidad = ISNULL(@cantidad, cantidad)
    WHERE id_detalle = @id_detalle;

    SELECT 'Registro actualizado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_pedido_detalle_eliminar
    @id_detalle INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.pedido_detalle WHERE id_detalle = @id_detalle)
        THROW 50010, 'El registro que intenta eliminar no existe.', 1;

    DELETE FROM dbo.pedido_detalle WHERE id_detalle = @id_detalle;

    SELECT 'Registro eliminado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_pedido_detalle_consultar
    @id_detalle INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.pedido_detalle WHERE id_detalle = @id_detalle)
        THROW 50010, 'No se encontró el registro solicitado.', 1;

    SELECT id_detalle, id_pedido, id_producto, cantidad
    FROM dbo.pedido_detalle
    WHERE id_detalle = @id_detalle;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_pedido_detalle_listar
    @id_pedido INT = NULL,
    @id_producto INT = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT id_detalle, id_pedido, id_producto, cantidad
    FROM dbo.pedido_detalle
    WHERE (@id_pedido IS NULL OR id_pedido = @id_pedido)
      AND (@id_producto IS NULL OR id_producto = @id_producto)
    ORDER BY id_detalle;
END;
GO

-- =====================================================
-- 18. TABLA: despachos
-- =====================================================

CREATE OR ALTER PROCEDURE dbo.usp_despachos_registrar
    @id_pedido INT,
    @id_usuario INT,
    @numero_remision VARCHAR(30),
    @fecha DATETIME2 = NULL,
    @observaciones NVARCHAR(MAX) = NULL,
    @id_despacho INT = NULL OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF @id_pedido IS NULL
        THROW 50001, 'El campo id_pedido es obligatorio.', 1;

    IF @id_pedido IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.pedidos WHERE id_pedido = @id_pedido)
        THROW 50004, 'El valor de id_pedido no existe en la tabla pedidos.', 1;

    IF @id_usuario IS NULL
        THROW 50001, 'El campo id_usuario es obligatorio.', 1;

    IF @id_usuario IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.usuarios WHERE id_usuario = @id_usuario)
        THROW 50004, 'El valor de id_usuario no existe en la tabla usuarios.', 1;

    IF LTRIM(RTRIM(ISNULL(@numero_remision, ''))) = ''
        THROW 50001, 'El campo numero_remision es obligatorio.', 1;

    IF EXISTS (SELECT 1 FROM dbo.despachos WHERE numero_remision = @numero_remision)
        THROW 50003, 'Ya existe un registro con ese valor de numero_remision.', 1;

    INSERT INTO dbo.despachos (id_pedido, id_usuario, numero_remision, fecha, observaciones)
    VALUES (@id_pedido, @id_usuario, @numero_remision, ISNULL(@fecha, SYSDATETIME()), @observaciones);

    SET @id_despacho = SCOPE_IDENTITY();
    SELECT @id_despacho AS id_despacho, 'Registro creado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_despachos_actualizar
    @id_despacho INT,
    @id_pedido INT = NULL,
    @id_usuario INT = NULL,
    @numero_remision VARCHAR(30) = NULL,
    @fecha DATETIME2 = NULL,
    @observaciones NVARCHAR(MAX) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.despachos WHERE id_despacho = @id_despacho)
        THROW 50010, 'El registro que intenta actualizar no existe.', 1;

    IF @id_pedido IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.pedidos WHERE id_pedido = @id_pedido)
        THROW 50004, 'El valor de id_pedido no existe en la tabla pedidos.', 1;

    IF @id_usuario IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.usuarios WHERE id_usuario = @id_usuario)
        THROW 50004, 'El valor de id_usuario no existe en la tabla usuarios.', 1;

    IF @numero_remision IS NOT NULL AND LTRIM(RTRIM(@numero_remision)) = ''
        THROW 50001, 'El campo numero_remision no puede quedar vacío.', 1;

    IF @numero_remision IS NOT NULL AND EXISTS (SELECT 1 FROM dbo.despachos WHERE numero_remision = @numero_remision AND NOT (id_despacho = @id_despacho))
        THROW 50003, 'Ya existe un registro con ese valor de numero_remision.', 1;

    UPDATE dbo.despachos
    SET id_pedido = ISNULL(@id_pedido, id_pedido),
        id_usuario = ISNULL(@id_usuario, id_usuario),
        numero_remision = ISNULL(@numero_remision, numero_remision),
        fecha = ISNULL(@fecha, fecha),
        observaciones = ISNULL(@observaciones, observaciones)
    WHERE id_despacho = @id_despacho;

    SELECT 'Registro actualizado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_despachos_eliminar
    @id_despacho INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.despachos WHERE id_despacho = @id_despacho)
        THROW 50010, 'El registro que intenta eliminar no existe.', 1;

    DELETE FROM dbo.despachos WHERE id_despacho = @id_despacho;

    SELECT 'Registro eliminado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_despachos_consultar
    @id_despacho INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.despachos WHERE id_despacho = @id_despacho)
        THROW 50010, 'No se encontró el registro solicitado.', 1;

    SELECT id_despacho, id_pedido, id_usuario, numero_remision, fecha, observaciones
    FROM dbo.despachos
    WHERE id_despacho = @id_despacho;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_despachos_listar
    @id_pedido INT = NULL,
    @id_usuario INT = NULL,
    @buscar VARCHAR(150) = NULL,
    @fecha_desde DATE = NULL,
    @fecha_hasta DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT id_despacho, id_pedido, id_usuario, numero_remision, fecha
    FROM dbo.despachos
    WHERE (@id_pedido IS NULL OR id_pedido = @id_pedido)
      AND (@id_usuario IS NULL OR id_usuario = @id_usuario)
      AND (@buscar IS NULL OR numero_remision LIKE '%' + @buscar + '%')
      AND (@fecha_desde IS NULL OR fecha >= @fecha_desde)
      AND (@fecha_hasta IS NULL OR fecha < DATEADD(DAY, 1, @fecha_hasta))
    ORDER BY fecha DESC;
END;
GO

-- =====================================================
-- 19. TABLA: facturas_electronicas
-- =====================================================

CREATE OR ALTER PROCEDURE dbo.usp_facturas_electronicas_registrar
    @id_pedido INT,
    @id_cliente INT,
    @subtotal DECIMAL(12,2),
    @iva DECIMAL(12,2),
    @total DECIMAL(12,2),
    @cufe VARCHAR(255) = NULL,
    @xml_ubl NVARCHAR(MAX) = NULL,
    @estado_dian VARCHAR(20) = NULL,
    @retefuente DECIMAL(12,2) = NULL,
    @reteiva DECIMAL(12,2) = NULL,
    @fecha_emision DATETIME2 = NULL,
    @id_factura INT = NULL OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF @id_pedido IS NULL
        THROW 50001, 'El campo id_pedido es obligatorio.', 1;

    IF @id_pedido IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.pedidos WHERE id_pedido = @id_pedido)
        THROW 50004, 'El valor de id_pedido no existe en la tabla pedidos.', 1;

    IF @id_cliente IS NULL
        THROW 50001, 'El campo id_cliente es obligatorio.', 1;

    IF @id_cliente IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.clientes WHERE id_cliente = @id_cliente)
        THROW 50004, 'El valor de id_cliente no existe en la tabla clientes.', 1;

    IF @estado_dian IS NOT NULL AND @estado_dian NOT IN ('generada', 'validada', 'rechazada')
        THROW 50002, 'El valor de estado_dian no es válido. Valores permitidos: generada, validada, rechazada.', 1;

    IF @subtotal IS NULL
        THROW 50001, 'El campo subtotal es obligatorio.', 1;

    IF @subtotal IS NOT NULL AND @subtotal < 0
        THROW 50005, 'El campo subtotal no puede ser negativo.', 1;

    IF @iva IS NULL
        THROW 50001, 'El campo iva es obligatorio.', 1;

    IF @iva IS NOT NULL AND @iva < 0
        THROW 50005, 'El campo iva no puede ser negativo.', 1;

    IF @retefuente IS NOT NULL AND @retefuente < 0
        THROW 50005, 'El campo retefuente no puede ser negativo.', 1;

    IF @reteiva IS NOT NULL AND @reteiva < 0
        THROW 50005, 'El campo reteiva no puede ser negativo.', 1;

    IF @total IS NULL
        THROW 50001, 'El campo total es obligatorio.', 1;

    IF @total IS NOT NULL AND @total < 0
        THROW 50005, 'El campo total no puede ser negativo.', 1;

    IF @cufe IS NOT NULL AND EXISTS (SELECT 1 FROM dbo.facturas_electronicas WHERE cufe = @cufe)
        THROW 50003, 'Ya existe un registro con ese valor de cufe.', 1;

    INSERT INTO dbo.facturas_electronicas (id_pedido, id_cliente, cufe, xml_ubl, estado_dian, subtotal, iva, retefuente, reteiva, total, fecha_emision)
    VALUES (@id_pedido, @id_cliente, @cufe, @xml_ubl, ISNULL(@estado_dian, 'generada'), @subtotal, @iva, ISNULL(@retefuente, 0), ISNULL(@reteiva, 0), @total, ISNULL(@fecha_emision, SYSDATETIME()));

    SET @id_factura = SCOPE_IDENTITY();
    SELECT @id_factura AS id_factura, 'Registro creado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_facturas_electronicas_actualizar
    @id_factura INT,
    @id_pedido INT = NULL,
    @id_cliente INT = NULL,
    @cufe VARCHAR(255) = NULL,
    @xml_ubl NVARCHAR(MAX) = NULL,
    @estado_dian VARCHAR(20) = NULL,
    @subtotal DECIMAL(12,2) = NULL,
    @iva DECIMAL(12,2) = NULL,
    @retefuente DECIMAL(12,2) = NULL,
    @reteiva DECIMAL(12,2) = NULL,
    @total DECIMAL(12,2) = NULL,
    @fecha_emision DATETIME2 = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.facturas_electronicas WHERE id_factura = @id_factura)
        THROW 50010, 'El registro que intenta actualizar no existe.', 1;

    IF @id_pedido IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.pedidos WHERE id_pedido = @id_pedido)
        THROW 50004, 'El valor de id_pedido no existe en la tabla pedidos.', 1;

    IF @id_cliente IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.clientes WHERE id_cliente = @id_cliente)
        THROW 50004, 'El valor de id_cliente no existe en la tabla clientes.', 1;

    IF @estado_dian IS NOT NULL AND @estado_dian NOT IN ('generada', 'validada', 'rechazada')
        THROW 50002, 'El valor de estado_dian no es válido. Valores permitidos: generada, validada, rechazada.', 1;

    IF @subtotal IS NOT NULL AND @subtotal < 0
        THROW 50005, 'El campo subtotal no puede ser negativo.', 1;

    IF @iva IS NOT NULL AND @iva < 0
        THROW 50005, 'El campo iva no puede ser negativo.', 1;

    IF @retefuente IS NOT NULL AND @retefuente < 0
        THROW 50005, 'El campo retefuente no puede ser negativo.', 1;

    IF @reteiva IS NOT NULL AND @reteiva < 0
        THROW 50005, 'El campo reteiva no puede ser negativo.', 1;

    IF @total IS NOT NULL AND @total < 0
        THROW 50005, 'El campo total no puede ser negativo.', 1;

    IF @cufe IS NOT NULL AND EXISTS (SELECT 1 FROM dbo.facturas_electronicas WHERE cufe = @cufe AND NOT (id_factura = @id_factura))
        THROW 50003, 'Ya existe un registro con ese valor de cufe.', 1;

    UPDATE dbo.facturas_electronicas
    SET id_pedido = ISNULL(@id_pedido, id_pedido),
        id_cliente = ISNULL(@id_cliente, id_cliente),
        cufe = ISNULL(@cufe, cufe),
        xml_ubl = ISNULL(@xml_ubl, xml_ubl),
        estado_dian = ISNULL(@estado_dian, estado_dian),
        subtotal = ISNULL(@subtotal, subtotal),
        iva = ISNULL(@iva, iva),
        retefuente = ISNULL(@retefuente, retefuente),
        reteiva = ISNULL(@reteiva, reteiva),
        total = ISNULL(@total, total),
        fecha_emision = ISNULL(@fecha_emision, fecha_emision)
    WHERE id_factura = @id_factura;

    SELECT 'Registro actualizado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_facturas_electronicas_eliminar
    @id_factura INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.facturas_electronicas WHERE id_factura = @id_factura)
        THROW 50010, 'El registro que intenta eliminar no existe.', 1;

    DELETE FROM dbo.facturas_electronicas WHERE id_factura = @id_factura;

    SELECT 'Registro eliminado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_facturas_electronicas_consultar
    @id_factura INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.facturas_electronicas WHERE id_factura = @id_factura)
        THROW 50010, 'No se encontró el registro solicitado.', 1;

    SELECT id_factura, id_pedido, id_cliente, cufe, xml_ubl, estado_dian, subtotal, iva, retefuente, reteiva, total, fecha_emision
    FROM dbo.facturas_electronicas
    WHERE id_factura = @id_factura;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_facturas_electronicas_listar
    @id_pedido INT = NULL,
    @id_cliente INT = NULL,
    @estado_dian VARCHAR(20) = NULL,
    @buscar VARCHAR(150) = NULL,
    @fecha_desde DATE = NULL,
    @fecha_hasta DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT id_factura, id_pedido, id_cliente, cufe, estado_dian, subtotal, iva, retefuente, reteiva, total, fecha_emision
    FROM dbo.facturas_electronicas
    WHERE (@id_pedido IS NULL OR id_pedido = @id_pedido)
      AND (@id_cliente IS NULL OR id_cliente = @id_cliente)
      AND (@estado_dian IS NULL OR estado_dian = @estado_dian)
      AND (@buscar IS NULL OR cufe LIKE '%' + @buscar + '%')
      AND (@fecha_desde IS NULL OR fecha_emision >= @fecha_desde)
      AND (@fecha_hasta IS NULL OR fecha_emision < DATEADD(DAY, 1, @fecha_hasta))
    ORDER BY fecha_emision DESC;
END;
GO

-- =====================================================
-- 20. TABLA: documentos_proveedores
-- =====================================================

CREATE OR ALTER PROCEDURE dbo.usp_documentos_proveedores_registrar
    @id_entrada INT,
    @archivo_url VARCHAR(255),
    @tipo_archivo VARCHAR(10),
    @id_usuario INT,
    @fecha DATETIME2 = NULL,
    @id_documento INT = NULL OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF @id_entrada IS NULL
        THROW 50001, 'El campo id_entrada es obligatorio.', 1;

    IF @id_entrada IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.entradas_inventario WHERE id_entrada = @id_entrada)
        THROW 50004, 'El valor de id_entrada no existe en la tabla entradas_inventario.', 1;

    IF LTRIM(RTRIM(ISNULL(@archivo_url, ''))) = ''
        THROW 50001, 'El campo archivo_url es obligatorio.', 1;

    IF LTRIM(RTRIM(ISNULL(@tipo_archivo, ''))) = ''
        THROW 50001, 'El campo tipo_archivo es obligatorio.', 1;

    IF @tipo_archivo IS NOT NULL AND @tipo_archivo NOT IN ('pdf', 'jpg')
        THROW 50002, 'El valor de tipo_archivo no es válido. Valores permitidos: pdf, jpg.', 1;

    IF @id_usuario IS NULL
        THROW 50001, 'El campo id_usuario es obligatorio.', 1;

    IF @id_usuario IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.usuarios WHERE id_usuario = @id_usuario)
        THROW 50004, 'El valor de id_usuario no existe en la tabla usuarios.', 1;

    INSERT INTO dbo.documentos_proveedores (id_entrada, archivo_url, tipo_archivo, id_usuario, fecha)
    VALUES (@id_entrada, @archivo_url, @tipo_archivo, @id_usuario, ISNULL(@fecha, SYSDATETIME()));

    SET @id_documento = SCOPE_IDENTITY();
    SELECT @id_documento AS id_documento, 'Registro creado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_documentos_proveedores_actualizar
    @id_documento INT,
    @id_entrada INT = NULL,
    @archivo_url VARCHAR(255) = NULL,
    @tipo_archivo VARCHAR(10) = NULL,
    @id_usuario INT = NULL,
    @fecha DATETIME2 = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.documentos_proveedores WHERE id_documento = @id_documento)
        THROW 50010, 'El registro que intenta actualizar no existe.', 1;

    IF @id_entrada IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.entradas_inventario WHERE id_entrada = @id_entrada)
        THROW 50004, 'El valor de id_entrada no existe en la tabla entradas_inventario.', 1;

    IF @archivo_url IS NOT NULL AND LTRIM(RTRIM(@archivo_url)) = ''
        THROW 50001, 'El campo archivo_url no puede quedar vacío.', 1;

    IF @tipo_archivo IS NOT NULL AND @tipo_archivo NOT IN ('pdf', 'jpg')
        THROW 50002, 'El valor de tipo_archivo no es válido. Valores permitidos: pdf, jpg.', 1;

    IF @id_usuario IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.usuarios WHERE id_usuario = @id_usuario)
        THROW 50004, 'El valor de id_usuario no existe en la tabla usuarios.', 1;

    UPDATE dbo.documentos_proveedores
    SET id_entrada = ISNULL(@id_entrada, id_entrada),
        archivo_url = ISNULL(@archivo_url, archivo_url),
        tipo_archivo = ISNULL(@tipo_archivo, tipo_archivo),
        id_usuario = ISNULL(@id_usuario, id_usuario),
        fecha = ISNULL(@fecha, fecha)
    WHERE id_documento = @id_documento;

    SELECT 'Registro actualizado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_documentos_proveedores_eliminar
    @id_documento INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.documentos_proveedores WHERE id_documento = @id_documento)
        THROW 50010, 'El registro que intenta eliminar no existe.', 1;

    DELETE FROM dbo.documentos_proveedores WHERE id_documento = @id_documento;

    SELECT 'Registro eliminado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_documentos_proveedores_consultar
    @id_documento INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.documentos_proveedores WHERE id_documento = @id_documento)
        THROW 50010, 'No se encontró el registro solicitado.', 1;

    SELECT id_documento, id_entrada, archivo_url, tipo_archivo, id_usuario, fecha
    FROM dbo.documentos_proveedores
    WHERE id_documento = @id_documento;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_documentos_proveedores_listar
    @id_entrada INT = NULL,
    @tipo_archivo VARCHAR(10) = NULL,
    @id_usuario INT = NULL,
    @buscar VARCHAR(150) = NULL,
    @fecha_desde DATE = NULL,
    @fecha_hasta DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT id_documento, id_entrada, archivo_url, tipo_archivo, id_usuario, fecha
    FROM dbo.documentos_proveedores
    WHERE (@id_entrada IS NULL OR id_entrada = @id_entrada)
      AND (@tipo_archivo IS NULL OR tipo_archivo = @tipo_archivo)
      AND (@id_usuario IS NULL OR id_usuario = @id_usuario)
      AND (@buscar IS NULL OR archivo_url LIKE '%' + @buscar + '%')
      AND (@fecha_desde IS NULL OR fecha >= @fecha_desde)
      AND (@fecha_hasta IS NULL OR fecha < DATEADD(DAY, 1, @fecha_hasta))
    ORDER BY fecha DESC;
END;
GO

-- =====================================================
-- 21. TABLA: configuracion_empresa
-- =====================================================

CREATE OR ALTER PROCEDURE dbo.usp_configuracion_empresa_registrar
    @nombre VARCHAR(150),
    @nit VARCHAR(20),
    @direccion VARCHAR(200) = NULL,
    @telefono VARCHAR(20) = NULL,
    @correo VARCHAR(150) = NULL,
    @logo_url VARCHAR(255) = NULL,
    @id_config INT = NULL OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF LTRIM(RTRIM(ISNULL(@nombre, ''))) = ''
        THROW 50001, 'El campo nombre es obligatorio.', 1;

    IF LTRIM(RTRIM(ISNULL(@nit, ''))) = ''
        THROW 50001, 'El campo nit es obligatorio.', 1;

    INSERT INTO dbo.configuracion_empresa (nombre, nit, direccion, telefono, correo, logo_url)
    VALUES (@nombre, @nit, @direccion, @telefono, @correo, @logo_url);

    SET @id_config = SCOPE_IDENTITY();
    SELECT @id_config AS id_config, 'Registro creado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_configuracion_empresa_actualizar
    @id_config INT,
    @nombre VARCHAR(150) = NULL,
    @nit VARCHAR(20) = NULL,
    @direccion VARCHAR(200) = NULL,
    @telefono VARCHAR(20) = NULL,
    @correo VARCHAR(150) = NULL,
    @logo_url VARCHAR(255) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.configuracion_empresa WHERE id_config = @id_config)
        THROW 50010, 'El registro que intenta actualizar no existe.', 1;

    IF @nombre IS NOT NULL AND LTRIM(RTRIM(@nombre)) = ''
        THROW 50001, 'El campo nombre no puede quedar vacío.', 1;

    IF @nit IS NOT NULL AND LTRIM(RTRIM(@nit)) = ''
        THROW 50001, 'El campo nit no puede quedar vacío.', 1;

    UPDATE dbo.configuracion_empresa
    SET nombre = ISNULL(@nombre, nombre),
        nit = ISNULL(@nit, nit),
        direccion = ISNULL(@direccion, direccion),
        telefono = ISNULL(@telefono, telefono),
        correo = ISNULL(@correo, correo),
        logo_url = ISNULL(@logo_url, logo_url)
    WHERE id_config = @id_config;

    SELECT 'Registro actualizado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_configuracion_empresa_eliminar
    @id_config INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.configuracion_empresa WHERE id_config = @id_config)
        THROW 50010, 'El registro que intenta eliminar no existe.', 1;

    DELETE FROM dbo.configuracion_empresa WHERE id_config = @id_config;

    SELECT 'Registro eliminado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_configuracion_empresa_consultar
    @id_config INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.configuracion_empresa WHERE id_config = @id_config)
        THROW 50010, 'No se encontró el registro solicitado.', 1;

    SELECT id_config, nombre, nit, direccion, telefono, correo, logo_url
    FROM dbo.configuracion_empresa
    WHERE id_config = @id_config;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_configuracion_empresa_listar
    @buscar VARCHAR(150) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT id_config, nombre, nit, direccion, telefono, correo, logo_url
    FROM dbo.configuracion_empresa
    WHERE (@buscar IS NULL OR nombre LIKE '%' + @buscar + '%' OR nit LIKE '%' + @buscar + '%' OR direccion LIKE '%' + @buscar + '%' OR telefono LIKE '%' + @buscar + '%' OR correo LIKE '%' + @buscar + '%' OR logo_url LIKE '%' + @buscar + '%')
    ORDER BY id_config;
END;
GO

-- =====================================================
-- 22. TABLA: impuestos
-- =====================================================

CREATE OR ALTER PROCEDURE dbo.usp_impuestos_registrar
    @nombre VARCHAR(50),
    @porcentaje DECIMAL(5,2),
    @fecha_vigencia_desde DATE,
    @id_impuesto INT = NULL OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF LTRIM(RTRIM(ISNULL(@nombre, ''))) = ''
        THROW 50001, 'El campo nombre es obligatorio.', 1;

    IF @porcentaje IS NULL
        THROW 50001, 'El campo porcentaje es obligatorio.', 1;

    IF @porcentaje IS NOT NULL AND @porcentaje < 0
        THROW 50005, 'El campo porcentaje no puede ser negativo.', 1;

    IF @fecha_vigencia_desde IS NULL
        THROW 50001, 'El campo fecha_vigencia_desde es obligatorio.', 1;

    INSERT INTO dbo.impuestos (nombre, porcentaje, fecha_vigencia_desde)
    VALUES (@nombre, @porcentaje, @fecha_vigencia_desde);

    SET @id_impuesto = SCOPE_IDENTITY();
    SELECT @id_impuesto AS id_impuesto, 'Registro creado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_impuestos_actualizar
    @id_impuesto INT,
    @nombre VARCHAR(50) = NULL,
    @porcentaje DECIMAL(5,2) = NULL,
    @fecha_vigencia_desde DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.impuestos WHERE id_impuesto = @id_impuesto)
        THROW 50010, 'El registro que intenta actualizar no existe.', 1;

    IF @nombre IS NOT NULL AND LTRIM(RTRIM(@nombre)) = ''
        THROW 50001, 'El campo nombre no puede quedar vacío.', 1;

    IF @porcentaje IS NOT NULL AND @porcentaje < 0
        THROW 50005, 'El campo porcentaje no puede ser negativo.', 1;

    UPDATE dbo.impuestos
    SET nombre = ISNULL(@nombre, nombre),
        porcentaje = ISNULL(@porcentaje, porcentaje),
        fecha_vigencia_desde = ISNULL(@fecha_vigencia_desde, fecha_vigencia_desde)
    WHERE id_impuesto = @id_impuesto;

    SELECT 'Registro actualizado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_impuestos_eliminar
    @id_impuesto INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.impuestos WHERE id_impuesto = @id_impuesto)
        THROW 50010, 'El registro que intenta eliminar no existe.', 1;

    DELETE FROM dbo.impuestos WHERE id_impuesto = @id_impuesto;

    SELECT 'Registro eliminado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_impuestos_consultar
    @id_impuesto INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.impuestos WHERE id_impuesto = @id_impuesto)
        THROW 50010, 'No se encontró el registro solicitado.', 1;

    SELECT id_impuesto, nombre, porcentaje, fecha_vigencia_desde
    FROM dbo.impuestos
    WHERE id_impuesto = @id_impuesto;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_impuestos_listar
    @buscar VARCHAR(150) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT id_impuesto, nombre, porcentaje, fecha_vigencia_desde
    FROM dbo.impuestos
    WHERE (@buscar IS NULL OR nombre LIKE '%' + @buscar + '%')
    ORDER BY id_impuesto;
END;
GO

-- =====================================================
-- 23. TABLA: respaldos
-- =====================================================

CREATE OR ALTER PROCEDURE dbo.usp_respaldos_registrar
    @tipo VARCHAR(20),
    @estado VARCHAR(20),
    @fecha DATETIME2 = NULL,
    @ruta_archivo VARCHAR(255) = NULL,
    @id_respaldo INT = NULL OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF LTRIM(RTRIM(ISNULL(@tipo, ''))) = ''
        THROW 50001, 'El campo tipo es obligatorio.', 1;

    IF @tipo IS NOT NULL AND @tipo NOT IN ('automatico', 'manual')
        THROW 50002, 'El valor de tipo no es válido. Valores permitidos: automatico, manual.', 1;

    IF LTRIM(RTRIM(ISNULL(@estado, ''))) = ''
        THROW 50001, 'El campo estado es obligatorio.', 1;

    IF @estado IS NOT NULL AND @estado NOT IN ('exitoso', 'fallido')
        THROW 50002, 'El valor de estado no es válido. Valores permitidos: exitoso, fallido.', 1;

    INSERT INTO dbo.respaldos (fecha, tipo, estado, ruta_archivo)
    VALUES (ISNULL(@fecha, SYSDATETIME()), @tipo, @estado, @ruta_archivo);

    SET @id_respaldo = SCOPE_IDENTITY();
    SELECT @id_respaldo AS id_respaldo, 'Registro creado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_respaldos_actualizar
    @id_respaldo INT,
    @fecha DATETIME2 = NULL,
    @tipo VARCHAR(20) = NULL,
    @estado VARCHAR(20) = NULL,
    @ruta_archivo VARCHAR(255) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.respaldos WHERE id_respaldo = @id_respaldo)
        THROW 50010, 'El registro que intenta actualizar no existe.', 1;

    IF @tipo IS NOT NULL AND @tipo NOT IN ('automatico', 'manual')
        THROW 50002, 'El valor de tipo no es válido. Valores permitidos: automatico, manual.', 1;

    IF @estado IS NOT NULL AND @estado NOT IN ('exitoso', 'fallido')
        THROW 50002, 'El valor de estado no es válido. Valores permitidos: exitoso, fallido.', 1;

    UPDATE dbo.respaldos
    SET fecha = ISNULL(@fecha, fecha),
        tipo = ISNULL(@tipo, tipo),
        estado = ISNULL(@estado, estado),
        ruta_archivo = ISNULL(@ruta_archivo, ruta_archivo)
    WHERE id_respaldo = @id_respaldo;

    SELECT 'Registro actualizado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_respaldos_eliminar
    @id_respaldo INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.respaldos WHERE id_respaldo = @id_respaldo)
        THROW 50010, 'El registro que intenta eliminar no existe.', 1;

    DELETE FROM dbo.respaldos WHERE id_respaldo = @id_respaldo;

    SELECT 'Registro eliminado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_respaldos_consultar
    @id_respaldo INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.respaldos WHERE id_respaldo = @id_respaldo)
        THROW 50010, 'No se encontró el registro solicitado.', 1;

    SELECT id_respaldo, fecha, tipo, estado, ruta_archivo
    FROM dbo.respaldos
    WHERE id_respaldo = @id_respaldo;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_respaldos_listar
    @tipo VARCHAR(20) = NULL,
    @estado VARCHAR(20) = NULL,
    @buscar VARCHAR(150) = NULL,
    @fecha_desde DATE = NULL,
    @fecha_hasta DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT id_respaldo, fecha, tipo, estado, ruta_archivo
    FROM dbo.respaldos
    WHERE (@tipo IS NULL OR tipo = @tipo)
      AND (@estado IS NULL OR estado = @estado)
      AND (@buscar IS NULL OR ruta_archivo LIKE '%' + @buscar + '%')
      AND (@fecha_desde IS NULL OR fecha >= @fecha_desde)
      AND (@fecha_hasta IS NULL OR fecha < DATEADD(DAY, 1, @fecha_hasta))
    ORDER BY fecha DESC;
END;
GO

-- =====================================================
-- 24. TABLA: notificaciones
-- =====================================================

CREATE OR ALTER PROCEDURE dbo.usp_notificaciones_registrar
    @tipo VARCHAR(50),
    @mensaje NVARCHAR(MAX),
    @id_cliente INT = NULL,
    @id_usuario INT = NULL,
    @fecha DATETIME2 = NULL,
    @enviado BIT = NULL,
    @id_notificacion INT = NULL OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF @id_cliente IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.clientes WHERE id_cliente = @id_cliente)
        THROW 50004, 'El valor de id_cliente no existe en la tabla clientes.', 1;

    IF @id_usuario IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.usuarios WHERE id_usuario = @id_usuario)
        THROW 50004, 'El valor de id_usuario no existe en la tabla usuarios.', 1;

    IF LTRIM(RTRIM(ISNULL(@tipo, ''))) = ''
        THROW 50001, 'El campo tipo es obligatorio.', 1;

    IF LTRIM(RTRIM(ISNULL(@mensaje, ''))) = ''
        THROW 50001, 'El campo mensaje es obligatorio.', 1;

    INSERT INTO dbo.notificaciones (id_cliente, id_usuario, tipo, mensaje, fecha, enviado)
    VALUES (@id_cliente, @id_usuario, @tipo, @mensaje, ISNULL(@fecha, SYSDATETIME()), ISNULL(@enviado, 0));

    SET @id_notificacion = SCOPE_IDENTITY();
    SELECT @id_notificacion AS id_notificacion, 'Registro creado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_notificaciones_actualizar
    @id_notificacion INT,
    @id_cliente INT = NULL,
    @id_usuario INT = NULL,
    @tipo VARCHAR(50) = NULL,
    @mensaje NVARCHAR(MAX) = NULL,
    @fecha DATETIME2 = NULL,
    @enviado BIT = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.notificaciones WHERE id_notificacion = @id_notificacion)
        THROW 50010, 'El registro que intenta actualizar no existe.', 1;

    IF @id_cliente IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.clientes WHERE id_cliente = @id_cliente)
        THROW 50004, 'El valor de id_cliente no existe en la tabla clientes.', 1;

    IF @id_usuario IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.usuarios WHERE id_usuario = @id_usuario)
        THROW 50004, 'El valor de id_usuario no existe en la tabla usuarios.', 1;

    IF @tipo IS NOT NULL AND LTRIM(RTRIM(@tipo)) = ''
        THROW 50001, 'El campo tipo no puede quedar vacío.', 1;

    IF @mensaje IS NOT NULL AND LTRIM(RTRIM(@mensaje)) = ''
        THROW 50001, 'El campo mensaje no puede quedar vacío.', 1;

    UPDATE dbo.notificaciones
    SET id_cliente = ISNULL(@id_cliente, id_cliente),
        id_usuario = ISNULL(@id_usuario, id_usuario),
        tipo = ISNULL(@tipo, tipo),
        mensaje = ISNULL(@mensaje, mensaje),
        fecha = ISNULL(@fecha, fecha),
        enviado = ISNULL(@enviado, enviado)
    WHERE id_notificacion = @id_notificacion;

    SELECT 'Registro actualizado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_notificaciones_eliminar
    @id_notificacion INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.notificaciones WHERE id_notificacion = @id_notificacion)
        THROW 50010, 'El registro que intenta eliminar no existe.', 1;

    DELETE FROM dbo.notificaciones WHERE id_notificacion = @id_notificacion;

    SELECT 'Registro eliminado correctamente.' AS mensaje;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_notificaciones_consultar
    @id_notificacion INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.notificaciones WHERE id_notificacion = @id_notificacion)
        THROW 50010, 'No se encontró el registro solicitado.', 1;

    SELECT id_notificacion, id_cliente, id_usuario, tipo, mensaje, fecha, enviado
    FROM dbo.notificaciones
    WHERE id_notificacion = @id_notificacion;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_notificaciones_listar
    @id_cliente INT = NULL,
    @id_usuario INT = NULL,
    @enviado BIT = NULL,
    @buscar VARCHAR(150) = NULL,
    @fecha_desde DATE = NULL,
    @fecha_hasta DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT id_notificacion, id_cliente, id_usuario, tipo, fecha, enviado
    FROM dbo.notificaciones
    WHERE (@id_cliente IS NULL OR id_cliente = @id_cliente)
      AND (@id_usuario IS NULL OR id_usuario = @id_usuario)
      AND (@enviado IS NULL OR enviado = @enviado)
      AND (@buscar IS NULL OR tipo LIKE '%' + @buscar + '%')
      AND (@fecha_desde IS NULL OR fecha >= @fecha_desde)
      AND (@fecha_hasta IS NULL OR fecha < DATEADD(DAY, 1, @fecha_hasta))
    ORDER BY fecha DESC;
END;
GO

-- =====================================================
-- PRUEBAS (requiere los datos de prueba cargados)
-- =====================================================
DECLARE @r INT, @u INT, @p INT, @l INT, @v INT;

-- ---------- roles y usuarios: registrar, consultar, actualizar, listar, eliminar ----------
EXEC dbo.usp_roles_registrar @nombre_rol = 'Rol de prueba', @descripcion = 'Creado por el script de pruebas', @id_rol = @r OUTPUT;
EXEC dbo.usp_roles_consultar   @id_rol = @r;
EXEC dbo.usp_roles_actualizar  @id_rol = @r, @descripcion = 'Descripción editada';
EXEC dbo.usp_roles_listar      @buscar = 'prueba';

EXEC dbo.usp_usuarios_registrar @nombre_completo = 'Usuario de Prueba', @correo = 'prueba@sgc-estucos.com',
                                @contrasena_hash = 'HASH_DE_PRUEBA', @id_rol = @r, @id_usuario = @u OUTPUT;
EXEC dbo.usp_usuarios_consultar @id_usuario = @u;                                   -- no muestra contrasena_hash
EXEC dbo.usp_usuarios_actualizar @id_usuario = @u, @estado = 'bloqueado', @intentos_fallidos = 5;
EXEC dbo.usp_usuarios_listar    @estado = 'bloqueado';
EXEC dbo.usp_usuarios_eliminar  @id_usuario = @u;
EXEC dbo.usp_roles_eliminar     @id_rol = @r;

-- ---------- productos, listas de precios y precios (llave compuesta) ----------
EXEC dbo.usp_productos_registrar @referencia = 'TEST-001', @nombre = 'Producto de prueba',
                                 @unidad_medida = 'Unidad', @precio_base = 1000, @id_producto = @p OUTPUT;
EXEC dbo.usp_listas_precios_registrar @nombre = 'lista de prueba', @id_lista = @l OUTPUT;

EXEC dbo.usp_producto_precios_registrar  @id_producto = @p, @id_lista = @l, @precio = 900;
EXEC dbo.usp_producto_precios_consultar  @id_producto = @p, @id_lista = @l;
EXEC dbo.usp_producto_precios_actualizar @id_producto = @p, @id_lista = @l, @precio = 850;
EXEC dbo.usp_producto_precios_listar     @id_producto = @p;
EXEC dbo.usp_producto_precios_eliminar   @id_producto = @p, @id_lista = @l;

EXEC dbo.usp_listas_precios_eliminar @id_lista = @l;
EXEC dbo.usp_productos_actualizar    @id_producto = @p, @precio_base = 1200;
EXEC dbo.usp_productos_consultar     @id_producto = @p;
EXEC dbo.usp_productos_eliminar      @id_producto = @p;

-- ---------- proveedores ----------
EXEC dbo.usp_proveedores_registrar @nombre = 'Proveedor de prueba', @nit = '999999999-9', @id_proveedor = @v OUTPUT;
EXEC dbo.usp_proveedores_eliminar  @id_proveedor = @v;

-- ---------- listados con filtros sobre los datos de prueba ----------
EXEC dbo.usp_cotizaciones_listar            @estado = 'convertida';
EXEC dbo.usp_pedidos_listar                 @estado = 'entregado';
EXEC dbo.usp_facturas_electronicas_listar   @estado_dian = 'validada';
EXEC dbo.usp_movimientos_inventario_listar  @tipo = 'salida';
EXEC dbo.usp_proveedores_listar             @buscar = 'Graniplast';
EXEC dbo.usp_notificaciones_listar          @enviado = 0;
EXEC dbo.usp_respaldos_listar               @estado = 'fallido';
EXEC dbo.usp_impuestos_listar;
GO

-- ---------- errores controlados (deben mostrar el mensaje, no romper el script) ----------
BEGIN TRY EXEC dbo.usp_roles_eliminar @id_rol = 1; END TRY                       -- el rol 1 tiene usuarios
BEGIN CATCH SELECT ERROR_NUMBER() AS codigo, ERROR_MESSAGE() AS error; END CATCH;

BEGIN TRY EXEC dbo.usp_roles_registrar @nombre_rol = 'Gerente'; END TRY          -- nombre duplicado
BEGIN CATCH SELECT ERROR_NUMBER() AS codigo, ERROR_MESSAGE() AS error; END CATCH;

BEGIN TRY EXEC dbo.usp_usuarios_registrar @nombre_completo = 'X', @correo = 'x@x.com',
                                          @contrasena_hash = 'h', @id_rol = 999; END TRY   -- rol inexistente
BEGIN CATCH SELECT ERROR_NUMBER() AS codigo, ERROR_MESSAGE() AS error; END CATCH;

BEGIN TRY EXEC dbo.usp_productos_registrar @referencia = 'NEG-1', @nombre = 'Negativo',
                                           @unidad_medida = 'Unidad', @precio_base = -5; END TRY   -- precio negativo
BEGIN CATCH SELECT ERROR_NUMBER() AS codigo, ERROR_MESSAGE() AS error; END CATCH;

BEGIN TRY EXEC dbo.usp_proveedores_consultar @id_proveedor = 999; END TRY        -- no existe
BEGIN CATCH SELECT ERROR_NUMBER() AS codigo, ERROR_MESSAGE() AS error; END CATCH;

BEGIN TRY EXEC dbo.usp_cotizaciones_registrar @id_cliente = 1, @id_usuario = 2, @estado = 'inventado'; END TRY  -- estado no permitido
BEGIN CATCH SELECT ERROR_NUMBER() AS codigo, ERROR_MESSAGE() AS error; END CATCH;
GO

-- =====================================================
-- VERIFICACIÓN: 24 tablas x 5 = 120 procedimientos en este script
-- (125 si también ejecutaste el de clientes)
-- =====================================================
SELECT COUNT(*) AS total_procedimientos FROM sys.procedures WHERE name LIKE 'usp[_]%';

SELECT RIGHT(name, CHARINDEX('_', REVERSE(name)) - 1) AS accion, COUNT(*) AS total
FROM sys.procedures
WHERE name LIKE 'usp[_]%'
GROUP BY RIGHT(name, CHARINDEX('_', REVERSE(name)) - 1)
ORDER BY accion;
GO

USE sgc_estucos_pintura;
GO

-- Debe devolver 125
SELECT COUNT(*) AS total_procedimientos
FROM sys.procedures
WHERE name LIKE 'usp_%';

-- Prueba rápida
EXEC dbo.usp_productos_listar;

SELECT name FROM sys.tables ORDER BY name;