/**
 * Ejecutor de pruebas en el navegador (pruebas.html).
 *  1. Pruebas de componentes: mismos casos que `npm test`.
 *  2. Pruebas de interfaces: por cada una de las 25 tablas ejecuta
 *     GET (listar) → POST → GET (ubicar) → GET/{id} → PUT → GET/{id} → DELETE → GET/{id}
 *     usando el mismo cliente api.js que usan las pantallas.
 */
import { ENTIDADES } from './entidades.js';
import { api } from './api.js';
import { Repositorio } from './servicios/Repositorio.js';
import { modeloPara } from './modelos/index.js';
import { obtenerApiBase } from './config.js';
import { ejecutarCasosUnitarios } from './pruebas/casos-unitarios.js';
import { ORDEN_PRUEBAS, CASOS_FUNCIONALES, valoresIguales } from './pruebas/casos-funcionales.js';
import { esc, $ } from './ui.js';

const totales = { total: 0, ok: 0, fallo: 0, ms: 0 };

function actualizarResumen() {
  $('#r-total').textContent = totales.total;
  $('#r-ok').textContent = totales.ok;
  $('#r-fallo').textContent = totales.fallo;
  $('#r-tiempo').textContent = `${(totales.ms / 1000).toFixed(1)} s`;
}

function reiniciarResumen() {
  Object.assign(totales, { total: 0, ok: 0, fallo: 0, ms: 0 });
  actualizarResumen();
}

const etiquetaResultado = (ok, texto) => `<span class="${ok ? 'ok-texto' : 'fallo-texto'}">${ok ? '✔' : '✖'} ${texto}</span>`;

/* ───────── 1. Componentes ───────── */
function probarComponentes() {
  reiniciarResumen();
  const resultados = ejecutarCasosUnitarios();
  $('#cuerpo-componentes').innerHTML = resultados.map((r, i) => `
    <tr>
      <td>${i + 1}</td><td>${esc(r.grupo)}</td><td>${esc(r.nombre)}${r.error ? `<span class="detalle-error">${esc(r.error)}</span>` : ''}</td>
      <td class="res">${etiquetaResultado(r.ok, r.ok ? 'Aprobada' : 'Fallida')}</td>
    </tr>`).join('');
  for (const r of resultados) {
    totales.total++; totales.ms += r.ms;
    if (r.ok) totales.ok++; else totales.fallo++;
  }
  actualizarResumen();
}

/* ───────── 2. Interfaces (CRUD) ───────── */
async function probarEntidad(id, ctx, u, pintarPaso) {
  const ent = ENTIDADES[id];
  const caso = CASOS_FUNCIONALES[id];
  // Cada interfaz se prueba con su Repositorio y su clase de modelo (Usuario, Producto…)
  const repo = new Repositorio(api, modeloPara(id));
  let aux = {};
  let creado = null;

  const paso = async (nombre, fn) => {
    try {
      await fn();
      pintarPaso(nombre, 'ok');
    } catch (e) {
      pintarPaso(nombre, 'fallo');
      e.paso = nombre;
      throw e;
    }
  };

  try {
    let previos = [];
    await paso('GET lista', async () => {
      previos = await repo.listar();
      if (!Array.isArray(previos)) throw new Error('La respuesta no es una lista.');
      if (previos.length && ent.keys.length === 1) ctx[id] = previos[0][ent.keys[0]];
    });

    if (caso.preparar) aux = await caso.preparar(api, ENTIDADES, u);
    const datosCtx = { ...ctx, ...aux };
    const muestra = caso.muestra(datosCtx, u);
    for (const [k, v] of Object.entries(muestra)) {
      if (v === undefined) throw new Error(`No hay registros previos para «${k}». Cargue los datos de prueba del script SQL.`);
    }

    await paso('POST', () => repo.registrar(muestra));

    await paso('GET ubicar', async () => {
      const despues = await repo.listar();
      if (ent.keys.length === 1) {
        const k = ent.keys[0];
        const maxPrevio = previos.reduce((m, r) => Math.max(m, Number(r[k]) || 0), 0);
        creado = despues.filter((r) => Number(r[k]) > maxPrevio).sort((a, b) => b[k] - a[k])[0];
      } else {
        creado = despues.find((r) => ent.keys.every((k) => String(r[k]) === String(muestra[k])));
      }
      if (!creado) throw new Error('El registro creado no aparece en la lista.');
      if (despues.length !== previos.length + 1) throw new Error(`Se esperaban ${previos.length + 1} registros y hay ${despues.length}.`);
    });

    const llaves = creado.llave();
    await paso(`GET /${llaves.join('/')}`, async () => {
      const r = await repo.obtener(llaves);
      if (!r) throw new Error('La consulta por id no devolvió el registro.');
    });

    if (caso.cambio) {
      const cambio = caso.cambio(u);
      await paso('PUT', () => repo.actualizar({ ...muestra, ...Object.fromEntries(ent.keys.map((k) => [k, creado[k]])), ...cambio }));
      await paso('GET verificar', async () => {
        const r = await repo.obtener(llaves);
        for (const [k, v] of Object.entries(cambio)) {
          if (!valoresIguales(r?.[k], v)) throw new Error(`${k}: se esperaba «${v}» y la API devolvió «${r?.[k]}».`);
        }
      });
    } else {
      pintarPaso('PUT (no aplica)', 'omitido');
    }

    await paso('DELETE', () => repo.eliminar(llaves));
    creado = null;
    await paso('GET vacío', async () => {
      const r = await repo.obtener(llaves);
      if (r) throw new Error('El registro sigue existiendo después de eliminarlo.');
    });
    return { ok: true };
  } catch (e) {
    return { ok: false, error: `${e.paso ? `[${e.paso}] ` : ''}${e.message}${e.detalle ? ` ${e.detalle}` : ''}` };
  } finally {
    if (creado) { try { await repo.eliminar(creado.llave()); } catch { /* limpieza */ } }
    if (caso.limpiar && Object.keys(aux).length) { try { await caso.limpiar(api, ENTIDADES, aux); } catch { /* limpieza */ } }
  }
}

async function probarInterfaces() {
  reiniciarResumen();
  const boton = $('#btn-funcionales');
  boton.disabled = true;
  const cuerpo = $('#cuerpo-funcionales');
  cuerpo.innerHTML = ORDEN_PRUEBAS.map((id, i) => `
    <tr id="fila-${id}">
      <td>${i + 1}</td>
      <td><b>${esc(ENTIDADES[id].nombre)}</b><br><code>api/${esc(ENTIDADES[id].endpoint)}</code></td>
      <td class="pasos"><span class="subtitulo">En espera…</span></td>
      <td class="res">—</td>
    </tr>`).join('');

  const u = String(Date.now()).slice(-6);
  const ctx = {};
  for (const id of ORDEN_PRUEBAS) {
    const fila = $(`#fila-${id}`);
    const pasos = fila.querySelector('.pasos');
    pasos.innerHTML = '';
    fila.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    const pintarPaso = (nombre, estado) => {
      const icono = { ok: 'check', fallo: 'close', omitido: 'remove' }[estado];
      pasos.insertAdjacentHTML('beforeend', `<span class="paso ${estado}"><i class="material-icons">${icono}</i>${esc(nombre)}</span>`);
    };
    const inicio = performance.now();
    const r = await probarEntidad(id, ctx, u, pintarPaso);
    const ms = performance.now() - inicio;
    if (r.error) pasos.insertAdjacentHTML('beforeend', `<span class="detalle-error">${esc(r.error)}</span>`);
    fila.querySelector('.res').innerHTML = `${etiquetaResultado(r.ok, r.ok ? 'Aprobada' : 'Fallida')}<br><small class="subtitulo">${Math.round(ms)} ms</small>`;
    totales.total++; totales.ms += ms;
    if (r.ok) totales.ok++; else totales.fallo++;
    actualizarResumen();
  }
  boton.disabled = false;
}

document.addEventListener('DOMContentLoaded', () => {
  $('#api-actual').textContent = obtenerApiBase();
  $('#btn-componentes').addEventListener('click', probarComponentes);
  $('#btn-funcionales').addEventListener('click', probarInterfaces);
  probarComponentes();
});
