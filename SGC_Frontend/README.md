# SGC · Frontend — Estucos & Pinturas

Frontend web del **Sistema de Gestión Comercial (SGC)** para la empresa de estucos, pintura y graniplast.
Consume la API REST **SGC_API** (ASP.NET Web API + SQL Server `sgc_estucos_pintura`).

**Evidencia:** GA3-220501096-AA2-EV02 · Diseño frontend que cumpla con los requerimientos del proyecto
**Aprendiz:** Andersson Herrera Moreno · Ficha 3466401 · Técnico en Programación de Software (SENA)

---

## 1. Tecnologías

| Capa | Tecnología |
|---|---|
| Estructura | HTML5 semántico (`index.html`, `app.html`, `pruebas.html`) |
| Estilos | CSS3 con variables + **Materialize CSS 1.0** (plantilla Material Design) + Material Icons + Roboto |
| Lógica | JavaScript (ES Modules) con `fetch` hacia la API REST |
| Servidor | **Node.js + Express** (sirve la aplicación y las librerías instaladas con npm) |
| Pruebas | `node:test` (pruebas de componentes y del cliente HTTP) + página de pruebas funcionales en el navegador |

Las dependencias se instalan con **npm** (`npm audit`: 0 vulnerabilidades). Materialize 1.0, Material Icons y Roboto están copiados en `public/vendor`, por lo que la interfaz funciona sin internet y también con Live Server. Materialize no se instala con npm porque su paquete tiene alertas de seguridad sin corrección en componentes que este proyecto no usa (autocompletar).

## 2. Preparación del ambiente

1. Instalar **Visual Studio Code** → https://code.visualstudio.com
2. Instalar **Node.js 20 LTS o superior** (incluye **npm**) → https://nodejs.org
3. Verificar en una terminal:
   ```bash
   node -v
   npm -v
   ```
4. Abrir la carpeta `SGC_Frontend` en VS Code (Archivo → Abrir carpeta) y abrir la terminal integrada (`Ctrl + ñ`).
5. Instalar los módulos:
   ```bash
   npm install
   ```

## 3. Ejecución con la API real (SGC_API)

1. Abrir **SGC_API** en Visual Studio y ejecutarlo (▶ IIS Express). La API queda en `https://localhost:44397/api`.
2. En Chrome abrir una vez `https://localhost:44397/api/rol` y aceptar el certificado de desarrollo si lo pide.
3. En la terminal de VS Code:
   ```bash
   npm start
   ```
4. Abrir **http://localhost:3000** e iniciar sesión.

> También funciona con la extensión **Live Server** de VS Code (clic derecho en `public/index.html` → *Open with Live Server*). Las librerías de Material Design están copiadas en `public/vendor`, por eso cargan aunque no haya internet.

> Si la API corre en otro puerto, use el botón **Conexión API** (login) o el ícono ⚙ (barra superior) para cambiar la URL y **Probar** la conexión.

### Usuarios de prueba (datos de `sgc_completo.sql`)

| Correo | Rol | Resultado esperado |
|---|---|---|
| gerente@sgc-estucos.com | Gerente | Acceso a todo |
| vendedor@sgc-estucos.com | Vendedor | Clientes y ventas; productos solo lectura |
| bodega@sgc-estucos.com | Auxiliar de bodega | Productos e inventario |
| contador@sgc-estucos.com | Contador | Facturación; clientes y ventas solo lectura |
| ti@sgc-estucos.com | Equipo TI | Usuarios y configuración |
| aplicador@sgc-estucos.com | Aplicador | **Bloqueado**: no puede ingresar |
| maestro@sgc-estucos.com | Maestro de obra | **Inactivo**: no puede ingresar |

Contraseña: cualquiera de 6 o más caracteres (ver nota de seguridad abajo).

## 4. Modo demostración (sin Visual Studio)

```bash
npm run demo
```
Levanta el frontend con una **API simulada** en `http://localhost:3000/demo-api` que tiene los mismos datos del script SQL y responde igual que SGC_API (listas en GET, `true/false` en POST/PUT/DELETE). Sirve para mostrar las pantallas si la API no está disponible. Al volver a `npm start`, el frontend regresa automáticamente a `https://localhost:44397/api`.

## 5. Funcionalidades (requerimientos del cliente)

- **Inicio de sesión (E-01):** valida el correo contra `api/usuario`, rechaza cuentas bloqueadas e inactivas y carga los permisos del rol desde `api/rol_permiso` y `api/permiso`.
- **Menú por roles:** solo se muestran los módulos con permiso `leer`; los botones Registrar/Editar/Eliminar aparecen según `escribir` y `eliminar`.
- **Panel de inicio:** indicadores de clientes, productos (stock bajo), cotizaciones pendientes, pedidos por despachar, facturación y usuarios.
- **25 interfaces CRUD**, una por tabla, agrupadas en los 6 módulos del proyecto:
  - E-01 Seguridad y usuarios: usuarios, roles, permisos, permisos por rol, tokens, auditoría
  - E-03 Clientes y catálogo: clientes, productos, listas de precios, precios por lista
  - E-04 Inventario: proveedores, entradas, detalle de entradas, movimientos
  - E-05 Ventas: cotizaciones, detalle de cotizaciones, pedidos, detalle de pedidos, despachos
  - E-02 Documentos y facturación: facturas electrónicas, documentos de proveedor
  - E-06 Configuración: datos de la empresa, impuestos, respaldos, notificaciones
- Cada interfaz tiene: tabla con **buscador**, **ordenamiento**, **paginación**, botón **Registrar**, campo **Consultar por ID**, y por fila **Consultar** (ficha completa del registro), **Editar** y **Eliminar** (con confirmación).
- Formularios con **validación** según la base de datos (obligatorios, longitudes, CHECK, correos, teléfonos, rangos).
- Listas desplegables para las llaves foráneas (muestran nombres, no solo IDs).
- Cálculos automáticos: total de cotización y factura, IVA 19 %, subtotal del detalle, precio tomado del producto.
- Alerta de **stock bajo** en productos.
- Diseño **responsivo** (computador, tableta y celular).

| Acción en pantalla | Método | Ruta |
|---|---|---|
| Cargar tabla | GET | `api/{tabla}` |
| Consultar (botón o por ID) / abrir Editar | GET | `api/{tabla}/{id}` |
| Guardar nuevo | POST | `api/{tabla}` |
| Guardar cambios | PUT | `api/{tabla}` |
| Eliminar | DELETE | `api/{tabla}/{id}` (o `/{id1}/{id2}` en llaves compuestas) |

## 6. Pruebas

### 6.1 Pruebas de componentes (consola)
```bash
npm test
```
Ejecuta **80 pruebas** con el test runner nativo de Node.js: configuración de las 25 entidades, clases y modelos (POO), repositorio, validaciones, conversión de datos, construcción de URLs, cliente HTTP (GET/POST/PUT/DELETE simulados, errores 500, respuesta `false`, sin conexión) y reglas de sesión/permisos.

### 6.2 Pruebas funcionales de las interfaces (navegador)
Abrir **http://localhost:3000/pruebas.html** (o el enlace *Pruebas funcionales* del menú):
- **Probar interfaces (CRUD):** para cada una de las 25 tablas ejecuta contra la API
  `GET lista → POST → GET ubicar → GET/{id} → PUT → GET verificar → DELETE → GET vacío`,
  con datos únicos, y borra el registro de prueba al final.
- **Probar componentes:** ejecuta en el navegador las mismas pruebas de `npm test`.

## 7. Programación orientada a objetos (frontend)

El JavaScript está organizado en clases (ES2022: `class`, `extends`, `static`, campos privados `#`):

| Capa | Clases | Responsabilidad |
|---|---|---|
| Núcleo | `ApiCliente`, `ApiError`, `Entidad`, `RegistroPeticiones` | Comunicación HTTP/JSON con la API, metadatos de cada tabla, registro de peticiones (patrón Observador) |
| Modelos | `Modelo` → `Usuario`, `Rol`, `Permiso`, `Producto`, `Cliente`, `Cotizacion`, `CotizacionDetalle`, `FacturaElectronica`, `Pedido` (+ clase genérica para las demás tablas) | Datos y comportamiento de cada registro: `usuario.verificarAcceso()`, `producto.tieneStockBajo()`, `cotizacion.calcularTotal()`, `modelo.validar()`, `modelo.toJSON()` |
| Servicios | `Repositorio`, `CacheCatalogos`, `ServicioAutenticacion`, `Sesion` | CRUD con objetos del modelo (patrón Repository), caché de listas, inicio de sesión y permisos por rol |
| Vistas | `Aplicacion`, `PantallaLogin`, `VistaInicio`, `VistaCrud`, `PanelPeticiones` | Pantallas y eventos de la interfaz |

Conceptos aplicados: **encapsulamiento** (campos privados `#base`, `#registro`, métodos privados), **herencia** (`Usuario extends Modelo`, `ApiError extends Error`, `ValidacionError extends ApiError`), **polimorfismo** (`calcularDerivados()` y `alerta()` se sobrescriben en cada modelo), **abstracción** (`Repositorio` sirve para cualquier modelo) y **composición** (`Aplicacion` usa `CacheCatalogos`, `VistaCrud` usa `Repositorio`).

El botón ⇄ de la barra superior abre el panel **Peticiones HTTP**, que muestra cada petición al backend: método, URL REST, código de estado, `Content-Type` y el JSON enviado y recibido.

## 8. Estructura del proyecto

```
SGC_Frontend/
├── package.json            Scripts y dependencias (npm)
├── server.js               Servidor Express (puerto 3000)
├── mock-api/               API simulada para el modo demo
├── tests/                  Pruebas con node:test
└── public/                 Aplicación web
    ├── index.html          Inicio de sesión
    ├── app.html            Aplicación (menú + vistas)
    ├── pruebas.html        Pruebas funcionales
    ├── css/estilos.css     Identidad visual (variables en :root)
    └── js/
        ├── nucleo/         ApiCliente, Entidad, RegistroPeticiones
        ├── modelos/        Modelo, Usuario, Producto, Ventas, index (modeloPara)
        ├── servicios/      Repositorio, CacheCatalogos, Autenticacion (Sesion)
        ├── vistas/         VistaCrud, VistaInicio, PanelPeticiones
        ├── app.js          clase Aplicacion (menú y enrutador)
        ├── login.js        clase PantallaLogin
        ├── entidades.js    las 25 tablas como objetos Entidad
        ├── validacion.js   validaciones
        ├── formato.js      moneda, fechas y conversión de tipos
        ├── config.js · api.js · sesion.js · catalogos.js · ui.js
        ├── pruebas.js      ejecutor de pruebas en el navegador
        └── pruebas/        casos de prueba
```

## 9. Buenas prácticas aplicadas

- Módulos ES con responsabilidad única (API, validación, formato, sesión, vistas).
- Configuración por variables (`PORT`, URL de API editable) sin valores repetidos en el código.
- Dependencias con versión exacta en `package.json`; `node_modules` fuera del control de versiones (`.gitignore`).
- Funciones puras sin DOM para poder probarlas con `npm test`.
- Escape de HTML en todos los datos mostrados (evita inyección de código).
- Manejo de errores de red y de la API con mensajes claros para el usuario.
- Accesibilidad: etiquetas en todos los campos, `aria-label` en botones de ícono, contraste AA.

## 10. Notas y solución de problemas

- **"API sin conexión":** verifique que SGC_API esté ejecutándose en Visual Studio, que la URL en ⚙ sea correcta y que el certificado HTTPS esté aceptado (paso 3.2).
- **"La base de datos no permitió…":** la API respondió `false`; suele ser un dato duplicado (NIT, correo, referencia), una llave foránea inexistente o un registro con datos relacionados (los procedimientos almacenados lo impiden).
- **Valores con decimales:** si Windows está en español, C# escribe `1500,5` dentro del `EXECUTE` y SQL Server falla. Solución en SGC_API (`Global.asax.cs`):
  ```csharp
  protected void Application_BeginRequest() {
      System.Threading.Thread.CurrentThread.CurrentCulture = System.Globalization.CultureInfo.InvariantCulture;
  }
  ```
- **Comillas simples ('):** el frontend no las permite porque SGC_API arma el `EXECUTE` concatenando texto. Lo ideal a futuro es usar parámetros (`SqlParameter`) en la capa Data.
- **Seguridad del login:** SGC_API no tiene un endpoint de autenticación ni devuelve el hash de la contraseña, así que el frontend valida correo, estado y permisos, pero la verificación de la contraseña debe implementarse en el backend (por ejemplo `POST api/auth/login`).
