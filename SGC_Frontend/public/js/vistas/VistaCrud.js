/**
 * Clase VistaCrud: pantalla genérica con tabla, buscador, paginación y formulario.
 * Se usa para las 25 tablas del SGC. Trabaja con un Repositorio y la clase de modelo
 * de la entidad (Usuario, Producto, Cliente…), así que la tabla y los formularios
 * manejan objetos, no JSON suelto.
 *
 *  Listar     -> repositorio.listar()      GET    api/{entidad}
 *  Consultar  -> repositorio.obtener(id)   GET    api/{entidad}/{id}
 *  Registrar  -> repositorio.registrar(m)  POST   api/{entidad}
 *  Actualizar -> repositorio.actualizar(m) PUT    api/{entidad}
 *  Eliminar   -> repositorio.eliminar(m)   DELETE api/{entidad}/{id}
 */
import { ENTIDADES } from '../entidades.js';
import { validarRegistro, validarCampo } from '../validacion.js';
import { aValorDeInput, construirPayload, formatearCelda, textoBuscable, normalizarBusqueda } from '../formato.js';
import { ValidacionError } from '../servicios/Repositorio.js';
import { esc, $, $$, notificar, notificarError, confirmar, cargando, estadoVacio } from '../ui.js';

const COLOR_ESTADO = {
  activo: 'verde', exitoso: 'verde', validada: 'verde', aprobada: 'verde', entregado: 'verde', convertida: 'azul',
  pendiente: 'ocre', pendiente_despacho: 'ocre', generada: 'azul', despachado: 'azul', inactivo: 'gris',
  bloqueado: 'rojo', rechazada: 'rojo', cancelado: 'rojo', fallido: 'rojo',
  entrada: 'verde', salida: 'rojo', natural: 'gris', juridica: 'azul',
  minorista: 'gris', mayorista: 'azul', contratista: 'ocre',
};
const NUMERICOS = ['money', 'decimal', 'int'];

export class VistaCrud {
  static POR_PAGINA = 10;

  /**
   * @param {HTMLElement} contenedor elemento donde se dibuja la vista
   * @param {import('../nucleo/Entidad.js').Entidad} entidad tabla que se administra
   * @param {{ sesion, catalogos, modulo, alCambiarConexion }} ctx dependencias
   */
  constructor(contenedor, entidad, { sesion, catalogos, modulo, alCambiarConexion } = {}) {
    this.contenedor = contenedor;
    this.entidad = entidad;
    this.sesion = sesion;
    this.catalogos = catalogos;
    this.modulo = modulo;
    this.alCambiarConexion = alCambiarConexion;
    this.repositorio = catalogos.repositorio(entidad.id);
    this.Modelo = this.repositorio.Modelo;
    this.permisos = {
      escribir: sesion.puede(entidad, 'escribir'),
      eliminar: sesion.puede(entidad, 'eliminar'),
    };
    this.estado = { registros: [], vista: [], filtro: '', pagina: 1, orden: { campo: entidad.keys[0], asc: false } };
    this.temporizador = null;
  }

  /* ═════════════ Dibujo inicial ═════════════ */

  async montar() {
    const e = this.entidad;
    this.contenedor.innerHTML = `
      <section class="vista-crud" data-entidad="${e.id}" data-modelo="${esc(this.Modelo.name)}">
        <div class="encabezado-vista">
          <div class="titulo-vista">
            <span class="icono-vista"><i class="material-icons">${e.icono}</i></span>
            <div>
              <p class="miga">${esc(this.modulo?.nombre || '')} · ${esc(this.modulo?.epica || '')}</p>
              <h1>${esc(e.nombre)}</h1>
              <p class="subtitulo">${esc(e.descripcion)}</p>
            </div>
          </div>
          ${this.permisos.escribir ? `
            <button class="btn waves-effect waves-light btn-primario" id="btn-registrar">
              <i class="material-icons left">add</i>Registrar ${esc(e.singular)}
            </button>` : '<span class="chip chip-solo-lectura"><i class="material-icons">visibility</i>Solo lectura</span>'}
        </div>

        <div class="card tarjeta-tabla">
          <div class="barra-tabla">
            <div class="buscador">
              <i class="material-icons">search</i>
              <input type="search" id="buscar" placeholder="Buscar en ${esc(e.nombre.toLowerCase())}…" aria-label="Buscar" autocomplete="off">
            </div>
            <form class="consulta-id" id="form-consulta" novalidate title="GET ${esc(e.ruta(['{id}']))}">
              ${e.keys.map((k) => `<input type="number" min="1" step="1" name="${k}" placeholder="${e.esLlaveCompuesta ? esc(e.campo(k).label) : 'ID'}" aria-label="${esc(k)}" required>`).join('')}
              <button type="submit" class="btn-small waves-effect btn-consultar"><i class="material-icons left">manage_search</i>Consultar</button>
            </form>
            <span class="contador" id="contador"></span>
            <button class="btn-flat waves-effect tooltipped" id="btn-recargar" data-tooltip="Recargar (GET)" aria-label="Recargar">
              <i class="material-icons">refresh</i>
            </button>
          </div>
          <div id="zona-tabla">${cargando(`Consultando ${e.nombre.toLowerCase()}…`)}</div>
          <div class="pie-tabla"><ul class="pagination" id="paginacion"></ul></div>
        </div>
      </section>`;

    this.zona = $('#zona-tabla', this.contenedor);
    window.M.Tooltip.init(this.contenedor.querySelectorAll('.tooltipped'));
    this.#enlazarEventos();
    await this.cargar();
  }

  /* ═════════════ Datos ═════════════ */

  async cargar() {
    this.zona.innerHTML = cargando(`Consultando ${this.entidad.nombre.toLowerCase()}…`);
    try {
      const [registros] = await Promise.all([
        this.repositorio.listar(),
        ...this.entidad.referencias(true).map((r) => this.catalogos.obtener(r).catch(() => [])),
      ]);
      this.estado.registros = registros;
      this.catalogos.fijar(this.entidad.id, registros);
      this.pintar();
    } catch (e) {
      if (!this.zona.isConnected) return;
      this.zona.innerHTML = estadoVacio({
        icono: 'cloud_off', titulo: 'No fue posible cargar la información', texto: esc(e.message),
        accion: '<button class="btn-flat waves-effect" id="btn-reintentar"><i class="material-icons left">refresh</i>Reintentar</button>',
      });
      $('#btn-reintentar', this.zona)?.addEventListener('click', () => this.cargar());
      $('#contador', this.contenedor).textContent = '';
      $('#paginacion', this.contenedor).innerHTML = '';
      this.alCambiarConexion?.(false);
    }
  }

  /** Función que convierte un id de llave foránea en un texto legible. */
  etiquetaFk(campo) {
    return (valor) => {
      const reg = this.catalogos.buscar(campo.ref, valor);
      return reg ? ENTIDADES[campo.ref].etiquetaDe(reg) : `#${valor}`;
    };
  }

  /** Registros filtrados por el buscador y ordenados por la columna elegida. */
  filtrados() {
    const { filtro, orden, registros } = this.estado;
    const q = normalizarBusqueda(filtro);
    let lista = registros;
    if (q) {
      lista = lista.filter((r) => textoBuscable(r).includes(q) || this.entidad.columnas.some((c) => {
        const campo = this.entidad.campo(c);
        return campo.type === 'fk' && normalizarBusqueda(this.etiquetaFk(campo)(r[c])).includes(q);
      }));
    }
    return [...lista].sort((a, b) => {
      const x = a[orden.campo]; const y = b[orden.campo];
      const r = typeof x === 'number' && typeof y === 'number' ? x - y : String(x ?? '').localeCompare(String(y ?? ''), 'es', { numeric: true });
      return orden.asc ? r : -r;
    });
  }

  /* ═════════════ Tabla ═════════════ */

  celda(nombre, registro) {
    const campo = this.entidad.campo(nombre);
    const valor = registro[nombre];
    if (campo.type === 'id') return `<span class="id">${esc(valor)}</span>`;
    if (campo.type === 'select' && valor) {
      return `<span class="estado-chip ${COLOR_ESTADO[valor] || 'gris'}">${esc(formatearCelda(campo, valor))}</span>`;
    }
    if (campo.type === 'bool') {
      const si = aValorDeInput(campo, valor);
      return `<i class="material-icons bool ${si ? 'si' : 'no'}" title="${si ? 'Sí' : 'No'}">${si ? 'check_circle' : 'remove_circle_outline'}</i>`;
    }
    const texto = formatearCelda(campo, valor, campo.type === 'fk' ? this.etiquetaFk(campo) : null);
    const clase = NUMERICOS.includes(campo.type) ? 'num' : '';
    const largo = texto.length > 48 ? ` title="${esc(texto)}"` : '';
    return `<span class="${clase}"${largo}>${esc(texto.length > 48 ? `${texto.slice(0, 46)}…` : texto)}</span>`;
  }

  pintar() {
    if (!this.zona.isConnected) return; // la vista ya fue reemplazada por otra
    const { estado, entidad, permisos } = this;
    const lista = this.filtrados();
    const total = lista.length;
    const paginas = Math.max(1, Math.ceil(total / VistaCrud.POR_PAGINA));
    estado.pagina = Math.min(estado.pagina, paginas);
    const desde = (estado.pagina - 1) * VistaCrud.POR_PAGINA;
    const pagina = lista.slice(desde, desde + VistaCrud.POR_PAGINA);
    estado.vista = lista;

    $('#contador', this.contenedor).textContent = estado.filtro
      ? `${total} de ${estado.registros.length} registros`
      : `${total} registro${total === 1 ? '' : 's'}`;

    if (!total) {
      this.zona.innerHTML = estadoVacio(estado.filtro
        ? { icono: 'search_off', titulo: 'Sin resultados', texto: `Ningún registro coincide con «${esc(estado.filtro)}».` }
        : { icono: entidad.icono, titulo: `Aún no hay ${entidad.nombre.toLowerCase()}`, texto: permisos.escribir ? 'Use el botón Registrar para crear el primero.' : '' });
      $('#paginacion', this.contenedor).innerHTML = '';
      return;
    }

    this.zona.innerHTML = `
      <div class="tabla-scroll">
        <table class="highlight tabla-datos">
          <thead><tr>
            ${entidad.columnas.map((c) => {
              const campo = entidad.campo(c);
              const activo = estado.orden.campo === c;
              const etiqueta = campo.type === 'id' ? 'ID' : campo.label;
              return `<th data-col="${c}" class="${activo ? 'ordenada' : ''} ${NUMERICOS.includes(campo.type) ? 'num' : ''}">
                <button class="orden" aria-label="Ordenar por ${esc(etiqueta)}">${esc(etiqueta)}<i class="material-icons">${activo ? (estado.orden.asc ? 'arrow_upward' : 'arrow_downward') : 'unfold_more'}</i></button></th>`;
            }).join('')}
            <th class="col-ops">Operaciones</th>
          </tr></thead>
          <tbody>
            ${pagina.map((r, i) => {
              const alerta = r.alerta?.();
              return `<tr data-fila="${desde + i}" class="${alerta ? 'fila-alerta' : ''}">
                ${entidad.columnas.map((c, j) => `<td>${this.celda(c, r)}${j === 1 && alerta ? ` <span class="estado-chip rojo mini">${esc(alerta)}</span>` : ''}</td>`).join('')}
                <td class="col-ops"><div class="ops">
                  <button class="btn-small btn-consultar waves-effect" data-accion="consultar" data-i="${desde + i}"><i class="material-icons left">visibility</i>Consultar</button>
                  ${permisos.escribir && !entidad.sinEdicion ? `<button class="btn-small btn-editar waves-effect" data-accion="editar" data-i="${desde + i}"><i class="material-icons left">edit</i>Editar</button>` : ''}
                  ${permisos.eliminar ? `<button class="btn-small btn-eliminar waves-effect" data-accion="eliminar" data-i="${desde + i}"><i class="material-icons left">delete</i>Eliminar</button>` : ''}
                </div></td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>`;
    this.#pintarPaginacion(paginas);
  }

  #pintarPaginacion(paginas) {
    const pag = $('#paginacion', this.contenedor);
    const actual = this.estado.pagina;
    if (paginas <= 1) { pag.innerHTML = ''; return; }
    const item = (p, contenido, deshabilitado = false, activo = false) =>
      `<li class="${deshabilitado ? 'disabled' : activo ? 'active' : 'waves-effect'}"><a href="#!" data-pag="${p}">${contenido}</a></li>`;
    let html = item(actual - 1, '<i class="material-icons">chevron_left</i>', actual === 1);
    for (let p = 1; p <= paginas; p++) {
      if (paginas > 7 && p > 2 && p < paginas - 1 && Math.abs(p - actual) > 1) {
        if (!html.endsWith('…</a></li>')) html += '<li class="disabled"><a>…</a></li>';
        continue;
      }
      html += item(p, p, false, p === actual);
    }
    html += item(actual + 1, '<i class="material-icons">chevron_right</i>', actual === paginas);
    pag.innerHTML = html;
  }

  /* ═════════════ Formulario (Registrar / Editar) ═════════════ */

  async abrirFormulario(original) {
    const e = this.entidad;
    const modal = $('#modal-formulario');
    const instancia = window.M.Modal.getInstance(modal);
    const editando = Boolean(original);
    $('#form-titulo', modal).textContent = editando ? `Editar ${e.singular}` : `Registrar ${e.singular}`;
    $('#form-subtitulo', modal).textContent = editando
      ? `${e.esLlaveCompuesta ? 'Registro' : 'ID'} ${original.llave().join(' · ')} — PUT ${e.ruta()}`
      : `POST ${e.ruta()}`;
    $('#form-icono', modal).textContent = editando ? 'edit' : e.icono;
    const cuerpo = $('#form-cuerpo', modal);
    cuerpo.innerHTML = cargando('Preparando formulario…');
    instancia.open();

    let registro = original;
    try {
      const tareas = e.referencias().map((r) => this.catalogos.obtener(r));
      if (editando) tareas.unshift(this.repositorio.obtener(original.llave()).then((r) => { registro = r || original; }));
      await Promise.all(tareas);
    } catch (err) {
      cuerpo.innerHTML = estadoVacio({ icono: 'cloud_off', titulo: 'No se pudo preparar el formulario', texto: esc(err.message) });
      return;
    }

    cuerpo.innerHTML = `<div class="row">${e.camposEditables().map((c) => this.htmlCampo(c, registro, editando)).join('')}</div>`;
    window.M.updateTextFields();
    $$('textarea', cuerpo).forEach((t) => window.M.textareaAutoResize(t));
    this.#enlazarFormulario(cuerpo);
    setTimeout(() => $('input:not([disabled]), select:not([disabled]), textarea', cuerpo)?.focus(), 250);

    const btn = $('#form-guardar', modal);
    $('#form-registro', modal).onsubmit = async (ev) => {
      ev.preventDefault();
      const valores = this.leerFormulario(cuerpo);
      const errores = validarRegistro(e, valores);
      this.mostrarErrores(cuerpo, errores);
      if (Object.keys(errores).length) {
        notificar('Revise los campos marcados en rojo.', 'error');
        return;
      }
      // Se crea el objeto del modelo (Usuario, Producto…) con los datos ya convertidos
      const modelo = this.Modelo.desde(construirPayload(e, valores, editando ? registro : null));
      btn.disabled = true;
      try {
        if (editando) await this.repositorio.actualizar(modelo);
        else await this.repositorio.registrar(modelo);
        notificar(editando ? `Cambios guardados (${e.singular}).` : `Registro creado (${e.singular}).`);
        instancia.close();
        this.catalogos.invalidar(e.id);
        await this.cargar();
      } catch (err) {
        if (err instanceof ValidacionError) this.mostrarErrores(cuerpo, err.errores);
        notificarError(err);
      } finally {
        btn.disabled = false;
      }
    };
  }

  htmlCampo(c, registro, editando) {
    const id = `f-${c.name}`;
    let valor = registro ? aValorDeInput(c, registro[c.name]) : undefined;
    if (!editando) {
      valor = c.default !== undefined ? aValorDeInput(c, c.default) : '';
      if (c.usuarioActual && this.sesion?.id_usuario) valor = String(this.sesion.id_usuario);
    }
    const bloqueada = editando && this.entidad.keys.includes(c.name); // llaves compuestas no se cambian
    const ancho = c.type === 'textarea' ? 's12' : 's12 m6';
    const req = c.required ? ' <b class="req" aria-hidden="true">*</b>' : '';
    const ayuda = `<span class="helper-text" data-error="" data-success="">${esc(c.ayuda || '')}</span>`;
    const icono = c.icon ? `<i class="material-icons prefix">${c.icon}</i>` : '';

    if (c.type === 'bool') {
      return `<div class="col ${ancho} campo-switch">
        <span class="etiqueta-fija">${esc(c.label)}</span>
        <div class="switch"><label>No<input type="checkbox" id="${id}" name="${c.name}" ${valor ? 'checked' : ''}><span class="lever"></span>Sí</label></div>
      </div>`;
    }

    if (c.type === 'select' || c.type === 'fk') {
      let opciones;
      if (c.type === 'fk') {
        const ref = ENTIDADES[c.ref];
        opciones = this.catalogos.lista(c.ref).map((r) => ({ value: String(r[ref.keys[0]]), label: ref.etiquetaDe(r) }));
      } else {
        opciones = c.options.map((o) => ({ value: String(o.value), label: o.label }));
      }
      const vacia = c.required ? `<option value="" disabled ${!valor ? 'selected' : ''}>Seleccione…</option>` : (opciones.some((o) => o.value === '') ? '' : '<option value="">— Ninguno —</option>');
      if (valor && !opciones.some((o) => o.value === String(valor))) opciones.push({ value: String(valor), label: String(valor) });
      return `<div class="input-field col ${ancho} campo-select">
        <select class="browser-default" id="${id}" name="${c.name}" ${bloqueada ? 'disabled' : ''}>
          ${vacia}
          ${opciones.map((o) => `<option value="${esc(o.value)}" ${String(valor) === o.value ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}
        </select>
        <label for="${id}" class="active">${esc(c.label)}${req}</label>
        ${ayuda}
      </div>`;
    }

    if (c.type === 'textarea') {
      return `<div class="input-field col ${ancho}">
        <textarea id="${id}" name="${c.name}" class="materialize-textarea" ${c.maxLength ? `data-length="${c.maxLength}"` : ''}>${esc(valor)}</textarea>
        <label for="${id}" class="${valor ? 'active' : ''}">${esc(c.label)}${req}</label>
        ${ayuda}
      </div>`;
    }

    const tipos = { email: 'email', tel: 'tel', password: 'password', int: 'number', decimal: 'number', money: 'number', date: 'date', datetime: 'datetime-local' };
    const tipo = tipos[c.type] || 'text';
    const attrs = [
      c.maxLength && tipo !== 'number' ? `maxlength="${c.maxLength}"` : '',
      c.min !== undefined ? `min="${c.min}"` : '',
      c.max !== undefined ? `max="${c.max}"` : '',
      tipo === 'number' ? `step="${c.step || (c.type === 'int' ? '1' : '0.01')}"` : '',
      c.sugerencias ? `list="dl-${c.name}"` : '',
      c.type === 'password' ? 'autocomplete="new-password"' : 'autocomplete="off"',
      c.calculado ? 'data-calculado="1"' : '',
    ].filter(Boolean).join(' ');
    const fija = ['date', 'datetime'].includes(c.type) || valor !== '' ? 'active' : '';
    const prefijo = c.type === 'money' ? '<i class="material-icons prefix">attach_money</i>' : icono;
    const botonIva = c.ivaDe ? `<button type="button" class="btn-flat boton-iva tooltipped" data-iva="${c.name}" data-base="${c.ivaDe}" data-tooltip="Calcular IVA 19 %">19 %</button>` : '';
    const datalist = c.sugerencias ? `<datalist id="dl-${c.name}">${c.sugerencias.map((s) => `<option value="${esc(s)}">`).join('')}</datalist>` : '';
    return `<div class="input-field col ${ancho} ${c.calculado ? 'campo-calculado' : ''} ${botonIva ? 'con-boton' : ''}">
      ${prefijo}
      <input type="${tipo}" id="${id}" name="${c.name}" value="${esc(c.type === 'password' && editando ? '' : valor)}" ${attrs} ${bloqueada ? 'disabled' : ''}>
      <label for="${id}" class="${fija}">${esc(c.label)}${req}</label>
      ${botonIva}${datalist}
      ${c.calculado ? '<span class="helper-text">Se calcula automáticamente; puede ajustarlo.</span>' : ayuda}
    </div>`;
  }

  leerFormulario(cuerpo) {
    const valores = {};
    for (const c of this.entidad.camposEditables()) {
      const el = $(`#f-${c.name}`, cuerpo);
      if (el) valores[c.name] = c.type === 'bool' ? el.checked : el.value;
    }
    return valores;
  }

  mostrarErrores(cuerpo, errores) {
    for (const c of this.entidad.camposEditables()) {
      const el = $(`#f-${c.name}`, cuerpo);
      if (!el || c.type === 'bool') continue;
      const ayuda = el.closest('.input-field')?.querySelector('.helper-text');
      if (errores[c.name]) {
        el.classList.add('invalid'); el.classList.remove('valid');
        if (ayuda) ayuda.dataset.error = errores[c.name];
      } else {
        el.classList.remove('invalid');
      }
    }
  }

  /** Pide al modelo los campos calculados (total, subtotal…) y los pone en el formulario. */
  recalcular(cuerpo) {
    const derivados = this.Modelo.desde(this.leerFormulario(cuerpo)).calcularDerivados();
    for (const [campo, valor] of Object.entries(derivados)) {
      const el = $(`#f-${campo}`, cuerpo);
      if (el) {
        el.value = String(valor);
        el.nextElementSibling?.classList.add('active');
      }
    }
  }

  #enlazarFormulario(cuerpo) {
    window.M.Tooltip.init(cuerpo.querySelectorAll('.tooltipped'));
    cuerpo.addEventListener('input', (ev) => {
      if (ev.target.dataset.calculado) return; // permite ajustar el total a mano
      this.recalcular(cuerpo);
      const c = this.entidad.campos.find((f) => `f-${f.name}` === ev.target.id);
      if (c && ev.target.classList.contains('invalid') && !validarCampo(c, ev.target.value)) ev.target.classList.remove('invalid');
    });
    cuerpo.addEventListener('change', (ev) => {
      const c = this.entidad.campos.find((f) => `f-${f.name}` === ev.target.id);
      if (c?.copiaPrecio && ev.target.value) {
        const producto = this.catalogos.buscar(c.ref, ev.target.value);
        const destino = $(`#f-${c.copiaPrecio}`, cuerpo);
        if (producto && destino) {
          destino.value = String(producto.precio_base);
          destino.nextElementSibling?.classList.add('active');
          this.recalcular(cuerpo);
        }
      }
      if (c) ev.target.classList.remove('invalid');
    });
    $$('.boton-iva', cuerpo).forEach((b) => b.addEventListener('click', () => {
      const base = Number($(`#f-${b.dataset.base}`, cuerpo).value) || 0;
      const destino = $(`#f-${b.dataset.iva}`, cuerpo);
      destino.value = String(Math.round(base * 0.19 * 100) / 100);
      destino.parentElement.querySelector('label')?.classList.add('active');
      this.recalcular(cuerpo);
    }));
  }

  /* ═════════════ Eliminar ═════════════ */

  async eliminar(registro) {
    const e = this.entidad;
    const llave = registro.llave();
    const etiqueta = e.etiqueta ? registro.etiqueta() : `registro ${llave.join(' · ')}`;
    const ok = await confirmar({
      titulo: `Eliminar ${e.singular}`,
      mensaje: `¿Desea eliminar <b>${esc(etiqueta)}</b>?<br><small>Se enviará <code>DELETE ${esc(e.ruta(llave))}</code>. Esta acción no se puede deshacer.</small>`,
    });
    if (!ok) return;
    try {
      await this.repositorio.eliminar(registro);
      notificar(`Registro eliminado (${e.singular}).`);
      this.catalogos.invalidar(e.id);
      await this.cargar();
    } catch (err) {
      notificarError(err);
    }
  }

  /* ═════════════ Consultar ═════════════ */

  async consultar(llaves) {
    const e = this.entidad;
    const modal = $('#modal-detalle');
    const instancia = window.M.Modal.getInstance(modal);
    $('#detalle-titulo', modal).textContent = `Consultar ${e.singular}`;
    $('#detalle-icono', modal).textContent = e.icono;
    $('#detalle-ruta', modal).textContent = `GET ${e.ruta(llaves)}`;
    const cuerpo = $('#detalle-cuerpo', modal);
    const pie = $('#detalle-acciones', modal);
    pie.innerHTML = '';
    cuerpo.innerHTML = cargando('Consultando registro…');
    instancia.open();
    try {
      const [registro] = await Promise.all([
        this.repositorio.obtener(llaves),
        ...e.referencias().map((r) => this.catalogos.obtener(r).catch(() => [])),
      ]);
      if (!registro) {
        cuerpo.innerHTML = estadoVacio({ icono: 'search_off', titulo: 'Registro no encontrado', texto: `No existe ${esc(e.singular)} con ${e.esLlaveCompuesta ? 'esa llave' : `ID ${esc(llaves[0])}`}.` });
        return;
      }
      const nombres = [...e.keys, ...e.campos.map((c) => c.name).filter((n) => !e.keys.includes(n))]
        .filter((n) => n !== 'contrasena_hash');
      cuerpo.innerHTML = `<dl class="detalle-registro">${nombres.map((n) => {
        const campo = e.campo(n);
        const etiqueta = campo.type === 'id' ? `ID (${n})` : campo.label;
        const valor = formatearCelda(campo, registro[n], campo.type === 'fk' ? this.etiquetaFk(campo) : null);
        return `<div><dt>${esc(etiqueta)}</dt><dd>${esc(valor)}</dd></div>`;
      }).join('')}</dl>`;
      if (this.permisos.escribir && !e.sinEdicion) {
        pie.insertAdjacentHTML('beforeend', '<button class="btn waves-effect btn-editar" data-det="editar"><i class="material-icons left">edit</i>Editar</button>');
      }
      if (this.permisos.eliminar) {
        pie.insertAdjacentHTML('beforeend', '<button class="btn waves-effect btn-eliminar" data-det="eliminar"><i class="material-icons left">delete</i>Eliminar</button>');
      }
      pie.onclick = (ev) => {
        const b = ev.target.closest('[data-det]');
        if (!b) return;
        instancia.close();
        setTimeout(() => (b.dataset.det === 'editar' ? this.abrirFormulario(registro) : this.eliminar(registro)), 250);
      };
    } catch (err) {
      cuerpo.innerHTML = estadoVacio({ icono: 'cloud_off', titulo: 'No fue posible consultar', texto: esc(err.message) });
    }
  }

  /* ═════════════ Eventos ═════════════ */

  #enlazarEventos() {
    const c = this.contenedor;
    $('#form-consulta', c).addEventListener('submit', (ev) => {
      ev.preventDefault();
      const entradas = [...ev.target.querySelectorAll('input')];
      const vacia = entradas.find((i) => !i.value || Number(i.value) < 1);
      if (vacia) { vacia.focus(); notificar('Escriba un ID válido para consultar.', 'info'); return; }
      this.consultar(entradas.map((i) => Number(i.value)));
    });
    $('#btn-registrar', c)?.addEventListener('click', () => this.abrirFormulario(null));
    $('#btn-recargar', c).addEventListener('click', () => { this.catalogos.invalidar(this.entidad.id); this.cargar(); });
    $('#buscar', c).addEventListener('input', (ev) => {
      clearTimeout(this.temporizador);
      this.temporizador = setTimeout(() => { this.estado.filtro = ev.target.value; this.estado.pagina = 1; this.pintar(); }, 150);
    });
    this.zona.addEventListener('click', (ev) => {
      const orden = ev.target.closest('.orden');
      if (orden) {
        const col = orden.closest('th').dataset.col;
        this.estado.orden = { campo: col, asc: this.estado.orden.campo === col ? !this.estado.orden.asc : true };
        this.pintar();
        return;
      }
      const btn = ev.target.closest('[data-accion]');
      if (!btn) return;
      const registro = this.estado.vista[Number(btn.dataset.i)];
      if (btn.dataset.accion === 'consultar') this.consultar(registro.llave());
      if (btn.dataset.accion === 'editar') this.abrirFormulario(registro);
      if (btn.dataset.accion === 'eliminar') this.eliminar(registro);
    });
    $('#paginacion', c).addEventListener('click', (ev) => {
      const a = ev.target.closest('a[data-pag]');
      if (!a || a.parentElement.classList.contains('disabled')) return;
      ev.preventDefault();
      this.estado.pagina = Number(a.dataset.pag);
      this.pintar();
    });
  }
}
