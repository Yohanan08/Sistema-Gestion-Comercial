/**
 * Panel de inicio: indicadores rápidos según los permisos del usuario.
 */
import { ENTIDADES, etiquetaDe } from '../entidades.js';
import { formatearMoneda, formatearFecha } from '../formato.js';
import { puede } from '../sesion.js';
import { esc, cartaDeColores } from '../ui.js';

const INDICADORES = [
  { entidad: 'cliente', titulo: 'Clientes', icono: 'groups', color: 'azul', detalle: (l) => `${l.filter((c) => c.categoria === 'contratista').length} contratistas` },
  { entidad: 'producto', titulo: 'Productos', icono: 'format_paint', color: 'terracota', detalle: (l) => `${l.filter((p) => Number(p.stock_actual) < Number(p.stock_minimo)).length} con stock bajo` },
  { entidad: 'cotizacion', titulo: 'Cotizaciones', icono: 'request_quote', color: 'ocre', detalle: (l) => `${l.filter((c) => c.estado === 'pendiente').length} pendientes` },
  { entidad: 'pedido', titulo: 'Pedidos', icono: 'shopping_cart', color: 'verde', detalle: (l) => `${l.filter((p) => p.estado === 'pendiente_despacho').length} por despachar` },
  { entidad: 'factura_electronica', titulo: 'Facturas', icono: 'receipt_long', color: 'tinta', detalle: (l) => formatearMoneda(l.reduce((s, f) => s + (Number(f.total) || 0), 0)) },
  { entidad: 'usuario', titulo: 'Usuarios', icono: 'badge', color: 'gris', detalle: (l) => `${l.filter((u) => u.estado === 'activo').length} activos` },
];

function saludo() {
  const h = new Date().getHours();
  if (h < 12) return 'Buenos días';
  if (h < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

export async function montarInicio(contenedor, { sesion, catalogos }) {
  const visibles = INDICADORES.filter((i) => puede(sesion, ENTIDADES[i.entidad], 'leer'));
  const nombre = String(sesion.nombre || '').split(' ')[0];

  contenedor.innerHTML = `
    <section class="vista-inicio">
      <div class="bienvenida card">
        <div>
          <p class="miga">Panel principal</p>
          <h1>${saludo()}, ${esc(nombre)}</h1>
          <p class="subtitulo">Ingresó como <b>${esc(sesion.rol)}</b>. Este es el resumen del Sistema de Gestión Comercial.</p>
        </div>
        ${cartaDeColores('grande')}
      </div>
      <div class="row indicadores" id="indicadores">
        ${visibles.map((i) => `
          <div class="col s12 m6 l4">
            <a class="card indicador ${i.color}" href="#/${i.entidad}" data-ind="${i.entidad}">
              <i class="material-icons">${i.icono}</i>
              <div><span class="valor">—</span><span class="titulo">${i.titulo}</span><span class="detalle">Consultando…</span></div>
            </a>
          </div>`).join('') || '<p class="col s12 subtitulo">Su rol no tiene módulos con permiso de lectura.</p>'}
      </div>
      <div class="row">
        <div class="col s12 l6" id="panel-stock"></div>
        <div class="col s12 l6" id="panel-cotizaciones"></div>
      </div>
    </section>`;

  const datos = {};
  await Promise.all(visibles.map(async (i) => {
    const tarjeta = contenedor.querySelector(`[data-ind="${i.entidad}"]`);
    try {
      if (!tarjeta) return;
      const lista = await catalogos.obtener(i.entidad);
      datos[i.entidad] = lista;
      tarjeta.querySelector('.valor').textContent = lista.length;
      tarjeta.querySelector('.detalle').textContent = i.detalle(lista);
    } catch {
      tarjeta.classList.add('sin-datos');
      tarjeta.querySelector('.detalle').textContent = 'Sin conexión con la API';
    }
  }));

  // Si el usuario cambió de vista mientras cargaban los datos, no se pinta nada
  const panelStock = contenedor.querySelector('#panel-stock');
  const panelCot = contenedor.querySelector('#panel-cotizaciones');
  if (!panelStock || !panelCot) return;

  // Productos por debajo del stock mínimo
  if (datos.producto) {
    const bajos = datos.producto.filter((p) => Number(p.stock_actual) < Number(p.stock_minimo));
    panelStock.innerHTML = `
      <div class="card panel">
        <div class="panel-titulo"><i class="material-icons">warning_amber</i><h2>Stock por reponer</h2><a href="#/producto">Ver productos</a></div>
        ${bajos.length ? `<ul class="collection">${bajos.slice(0, 6).map((p) => `
          <li class="collection-item">
            <span><b>${esc(p.nombre)}</b><small>${esc(p.referencia)} · ${esc(p.unidad_medida)}</small></span>
            <span class="estado-chip rojo">${esc(p.stock_actual)} / mín. ${esc(p.stock_minimo)}</span>
          </li>`).join('')}</ul>`
          : '<p class="panel-vacio"><i class="material-icons">task_alt</i>Todos los productos están sobre el stock mínimo.</p>'}
      </div>`;
  }

  // Últimas cotizaciones
  if (datos.cotizacion) {
    let clientes = [];
    try { clientes = await catalogos.obtener('cliente'); } catch { /* opcional */ }
    const ultimas = [...datos.cotizacion].sort((a, b) => String(b.fecha).localeCompare(String(a.fecha))).slice(0, 6);
    panelCot.innerHTML = `
      <div class="card panel">
        <div class="panel-titulo"><i class="material-icons">request_quote</i><h2>Últimas cotizaciones</h2><a href="#/cotizacion">Ver todas</a></div>
        ${ultimas.length ? `<ul class="collection">${ultimas.map((c) => {
          const cli = clientes.find((x) => Number(x.id_cliente) === Number(c.id_cliente));
          return `<li class="collection-item">
            <span><b>${esc(cli ? etiquetaDe(ENTIDADES.cliente, cli) : `Cliente #${c.id_cliente}`)}</b><small>COT-${String(c.id_cotizacion).padStart(4, '0')} · ${esc(formatearFecha(c.fecha, false))}</small></span>
            <span class="monto">${esc(formatearMoneda(c.total))}</span>
          </li>`;
        }).join('')}</ul>` : '<p class="panel-vacio">No hay cotizaciones registradas.</p>'}
      </div>`;
  }

  if (!datos.producto && !datos.cotizacion && visibles.length) {
    panelStock.innerHTML = '';
    panelCot.innerHTML = '';
  }
}

