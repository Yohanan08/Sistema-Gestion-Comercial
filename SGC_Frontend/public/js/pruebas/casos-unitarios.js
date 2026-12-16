/**
 * Casos de prueba de los componentes del frontend (sin DOM ni red).
 * Se ejecutan de dos formas:
 *   - En consola:    npm test           (tests/componentes.test.js)
 *   - En navegador:  pruebas.html        (sección «Pruebas de componentes»)
 */
import { ENTIDADES, MODULOS, obtenerEntidad, llaveDe, etiquetaDe, camposEditables } from '../entidades.js';
import { validarCampo, validarRegistro, validarLogin } from '../validacion.js';
import { formatearMoneda, formatearFecha, aValorDeInput, desdeValorDeInput, construirPayload, formatearCelda, normalizarBusqueda, textoBuscable } from '../formato.js';
import { construirUrl } from '../api.js';
import { permisosDelRol, evaluarAcceso, puede } from '../sesion.js';
import { Entidad } from '../nucleo/Entidad.js';
import { RegistroPeticiones } from '../nucleo/RegistroPeticiones.js';
import { Modelo, Usuario, Permiso, LoginError, Producto, Cliente, Cotizacion, CotizacionDetalle, FacturaElectronica, modeloPara } from '../modelos/index.js';
import { Sesion } from '../servicios/Autenticacion.js';

/* Aserciones mínimas que funcionan igual en Node y en el navegador */
function igual(real, esperado, mensaje = '') {
  const a = JSON.stringify(real);
  const b = JSON.stringify(esperado);
  if (a !== b) throw new Error(`${mensaje} Se esperaba ${b} y se obtuvo ${a}`.trim());
}
function verdadero(valor, mensaje = 'La condición no se cumplió.') {
  if (!valor) throw new Error(mensaje);
}
function lanza(fn, mensaje = 'Se esperaba un error.') {
  try { fn(); } catch { return; }
  throw new Error(mensaje);
}

const cliente = ENTIDADES.cliente;
const campo = (ent, nombre) => ent.campos.find((c) => c.name === nombre);

export const CASOS_UNITARIOS = [
  /* ───── Configuración de entidades ───── */
  { grupo: 'Entidades', nombre: 'Están definidas las 25 tablas del SGC', ejecutar: () => igual(Object.keys(ENTIDADES).length, 25) },
  { grupo: 'Entidades', nombre: 'Cada tabla pertenece a un módulo del menú', ejecutar: () => {
    const enMenu = MODULOS.flatMap((m) => m.entidades);
    igual(enMenu.length, 25, 'Total en el menú:');
    for (const id of Object.keys(ENTIDADES)) verdadero(enMenu.includes(id), `${id} no está en el menú.`);
  } },
  { grupo: 'Entidades', nombre: 'Cada tabla tiene llave, columnas y campos', ejecutar: () => {
    for (const e of Object.values(ENTIDADES)) {
      verdadero(e.keys.length >= 1, `${e.id} sin llave`);
      verdadero(e.columnas.length >= 2, `${e.id} sin columnas`);
      verdadero(camposEditables(e).length >= 1, `${e.id} sin campos editables`);
    }
  } },
  { grupo: 'Entidades', nombre: 'Las llaves foráneas apuntan a tablas existentes', ejecutar: () => {
    for (const e of Object.values(ENTIDADES)) {
      for (const c of e.campos.filter((x) => x.type === 'fk')) verdadero(ENTIDADES[c.ref], `${e.id}.${c.name} → ${c.ref} no existe`);
    }
  } },
  { grupo: 'Entidades', nombre: 'Llave compuesta de producto_precio', ejecutar: () => igual(llaveDe(ENTIDADES.producto_precio, { id_producto: 3, id_lista: 2, precio: 1 }), [3, 2]) },
  { grupo: 'Entidades', nombre: 'Etiqueta legible de un registro', ejecutar: () => igual(etiquetaDe(ENTIDADES.producto, { referencia: 'EST-PLA-25', nombre: 'Estuco' }), 'EST-PLA-25 · Estuco') },
  { grupo: 'Entidades', nombre: 'obtenerEntidad devuelve null si no existe', ejecutar: () => igual(obtenerEntidad('no_existe'), null) },

  /* ───── Validaciones ───── */
  { grupo: 'Validación', nombre: 'Campo obligatorio vacío muestra error', ejecutar: () => verdadero(validarCampo(campo(cliente, 'razon_social'), '  ')) },
  { grupo: 'Validación', nombre: 'Longitud máxima VARCHAR(20) del NIT', ejecutar: () => verdadero(validarCampo(campo(cliente, 'nit_cc'), '1'.repeat(21))) },
  { grupo: 'Validación', nombre: 'NIT con letras es rechazado', ejecutar: () => verdadero(validarCampo(campo(cliente, 'nit_cc'), '900ABC')) },
  { grupo: 'Validación', nombre: 'NIT válido con guion', ejecutar: () => igual(validarCampo(campo(cliente, 'nit_cc'), '900123456-1'), null) },
  { grupo: 'Validación', nombre: 'Comilla simple es rechazada (protege el EXECUTE de la API)', ejecutar: () => verdadero(validarCampo(campo(cliente, 'razon_social'), "Pinturas D'Luxe")) },
  { grupo: 'Validación', nombre: 'Correo inválido es rechazado', ejecutar: () => verdadero(validarCampo(campo(cliente, 'correo'), 'correo@mal')) },
  { grupo: 'Validación', nombre: 'Correo válido es aceptado', ejecutar: () => igual(validarCampo(campo(cliente, 'correo'), 'compras@empresa.com'), null) },
  { grupo: 'Validación', nombre: 'Teléfono con letras es rechazado', ejecutar: () => verdadero(validarCampo(campo(cliente, 'telefono'), '310-ABC-1234')) },
  { grupo: 'Validación', nombre: 'Cupo de crédito negativo es rechazado', ejecutar: () => verdadero(validarCampo(campo(cliente, 'cupo_credito'), '-1')) },
  { grupo: 'Validación', nombre: 'Categoría fuera del CHECK es rechazada', ejecutar: () => verdadero(validarCampo(campo(cliente, 'categoria'), 'vip')) },
  { grupo: 'Validación', nombre: 'Cantidad debe ser entero mayor a 0', ejecutar: () => {
    const c = campo(ENTIDADES.pedido_detalle, 'cantidad');
    verdadero(validarCampo(c, '0'), 'Acepta 0'); verdadero(validarCampo(c, '2.5'), 'Acepta decimal'); igual(validarCampo(c, '3'), null);
  } },
  { grupo: 'Validación', nombre: 'Porcentaje de impuesto entre 0 y 100', ejecutar: () => verdadero(validarCampo(campo(ENTIDADES.impuesto, 'porcentaje'), '120')) },
  { grupo: 'Validación', nombre: 'Llave foránea obligatoria sin seleccionar', ejecutar: () => verdadero(validarCampo(campo(ENTIDADES.cotizacion, 'id_cliente'), '')) },
  { grupo: 'Validación', nombre: 'Registro de cliente completo no tiene errores', ejecutar: () => igual(validarRegistro(cliente, {
    tipo_persona: 'natural', razon_social: 'Ana Pérez', nit_cc: '1112223334', direccion: '', telefono: '3001234567',
    correo: 'ana@correo.com', categoria: 'minorista', cupo_credito: '0',
  }), {}) },
  { grupo: 'Validación', nombre: 'Registro vacío reporta todos los obligatorios', ejecutar: () => {
    const errores = validarRegistro(cliente, {});
    for (const n of ['tipo_persona', 'razon_social', 'nit_cc', 'categoria']) verdadero(errores[n], `Falta error en ${n}`);
  } },
  { grupo: 'Validación', nombre: 'Login exige correo y contraseña de 6+', ejecutar: () => {
    const e = validarLogin({ correo: 'x', contrasena: '123' });
    verdadero(e.correo && e.contrasena);
    igual(validarLogin({ correo: 'gerente@sgc-estucos.com', contrasena: '123456' }), {});
  } },

  /* ───── Formato y conversión ───── */
  { grupo: 'Formato', nombre: 'Moneda en pesos colombianos', ejecutar: () => {
    const t = formatearMoneda(42000);
    verdadero(t.includes('42.000') && t.includes('$'), `Formato: ${t}`);
  } },
  { grupo: 'Formato', nombre: 'Fecha de la API a dd/mm/aaaa hh:mm', ejecutar: () => igual(formatearFecha('2026-08-05T10:00:00'), '05/08/2026 10:00') },
  { grupo: 'Formato', nombre: 'Fecha mínima de .NET (0001-01-01) se oculta', ejecutar: () => igual(formatearFecha('0001-01-01T00:00:00'), '') },
  { grupo: 'Formato', nombre: 'Fecha y hora a <input type=datetime-local>', ejecutar: () => igual(aValorDeInput({ type: 'datetime' }, '2026-09-29T21:00:00'), '2026-09-29T21:00') },
  { grupo: 'Formato', nombre: 'Número del formulario a decimal para la API', ejecutar: () => igual(desdeValorDeInput({ type: 'money' }, '1500.555'), 1500.56) },
  { grupo: 'Formato', nombre: 'Campo opcional vacío se envía como null', ejecutar: () => igual(desdeValorDeInput({ type: 'int', nullable: true }, ''), null) },
  { grupo: 'Formato', nombre: 'Referencia se convierte a mayúsculas', ejecutar: () => igual(desdeValorDeInput(campo(ENTIDADES.producto, 'referencia'), 'est-pla-25'), 'EST-PLA-25') },
  { grupo: 'Formato', nombre: 'Payload de edición conserva la llave primaria', ejecutar: () => {
    const p = construirPayload(ENTIDADES.lista_precio, { nombre: 'mayorista' }, { id_lista: 2, nombre: 'x' });
    igual(p, { id_lista: 2, nombre: 'mayorista' });
  } },
  { grupo: 'Formato', nombre: 'Payload tipa enteros y booleanos', ejecutar: () => {
    const p = construirPayload(ENTIDADES.notificacion, { tipo: 'sistema', id_cliente: '3', id_usuario: '', mensaje: 'Hola', enviado: true });
    igual(p, { tipo: 'sistema', id_cliente: 3, id_usuario: null, mensaje: 'Hola', enviado: true });
  } },
  { grupo: 'Formato', nombre: 'Celda de opción muestra la etiqueta', ejecutar: () => igual(formatearCelda(campo(cliente, 'tipo_persona'), 'juridica'), 'Jurídica') },
  { grupo: 'Formato', nombre: 'Búsqueda ignora tildes y mayúsculas', ejecutar: () => verdadero(textoBuscable({ n: 'Ferretería Andina' }).includes(normalizarBusqueda('FERRETERIA'))) },

  /* ───── API y sesión ───── */
  { grupo: 'API', nombre: 'URL para listar', ejecutar: () => igual(construirUrl('https://localhost:44397/api/', 'cliente'), 'https://localhost:44397/api/cliente') },
  { grupo: 'API', nombre: 'URL con id', ejecutar: () => igual(construirUrl('https://localhost:44397/api', 'cliente', [5]), 'https://localhost:44397/api/cliente/5') },
  { grupo: 'API', nombre: 'URL con llave compuesta', ejecutar: () => igual(construirUrl('/api', 'producto_precio', [1, 3]), '/api/producto_precio/1/3') },
  { grupo: 'API', nombre: 'URL sin id lanza error', ejecutar: () => lanza(() => construirUrl('/api', 'cliente', [undefined])) },
  { grupo: 'Sesión', nombre: 'Usuario bloqueado no puede ingresar', ejecutar: () => lanza(() => evaluarAcceso([{ correo: 'a@b.co', estado: 'bloqueado' }], 'a@b.co')) },
  { grupo: 'Sesión', nombre: 'Usuario inactivo no puede ingresar', ejecutar: () => lanza(() => evaluarAcceso([{ correo: 'a@b.co', estado: 'inactivo' }], 'a@b.co')) },
  { grupo: 'Sesión', nombre: 'Correo no registrado es rechazado', ejecutar: () => lanza(() => evaluarAcceso([], 'nadie@b.co')) },
  { grupo: 'Sesión', nombre: 'Correo sin importar mayúsculas', ejecutar: () => igual(evaluarAcceso([{ correo: 'Gerente@SGC.com', estado: 'activo', id_usuario: 1 }], 'gerente@sgc.com').id_usuario, 1) },
  { grupo: 'Sesión', nombre: 'Permisos del rol desde rol_permisos', ejecutar: () => {
    const permisos = [{ id_permiso: 1, modulo: 'clientes', accion: 'leer' }, { id_permiso: 2, modulo: 'clientes', accion: 'escribir' }];
    igual(permisosDelRol(2, [{ id_rol: 2, id_permiso: 1 }, { id_rol: 1, id_permiso: 2 }], permisos), ['clientes:leer']);
  } },
  { grupo: 'Sesión', nombre: 'Rol sin permiso de escritura oculta Registrar', ejecutar: () => {
    const s = { permisos: ['clientes:leer'] };
    verdadero(puede(s, cliente, 'leer')); verdadero(!puede(s, cliente, 'escribir'));
  } },

  /* ───── Programación orientada a objetos ───── */
  { grupo: 'POO', nombre: 'Las 25 entidades son objetos de la clase Entidad', ejecutar: () => verdadero(Object.values(ENTIDADES).every((e) => e instanceof Entidad)) },
  { grupo: 'POO', nombre: 'Entidad arma la ruta REST del recurso', ejecutar: () => igual(ENTIDADES.producto.ruta([7]), 'api/producto/7') },
  { grupo: 'POO', nombre: 'Usuario y Producto heredan de Modelo', ejecutar: () => verdadero(new Usuario() instanceof Modelo && new Producto() instanceof Modelo) },
  { grupo: 'POO', nombre: 'Cada clase conoce su entidad (propiedad estática)', ejecutar: () => igual([Usuario.entidad.id, Producto.entidad.id], ['usuario', 'producto']) },
  { grupo: 'POO', nombre: 'Modelo.desde crea una instancia desde JSON', ejecutar: () => {
    const p = Producto.desde({ id_producto: 3, referencia: 'GRA-FAC-25' });
    verdadero(p instanceof Producto); igual(p.llave(), [3]); verdadero(Producto.desde(p) === p, 'Debe reutilizar la instancia.');
  } },
  { grupo: 'POO', nombre: 'Usuario: estado activo y bloqueado', ejecutar: () => {
    verdadero(new Usuario({ estado: 'activo' }).estaActivo()); verdadero(new Usuario({ estado: 'BLOQUEADO' }).estaBloqueado());
  } },
  { grupo: 'POO', nombre: 'Usuario bloqueado lanza LoginError (herencia de Error)', ejecutar: () => {
    try { new Usuario({ estado: 'bloqueado' }).verificarAcceso(); } catch (e) { verdadero(e instanceof LoginError && e instanceof Error); return; }
    throw new Error('No lanzó el error.');
  } },
  { grupo: 'POO', nombre: 'Usuario calcula sus iniciales', ejecutar: () => igual(new Usuario({ nombre_completo: 'Ricardo Alberto Salazar' }).iniciales(), 'RA') },
  { grupo: 'POO', nombre: 'Permiso genera su clave modulo:accion', ejecutar: () => igual(new Permiso({ modulo: 'productos', accion: 'leer' }).clave(), 'productos:leer') },
  { grupo: 'POO', nombre: 'Producto detecta stock bajo y unidades por reponer', ejecutar: () => {
    const p = new Producto({ stock_actual: 40, stock_minimo: 45 });
    verdadero(p.tieneStockBajo()); igual(p.unidadesPorReponer(), 5); igual(p.alerta(), 'Stock bajo');
    igual(new Producto({ stock_actual: 50, stock_minimo: 45 }).alerta(), null);
  } },
  { grupo: 'POO', nombre: 'Producto calcula el precio con IVA 19 %', ejecutar: () => igual(new Producto({ precio_base: 100000 }).precioConIva(), 119000) },
  { grupo: 'POO', nombre: 'Cliente calcula su cupo disponible', ejecutar: () => igual(new Cliente({ cupo_credito: 10000000, saldo_actual: 2656080 }).cupoDisponible(), 7343920) },
  { grupo: 'POO', nombre: 'Cotización calcula IVA y total (polimorfismo)', ejecutar: () => {
    const c = new Cotizacion({ subtotal: 1000000, iva: 190000 });
    igual(c.calcularIva(), 190000); igual(c.calcularDerivados(), { total: 1190000 });
  } },
  { grupo: 'POO', nombre: 'Detalle de cotización calcula su subtotal', ejecutar: () => igual(new CotizacionDetalle({ cantidad: 3, precio_unitario: 52000 }).calcularDerivados(), { subtotal: 156000 }) },
  { grupo: 'POO', nombre: 'Factura descuenta las retenciones del total', ejecutar: () => igual(new FacturaElectronica({ subtotal: 2541500, iva: 482885, retefuente: 63537.5, reteiva: 72432.75 }).calcularTotal(), 2888414.75) },
  { grupo: 'POO', nombre: 'Modelo genérico para tablas sin clase propia', ejecutar: () => {
    const Proveedor = modeloPara('proveedor');
    verdadero(new Proveedor() instanceof Modelo); igual(Proveedor.entidad.id, 'proveedor'); verdadero(modeloPara('proveedor') === Proveedor, 'Debe reutilizar la clase.');
  } },
  { grupo: 'POO', nombre: 'toJSON convierte el objeto al formato JSON de la API', ejecutar: () => {
    const json = JSON.parse(JSON.stringify(new Producto({ id_producto: 2, referencia: 'est-pla-25', nombre: 'Estuco', unidad_medida: 'Bulto', precio_base: '42000', stock_minimo: '40', stock_actual: '150', es_quimico: true, activo: true })));
    igual([json.id_producto, json.referencia, json.precio_base, json.stock_actual], [2, 'EST-PLA-25', 42000, 150]);
  } },
  { grupo: 'POO', nombre: 'El modelo se valida a sí mismo', ejecutar: () => {
    verdadero(!new Cliente({ razon_social: '' }).esValido());
    verdadero(new Cliente({ tipo_persona: 'natural', razon_social: 'Ana', nit_cc: '123', categoria: 'minorista', cupo_credito: 0 }).esValido());
  } },
  { grupo: 'POO', nombre: 'Sesion decide permisos por rol', ejecutar: () => {
    const s = new Sesion({ permisos: ['usuarios:leer'] });
    verdadero(s.puede(ENTIDADES.usuario, 'leer')); verdadero(!s.puede(ENTIDADES.usuario, 'eliminar'));
  } },
  { grupo: 'POO', nombre: 'RegistroPeticiones avisa a sus suscriptores (Observador)', ejecutar: () => {
    const r = new RegistroPeticiones(2); let avisos = 0;
    r.suscribir(() => { avisos++; });
    r.agregar({ metodo: 'GET' }); r.agregar({ metodo: 'POST' }); r.agregar({ metodo: 'PUT' });
    igual([avisos, r.total, r.peticiones[0].metodo], [3, 2, 'PUT']);
  } },
];

/** Ejecuta todos los casos y devuelve los resultados. */
export function ejecutarCasosUnitarios() {
  return CASOS_UNITARIOS.map((caso) => {
    const inicio = performance.now();
    try {
      caso.ejecutar();
      return { ...caso, ok: true, ms: performance.now() - inicio };
    } catch (e) {
      return { ...caso, ok: false, error: e.message, ms: performance.now() - inicio };
    }
  });
}
