/**
 * Clase VistaInicio: panel principal con indicadores según los permisos del usuario.
 * Los cálculos los hacen los propios modelos: producto.tieneStockBajo(),
 * usuario.estaActivo(), pedido.estaPendienteDeDespacho()…
 */
import { ENTIDADES } from '../entidades.js';
import { formatearMoneda, formatearFecha } from '../formato.js';
import { esc, cartaDeColores } from '../ui.js';

/** Un indicador del panel (tarjeta con número y detalle). */
class Indicador {
  constructor({ entidad, titulo, icono, color, detalle }) {
    Object.assign(this, { entidad, titulo, icono, color, detalle });
  }

  html() {
    return `
      <div class="col s12 m6 l4">
        <a class="card indicador ${this.color}" href="#/${this.entidad}" data-ind="${this.entidad}">
          <i class="material-icons">${this.icono}</i>
          <div><span class="valor">—</span><span class="titulo">${this.titulo}</span><span class="detalle">Consultando…</span></div>
        </a>
      </div>`;
  }

  /** Muestra la cantidad y el detalle calculado con los objetos del modelo. */
  pintar(tarjeta, lista) {
    tarjeta.querySelector('.valor').textContent = lista.length;
    tarjeta.querySelector('.detalle').textContent = this.detalle(lista);
  }
}

export class VistaInicio {
  static INDICADORES = [
    new Indicador({ entidad: 'cliente', titulo: 'Clientes', icono: 'groups', color: 'azul', detalle: (l) => `${l.filter((c) => c.categoria === 'contratista').length} contratistas` }),
    new Indicador({ entidad: 'producto', titulo: 'Productos', icono: 'format_paint', color: 'terracota', detalle: (l) => `${l.filter((p) => p.tieneStockBajo()).length} con stock bajo` }),
    new Indicador({ entidad: 'cotizacion', titulo: 'Cotizaciones', icono: 'request_quote', color: 'ocre', detalle: (l) => `${l.filter((c) => c.estado === 'pendiente').length} pendientes` }),
    new Indicador({ entidad: 'pedido', titulo: 'Pedidos', icono: 'shopping_cart', color: 'verde', detalle: (l) => `${l.filter((p) => p.estaPendienteDeDespacho()).length} por despachar` }),
    new Indicador({ entidad: 'factura_electronica', titulo: 'Facturas', icono: 'receipt_long', color: 'tinta', detalle: (l) => formatearMoneda(l.reduce((s, f) => s + (Number(f.total) || 0), 0)) }),
    new Indicador({ entidad: 'usuario', titulo: 'Usuarios', icono: 'badge', color: 'gris', detalle: (l) => `${l.filter((u) => u.estaActivo()).length} activos` }),
  ];

  constructor(contenedor, { sesion, catalogos }) {
    this.contenedor = contenedor;
    this.sesion = sesion;
    this.catalogos = catalogos;
    this.datos = {};
  }

  static saludo(hora = new Date().getHours()) {
    if (hora < 12) return 'Buenos días';
    if (hora < 19) return 'Buenas tardes';
    return 'Buenas noches';
  }

  get indicadoresVisibles() {
    return VistaInicio.INDICADORES.filter((i) => this.sesion.puede(ENTIDADES[i.entidad], 'leer'));
  }

  async montar() {
    const visibles = this.indicadoresVisibles;
    const nombre = String(this.sesion.nombre || '').split(' ')[0];
    this.contenedor.innerHTML = `
      <section class="vista-inicio">
        <div class="bienvenida card">
          <div>
            <p class="miga">Panel principal</p>
            <h1>${VistaInicio.saludo()}, ${esc(nombre)}</h1>
            <p class="subtitulo">Ingresó como <b>${esc(this.sesion.rol)}</b>. Este es el resumen del Sistema de Gestión Comercial.</p>
          </div>
          ${cartaDeColores('grande')}
        </div>
        <div class="row indicadores">
          ${visibles.map((i) => i.html()).join('') || '<p class="col s12 subtitulo">Su rol no tiene módulos con permiso de lectura.</p>'}
        </div>
        <div class="row">
          <div class="col s12 l6" id="panel-stock"></div>
          <div class="col s12 l6" id="panel-cotizaciones"></div>
        </div>
      </section>`;

    await Promise.all(visibles.map((i) => this.#cargarIndicador(i)));

    const panelStock = this.contenedor.querySelector('#panel-stock');
    const panelCot = this.contenedor.querySelector('#panel-cotizaciones');
    if (!panelStock || !panelCot) return; // el usuario cambió de vista mientras cargaba
    if (this.datos.producto) panelStock.innerHTML = this.#htmlStock();
    if (this.datos.cotizacion) panelCot.innerHTML = await this.#htmlCotizaciones();
  }

  async #cargarIndicador(indicador) {
    const tarjeta = this.contenedor.querySelector(`[data-ind="${indicador.entidad}"]`);
    if (!tarjeta) return;
    try {
      const lista = await this.catalogos.obtener(indicador.entidad);
      this.datos[indicador.entidad] = lista;
      indicador.pintar(tarjeta, lista);
    } catch {
      tarjeta.classList.add('sin-datos');
      tarjeta.querySelector('.detalle').textContent = 'Sin conexión con la API';
    }
  }

  #htmlStock() {
    const bajos = this.datos.producto.filter((p) => p.tieneStockBajo());
    return `
      <div class="card panel">
        <div class="panel-titulo"><i class="material-icons">warning_amber</i><h2>Stock por reponer</h2><a href="#/producto">Ver productos</a></div>
        ${bajos.length ? `<ul class="collection">${bajos.slice(0, 6).map((p) => `
          <li class="collection-item">
            <span><b>${esc(p.nombre)}</b><small>${esc(p.referencia)} · ${esc(p.unidad_medida)} · faltan ${p.unidadesPorReponer()}</small></span>
            <span class="estado-chip rojo">${esc(p.stock_actual)} / mín. ${esc(p.stock_minimo)}</span>
          </li>`).join('')}</ul>`
          : '<p class="panel-vacio"><i class="material-icons">task_alt</i>Todos los productos están sobre el stock mínimo.</p>'}
      </div>`;
  }

  async #htmlCotizaciones() {
    let clientes = [];
    try { clientes = await this.catalogos.obtener('cliente'); } catch { /* opcional */ }
    const ultimas = [...this.datos.cotizacion].sort((a, b) => String(b.fecha).localeCompare(String(a.fecha))).slice(0, 6);
    return `
      <div class="card panel">
        <div class="panel-titulo"><i class="material-icons">request_quote</i><h2>Últimas cotizaciones</h2><a href="#/cotizacion">Ver todas</a></div>
        ${ultimas.length ? `<ul class="collection">${ultimas.map((c) => {
          const cliente = clientes.find((x) => Number(x.id_cliente) === Number(c.id_cliente));
          return `<li class="collection-item">
            <span><b>${esc(cliente ? cliente.etiqueta() : `Cliente #${c.id_cliente}`)}</b><small>COT-${String(c.id_cotizacion).padStart(4, '0')} · ${esc(formatearFecha(c.fecha, false))}</small></span>
            <span class="monto">${esc(formatearMoneda(c.total))}</span>
          </li>`;
        }).join('')}</ul>` : '<p class="panel-vacio">No hay cotizaciones registradas.</p>'}
      </div>`;
  }
}
