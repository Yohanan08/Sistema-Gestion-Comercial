# Sistema de Gestión Comercial (SGC)

Aplicación web para la gestión comercial de una empresa de estucos, pintura y graniplast: clientes, productos, inventario, cotizaciones, pedidos, despachos, facturación y usuarios.

Proyecto formativo del Técnico en Programación de Software del SENA (ficha 3466401), realizado por **Andersson Herrera Moreno**.

![Panel de inicio](SGC_Frontend/docs/capturas/02-panel-inicio.png)

## Cómo está construido

| Parte | Carpeta | Tecnología |
|---|---|---|
| Base de datos | `base-de-datos/` | SQL Server: 25 tablas y 125 procedimientos almacenados |
| API REST | `SGC_API/` | C#, ASP.NET Web API: 25 controladores |
| Frontend | `SGC_Frontend/` | HTML, CSS, JavaScript, Materialize, Node.js y Express |

El frontend le pide los datos a la API, y la API los consulta o los guarda en SQL Server con procedimientos almacenados.

## Qué hace

- Registrar, consultar, actualizar, listar y eliminar en las 25 tablas.
- Menú y botones según los permisos del rol de cada usuario.
- Rechazo de usuarios bloqueados o inactivos.
- Cálculo de totales e IVA en cotizaciones y facturas.
- Alerta de productos con stock bajo.

## Ver la demostración (sin SQL Server ni Visual Studio)

Requiere Node.js 20 o superior.

```bash
cd SGC_Frontend
npm install
npm run demo
```

Abre http://localhost:3000 e ingresa con `gerente@sgc-estucos.com` y cualquier contraseña de 6 o más caracteres. Los datos son ficticios.

## Ejecutar el proyecto completo

1. Ejecuta `base-de-datos/sgc_completo.sql` en SQL Server Management Studio.
2. Abre `SGC_API/SGC_API.slnx` en Visual Studio, restaura los paquetes NuGet y ejecútalo.
3. En `SGC_Frontend`, ejecuta `npm install` y `npm start`.

## Pruebas

```bash
cd SGC_Frontend
npm test
```

Son 80 pruebas de componentes del frontend.

## Limitaciones y próximos pasos

Es un proyecto de aprendizaje y todavía no está listo para producción:

- La contraseña aún no se verifica en la API.
- Los permisos por rol se aplican en el frontend; falta validarlos también en la API.
- Falta limitar CORS a los dominios autorizados.
