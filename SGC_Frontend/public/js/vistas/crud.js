/**
 * Vista CRUD genérica: tabla + buscador + paginación + formulario modal.
 * Se usa para las 25 tablas del SGC a partir de su definición en entidades.js.
 *
 *  Listar     -> GET    api/{entidad}
 *  Consultar  -> GET    api/{entidad}/{id}     (al abrir Editar)
 *  Registrar  -> POST   api/{entidad}
 *  Actualizar -> PUT    api/{entidad}
 *  Eliminar   -> DELETE api/{entidad}/{id}
 */
import { ENTIDADES, campoPorNombre, camposEditables, llaveDe, etiquetaDe } from '../entidades.js';
import { validarRegistro, validarCampo } from '../validacion.js';
import { aValorDeInput, construirPayload, formatearCelda, textoBuscable, normalizarBusqueda } from '../formato.js';
import { puede } from '../sesion.js';
import { esc, $, $$, notificar, notificarError, confirmar, cargando, estadoVacio } from '../ui.js';

const POR_PAGINA = 10;

const COLOR_ESTADO = {
  activo: 'verde', exitoso: 'verde', validada: 'verde', aprobada: 'verde', entregado: 'verde', convertida: 'azul',
  pendiente: 'ocre', pendiente_despacho: 'ocre', generada: 'azul', despachado: 'azul', inactivo: 'gris',
  bloqueado: 'rojo', rechazada: 'rojo', cancelado: 'rojo', fallido: 'rojo',
  entrada: 'verde', salida: 'rojo', natural: 'gris', juridica: 'azul',
  minorista: 'gris', mayorista: 'azul', contratista: 'ocre',
};

export async function montarCrud(contenedor, entidad, ctx) {
  const { api, sesion, catalogos } = ctx;
  const permisos = {
    escribir: puede(sesion, entidad, 'escribir'),
    eliminar: puede(sesion, entidad, 'eliminar'),
  };
  const estado = { registros: [], filtro: '', pagina: 1, orden: { campo: entidad.keys[0], asc: false } };

  contenedor.innerHTML = `
    <section class="vista-crud" data-entidad="${entidad.id}">
      <div class="encabezado-vista">
        <div class="titulo-vista">
          <span class="icono-vista"><i class="material-icons">${entidad.icono}</i></span>
          <div>
            <p class="miga">${esc(ctx.modulo?.nombre || '')} · ${esc(ctx.modulo?.epica || '')}</p>
            <h1>${esc(entidad.nombre)}</h1>
            <p class="subtitulo">${esc(entidad.descripcion)}</p>
          </div>
        </div>
        ${permisos.escribir ? `
          <button class="btn waves-effect waves-light btn-primario" id="btn-registrar" data-prueba="registrar">
            <i class="material-icons left">add</i>Registrar ${esc(entidad.singular)}
          </button>` : '<span class="chip chip-solo-lectura"><i class="material-icons">visibility</i>Solo lectura</span>'}
      </div>

      <div class="card tarjeta-tabla">
        <div class="barra-tabla">
          <div class="buscador">
            <i class="material-icons">search</i>
            <input type="search" id="buscar" placeholder="Buscar en ${esc(entidad.nombre.toLowerCase())}…" aria-label="Buscar" autocomplete="off">
          </div>
          <form class="consulta-id" id="form-consulta" novalidate title="GET api/${esc(entidad.endpoint)}/{id}">
            ${entidad.keys.map((k) => `<input type="number" min="1" step="1" name="${k}" placeholder="${entidad.keys.length > 1 ? esc(campoPorNombre(entidad, k).label) : 'ID'}" aria-label="${esc(k)}" required>`).join('')}
            <button type="submit" class="btn-small waves-effect btn-consultar"><i class="material-icons left">manage_search</i>Consultar</button>
          </form>
          <span class="contador" id="contador"></span>
          <button class="btn-flat waves-effect tooltipped" id="btn-recargar" data-tooltip="Recargar (GET)" aria-label="Recargar">
            <i class="material-icons">refresh</i>
          </button>
        </div>
        <div id="zona-tabla">${cargando(`Consultando ${entidad.nombre.toLowerCase()}…`)}</div>
        <div class="pie-tabla"><ul class="pagination" id="paginacion"></ul></div>
      </div>
    </section>`;

  window.M.Tooltip.init(contenedor.querySelectorAll('.tooltipped'));

  const zona = $('#zona-tabla', contenedor);

  /* ───────── Carga de datos ───────── */
  async function cargar() {
    zona.innerHTML = cargando(`Consultando ${entidad.nombre.toLowerCase()}…`);
    try {
      const refs = [...new Set(entidad.columnas.map((c) => campoPorNombre(entidad, c)).filter((c) => c.type === 'fk').map((c) => c.ref))];
      // Para llaves compuestas, las columnas llave también son FK
      for (const k of entidad.keys) {
        const c = entidad.campos.find((f) => f.name === k && f.type === 'fk');
        if (c && !refs.includes(c.ref)) refs.push(c.ref);
      }
      const [registros] = await Promise.all([
        api.listar(entidad),
        ...refs.map((r) => catalogos.obtener(r).catch(() => [])),
      ]);
      estado.registros = registros;
      catalogos.fijar(entidad.id, registros);
      pintar();
    } catch (e) {
      if (!zona.isConnected) return;
      zona.innerHTML = estadoVacio({
        icono: 'cloud_off', titulo: 'No fue posible cargar la información',
        texto: esc(e.message),
        accion: '<button class="btn-flat waves-effect" id="btn-reintentar"><i class="material-icons left">refresh</i>Reintentar</button>',
      });
      $('#btn-reintentar', zona)?.addEventListener('click', cargar);
      $('#contador', contenedor).textContent = '';
      $('#paginacion', contenedor).innerHTML = '';
      ctx.alCambiarConexion?.(false);
    }
  }

  /* ───────── Tabla ───────── */
  function etiquetaFk(campo) {
    return (valor) => {
      const ref = ENTIDADES[campo.ref];
      const reg = catalogos.buscar(campo.ref, valor);
      return reg ? `${etiquetaDe(ref, reg)}` : `#${valor}`;
    };
  }

  function celda(nombre, registro) {
    const campo = campoPorNombre(entidad, nombre);
    const valor = registro[nombre];
    if (campo.type === 'id') return `<span class="id">${esc(valor)}</span>`;
    if (campo.type === 'select' && valor) {
      return `<span class="estado-chip ${COLOR_ESTADO[valor] || 'gris'}">${esc(formatearCelda(campo, valor))}</span>`;
    }
    if (campo.type === 'bool') {
      const si = aValorDeInput(campo, valor);
      return `<i class="material-icons bool ${si ? 'si' : 'no'}" title="${si ? 'Sí' : 'No'}">${si ? 'check_circle' : 'remove_circle_outline'}</i>`;
    }
    const texto = formatearCelda(campo, valor, campo.type === 'fk' ? etiquetaFk(campo) : null);
    const clase = ['money', 'decimal', 'int'].includes(campo.type) ? 'num' : '';
    const largo = texto.length > 48 ? ` title="${esc(texto)}"` : '';
    return `<span class="${clase}"${largo}>${esc(texto.length > 48 ? `${texto.slice(0, 46)}…` : texto)}</span>`;
  }

  function filtrados() {
    const q = normalizarBusqueda(estado.filtro);
    let lista = estado.registros;
    if (q) lista = lista.filter((r) => textoBuscable(r).includes(q) || entidad.columnas.some((c) => {
      const campo = campoPorNombre(entidad, c);
      return campo.type === 'fk' && normalizarBusqueda(etiquetaFk(campo)(r[c])).includes(q);
    }));
    const { campo, asc } = estado.orden;
    return [...lista].sort((a, b) => {
      const x = a[campo]; const y = b[campo];
      const r = typeof x === 'number' && typeof y === 'number' ? x - y : String(x ?? '').localeCompare(String(y ?? ''), 'es', { numeric: true });
      return asc ? r : -r;
    });
  }

  function pintar() {
    if (!zona.isConnected) return; // la vista ya fue reemplazada por otra
    const lista = filtrados();
    const total = lista.length;
    const paginas = Math.max(1, Math.ceil(total / POR_PAGINA));
    estado.pagina = Math.min(estado.pagina, paginas);
    const desde = (estado.pagina - 1) * POR_PAGINA;
    const pagina = lista.slice(desde, desde + POR_PAGINA);
    estado.vista = lista; // lista ordenada actual (las acciones usan su índice)

    $('#contador', contenedor).textContent = estado.filtro
      ? `${total} de ${estado.registros.length} registros`
      : `${total} registro${total === 1 ? '' : 's'}`;

    if (!total) {
      zona.innerHTML = estadoVacio(estado.filtro
        ? { icono: 'search_off', titulo: 'Sin resultados', texto: `Ningún registro coincide con «${esc(estado.filtro)}».` }
        : { icono: entidad.icono, titulo: `Aún no hay ${entidad.nombre.toLowerCase()}`, texto: permisos.escribir ? 'Use el botón Registrar para crear el primero.' : '' });
      $('#paginacion', contenedor).innerHTML = '';
      return;
    }

    const operaciones = true; // Consultar siempre está disponible (permiso leer)
    zona.innerHTML = `
      <div class="tabla-scroll">
        <table class="highlight tabla-datos">
          <thead><tr>
            ${entidad.columnas.map((c) => {
              const campo = campoPorNombre(entidad, c);
              const activo = estado.orden.campo === c;
              const etiqueta = campo.type === 'id' ? 'ID' : campo.label;
              return `<th data-col="${c}" class="${activo ? 'ordenada' : ''} ${['money', 'decimal', 'int'].includes(campo.type) ? 'num' : ''}">
                <button class="orden" aria-label="Ordenar por ${esc(etiqueta)}">${esc(etiqueta)}<i class="material-icons">${activo ? (estado.orden.asc ? 'arrow_upward' : 'arrow_downward') : 'unfold_more'}</i></button></th>`;
            }).join('')}
            ${operaciones ? '<th class="col-ops">Operaciones</th>' : ''}
          </tr></thead>
          <tbody>
            ${pagina.map((r, i) => {
              const alerta = entidad.alerta?.(r);
              return `<tr data-fila="${desde + i}" class="${alerta ? 'fila-alerta' : ''}">
                ${entidad.columnas.map((c, j) => `<td>${celda(c, r)}${j === 1 && alerta ? ` <span class="estado-chip rojo mini">${esc(alerta)}</span>` : ''}</td>`).join('')}
                ${operaciones ? `<td class="col-ops"><div class="ops">
                  <button class="btn-small btn-consultar waves-effect" data-accion="consultar" data-i="${desde + i}"><i class="material-icons left">visibility</i>Consultar</button>
                  ${permisos.escribir && !entidad.sinEdicion ? `<button class="btn-small btn-editar waves-effect" data-accion="editar" data-i="${desde + i}"><i class="material-icons left">edit</i>Editar</button>` : ''}
                  ${permisos.eliminar ? `<button class="btn-small btn-eliminar waves-effect" data-accion="eliminar" data-i="${desde + i}"><i class="material-icons left">delete</i>Eliminar</button>` : ''}
                </div></td>` : ''}
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>`;

    // Paginación
    const pag = $('#paginacion', contenedor);
    if (paginas <= 1) { pag.innerHTML = ''; return; }
    const item = (p, contenido, deshabilitado = false, activo = false) =>
      `<li class="${deshabilitado ? 'disabled' : activo ? 'active' : 'waves-effect'}"><a href="#!" data-pag="${p}">${contenido}</a></li>`;
    let html = item(estado.pagina - 1, '<i class="material-icons">chevron_left</i>', estado.pagina === 1);
    for (let p = 1; p <= paginas; p++) {
      if (paginas > 7 && p > 2 && p < paginas - 1 && Math.abs(p - estado.pagina) > 1) {
        if (!html.endsWith('…</a></li>')) html += '<li class="disabled"><a>…</a></li>';
        continue;
      }
      html += item(p, p, false, p === estado.pagina);
    }
    html += item(estado.pagina + 1, '<i class="material-icons">chevron_right</i>', estado.pagina === paginas);
    pag.innerHTML = html;
  }

  /* ───────── Formulario (Registrar / Editar) ───────── */
  async function abrirFormulario(original) {
    const modal = $('#modal-formulario');
    const instancia = window.M.Modal.getInstance(modal);
    const editando = Boolean(original);
    $('#form-titulo', modal).textContent = editando ? `Editar ${entidad.singular}` : `Registrar ${entidad.singular}`;
    $('#form-subtitulo', modal).textContent = editando
      ? `${entidad.keys.length > 1 ? 'Registro' : 'ID'} ${llaveDe(entidad, original).join(' · ')} — PUT api/${entidad.endpoint}`
      : `POST api/${entidad.endpoint}`;
    $('#form-icono', modal).textContent = editando ? 'edit' : entidad.icono;
    const cuerpo = $('#form-cuerpo', modal);
    cuerpo.innerHTML = cargando('Preparando formulario…');
    instancia.open();

    let registro = original;
    try {
      const refs = [...new Set(camposEditables(entidad).filter((c) => c.type === 'fk').map((c) => c.ref))];
      const tareas = refs.map((r) => catalogos.obtener(r));
      if (editando) tareas.unshift(api.obtener(entidad, llaveDe(entidad, original)).then((r) => { registro = r || original; }));
      await Promise.all(tareas);
    } catch (e) {
      cuerpo.innerHTML = estadoVacio({ icono: 'cloud_off', titulo: 'No se pudo preparar el formulario', texto: esc(e.message) });
      return;
    }

    cuerpo.innerHTML = `<div class="row">${camposEditables(entidad).map((c) => htmlCampo(c, registro, editando)).join('')}</div>`;
    window.M.updateTextFields();
    $$('textarea', cuerpo).forEach((t) => window.M.textareaAutoResize(t));
    enlazarCalculos(cuerpo);
    setTimeout(() => $('input:not([disabled]), select:not([disabled]), textarea', cuerpo)?.focus(), 250);

    const form = $('#form-registro', modal);
    const btn = $('#form-guardar', modal);
    form.onsubmit = async (ev) => {
      ev.preventDefault();
      const valores = leerFormulario(cuerpo);
      const errores = validarRegistro(entidad, valores);
      mostrarErrores(cuerpo, errores);
      if (Object.keys(errores).length) {
        notificar('Revise los campos marcados en rojo.', 'error');
        return;
      }
      const payload = construirPayload(entidad, valores, editando ? registro : null);
      btn.disabled = true;
      try {
        if (editando) await api.actualizar(entidad, payload);
        else await api.registrar(entidad, payload);
        notificar(editando ? `Cambios guardados (${entidad.singular}).` : `Registro creado (${entidad.singular}).`);
        instancia.close();
        catalogos.invalidar(entidad.id);
        await cargar();
      } catch (e) {
        notificarError(e);
      } finally {
        btn.disabled = false;
      }
    };
  }

  function htmlCampo(c, registro, editando) {
    const id = `f-${c.name}`;
    let valor = registro ? aValorDeInput(c, registro[c.name]) : undefined;
    if (!editando) {
      valor = c.default !== undefined ? aValorDeInput(c, c.default) : '';
      if (c.usuarioActual && sesion?.id_usuario) valor = String(sesion.id_usuario);
    }
    const bloqueada = editando && entidad.keys.includes(c.name); // llaves compuestas no se cambian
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
        const lista = catalogos.lista(c.ref);
        opciones = lista.map((r) => ({ value: String(r[ref.keys[0]]), label: `${etiquetaDe(ref, r)}` }));
      } else {
        opciones = c.options.map((o) => ({ value: String(o.value), label: o.label }));
      }
      const vacia = c.required ? `<option value="" disabled ${!valor ? 'selected' : ''}>Seleccione…</option>` : (opciones.some((o) => o.value === '') ? '' : `<option value="">— Ninguno —</option>`);
      // si el valor actual no está en la lista (dato antiguo) se agrega para no perderlo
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

  function leerFormulario(cuerpo) {
    const valores = {};
    for (const c of camposEditables(entidad)) {
      const el = $(`#f-${c.name}`, cuerpo);
      if (!el) continue;
      valores[c.name] = c.type === 'bool' ? el.checked : el.value;
    }
    return valores;
  }

  function mostrarErrores(cuerpo, errores) {
    for (const c of camposEditables(entidad)) {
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

  function enlazarCalculos(cuerpo) {
    window.M.Tooltip.init(cuerpo.querySelectorAll('.tooltipped'));
    const recalcular = () => {
      if (!entidad.calculos) return;
      const valores = leerFormulario(cuerpo);
      for (const [campo, fn] of Object.entries(entidad.calculos)) {
        const el = $(`#f-${campo}`, cuerpo);
        if (el) {
          el.value = String(Math.round(fn(valores) * 100) / 100);
          el.nextElementSibling?.classList.add('active');
        }
      }
    };
    cuerpo.addEventListener('input', (ev) => {
      if (ev.target.dataset.calculado) return; // permite ajustar el total a mano
      recalcular();
      // validación en vivo del campo que se está escribiendo
      const c = entidad.campos.find((f) => `f-${f.name}` === ev.target.id);
      if (c && ev.target.classList.contains('invalid') && !validarCampo(c, ev.target.value)) ev.target.classList.remove('invalid');
    });
    cuerpo.addEventListener('change', (ev) => {
      const c = entidad.campos.find((f) => `f-${f.name}` === ev.target.id);
      if (c?.copiaPrecio && ev.target.value) {
        const prod = catalogos.buscar(c.ref, ev.target.value);
        const destino = $(`#f-${c.copiaPrecio}`, cuerpo);
        if (prod && destino) {
          destino.value = String(prod.precio_base);
          destino.nextElementSibling?.classList.add('active');
          recalcular();
        }
      }
      if (c) ev.target.classList.remove('invalid');
    });
    $$('.boton-iva', cuerpo).forEach((b) => b.addEventListener('click', () => {
      const base = Number($(`#f-${b.dataset.base}`, cuerpo).value) || 0;
      const destino = $(`#f-${b.dataset.iva}`, cuerpo);
      destino.value = String(Math.round(base * 0.19 * 100) / 100);
      destino.parentElement.querySelector('label')?.classList.add('active');
      recalcular();
    }));
  }

  /* ───────── Eliminar ───────── */
  async function eliminar(registro) {
    const etiqueta = entidad.etiqueta ? etiquetaDe(entidad, registro) : `registro ${llaveDe(entidad, registro).join(' · ')}`;
    const ok = await confirmar({
      titulo: `Eliminar ${entidad.singular}`,
      mensaje: `¿Desea eliminar <b>${esc(etiqueta)}</b>?<br><small>Se enviará <code>DELETE api/${esc(entidad.endpoint)}/${esc(llaveDe(entidad, registro).join('/'))}</code>. Esta acción no se puede deshacer.</small>`,
    });
    if (!ok) return;
    try {
      await api.eliminar(entidad, registro);
      notificar(`Registro eliminado (${entidad.singular}).`);
      catalogos.invalidar(entidad.id);
      await cargar();
    } catch (e) {
      notificarError(e);
    }
  }

  /* ───────── Consultar (GET api/{entidad}/{id}) ───────── */
  async function consultar(llaves) {
    const modal = $('#modal-detalle');
    const instancia = window.M.Modal.getInstance(modal);
    $('#detalle-titulo', modal).textContent = `Consultar ${entidad.singular}`;
    $('#detalle-icono', modal).textContent = entidad.icono;
    $('#detalle-ruta', modal).textContent = `GET api/${entidad.endpoint}/${llaves.join('/')}`;
    const cuerpo = $('#detalle-cuerpo', modal);
    const pie = $('#detalle-acciones', modal);
    pie.innerHTML = '';
    cuerpo.innerHTML = cargando('Consultando registro…');
    instancia.open();
    try {
      const refs = [...new Set(entidad.campos.filter((c) => c.type === 'fk').map((c) => c.ref))];
      const [registro] = await Promise.all([api.obtener(entidad, llaves), ...refs.map((r) => catalogos.obtener(r).catch(() => []))]);
      if (!registro) {
        cuerpo.innerHTML = estadoVacio({ icono: 'search_off', titulo: 'Registro no encontrado', texto: `No existe ${esc(entidad.singular)} con ${entidad.keys.length > 1 ? 'esa llave' : `ID ${esc(llaves[0])}`}.` });
        return;
      }
      const nombres = [...entidad.keys, ...entidad.campos.map((c) => c.name).filter((n) => !entidad.keys.includes(n))]
        .filter((n) => n !== 'contrasena_hash');
      cuerpo.innerHTML = `<dl class="detalle-registro">${nombres.map((n) => {
        const campo = campoPorNombre(entidad, n);
        const etiqueta = campo.type === 'id' ? `ID (${n})` : campo.label;
        const valor = formatearCelda(campo, registro[n], campo.type === 'fk' ? etiquetaFk(campo) : null);
        return `<div><dt>${esc(etiqueta)}</dt><dd>${esc(valor)}</dd></div>`;
      }).join('')}</dl>`;
      if (permisos.escribir && !entidad.sinEdicion) {
        pie.insertAdjacentHTML('beforeend', '<button class="btn waves-effect btn-editar" data-det="editar"><i class="material-icons left">edit</i>Editar</button>');
      }
      if (permisos.eliminar) {
        pie.insertAdjacentHTML('beforeend', '<button class="btn waves-effect btn-eliminar" data-det="eliminar"><i class="material-icons left">delete</i>Eliminar</button>');
      }
      pie.onclick = (ev) => {
        const b = ev.target.closest('[data-det]');
        if (!b) return;
        instancia.close();
        setTimeout(() => (b.dataset.det === 'editar' ? abrirFormulario(registro) : eliminar(registro)), 250);
      };
    } catch (e) {
      cuerpo.innerHTML = estadoVacio({ icono: 'cloud_off', titulo: 'No fue posible consultar', texto: esc(e.message) });
    }
  }

  /* ───────── Eventos ───────── */
  $('#form-consulta', contenedor).addEventListener('submit', (ev) => {
    ev.preventDefault();
    const entradas = [...ev.target.querySelectorAll('input')];
    const vacia = entradas.find((i) => !i.value || Number(i.value) < 1);
    if (vacia) { vacia.focus(); notificar('Escriba un ID válido para consultar.', 'info'); return; }
    consultar(entradas.map((i) => Number(i.value)));
  });
  $('#btn-registrar', contenedor)?.addEventListener('click', () => abrirFormulario(null));
  $('#btn-recargar', contenedor).addEventListener('click', () => { catalogos.invalidar(entidad.id); cargar(); });
  let temporizador;
  $('#buscar', contenedor).addEventListener('input', (ev) => {
    clearTimeout(temporizador);
    temporizador = setTimeout(() => { estado.filtro = ev.target.value; estado.pagina = 1; pintar(); }, 150);
  });
  zona.addEventListener('click', (ev) => {
    const orden = ev.target.closest('.orden');
    if (orden) {
      const col = orden.closest('th').dataset.col;
      estado.orden = { campo: col, asc: estado.orden.campo === col ? !estado.orden.asc : true };
      pintar();
      return;
    }
    const btn = ev.target.closest('[data-accion]');
    if (!btn) return;
    const registro = estado.vista[Number(btn.dataset.i)];
    if (btn.dataset.accion === 'consultar') consultar(llaveDe(entidad, registro));
    if (btn.dataset.accion === 'editar') abrirFormulario(registro);
    if (btn.dataset.accion === 'eliminar') eliminar(registro);
  });
  $('#paginacion', contenedor).addEventListener('click', (ev) => {
    const a = ev.target.closest('a[data-pag]');
    if (!a || a.parentElement.classList.contains('disabled')) return;
    ev.preventDefault();
    estado.pagina = Number(a.dataset.pag);
    pintar();
  });

  await cargar();
}
