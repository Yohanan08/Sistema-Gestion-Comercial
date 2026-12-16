/**
 * Pruebas del Repositorio y del cliente HTTP con objetos (POO).
 * Se usa un fetch falso que imita las respuestas de SGC_API.
 */
import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { ApiCliente } from '../public/js/nucleo/ApiCliente.js';
import { RegistroPeticiones } from '../public/js/nucleo/RegistroPeticiones.js';
import { Repositorio, ValidacionError } from '../public/js/servicios/Repositorio.js';
import { Producto, Usuario } from '../public/js/modelos/index.js';

const BASE = 'https://localhost:44397/api';
let llamadas;

function fetchFalso(respuesta, status = 200) {
  globalThis.fetch = async (url, opciones) => {
    llamadas.push({ url, metodo: opciones.method, cuerpo: opciones.body ? JSON.parse(opciones.body) : undefined });
    return {
      ok: status < 400, status,
      headers: { get: () => 'application/json; charset=utf-8' },
      text: async () => JSON.stringify(respuesta),
    };
  };
}

describe('Repositorio (POO)', () => {
  let registro; let productos;
  beforeEach(() => {
    llamadas = [];
    registro = new RegistroPeticiones();
    productos = new Repositorio(new ApiCliente(BASE, registro), Producto);
  });

  test('listar convierte el JSON en objetos Producto', async () => {
    fetchFalso([{ id_producto: 1, stock_actual: 40, stock_minimo: 45 }, { id_producto: 2, stock_actual: 90, stock_minimo: 10 }]);
    const lista = await productos.listar();
    assert.ok(lista.every((p) => p instanceof Producto));
    assert.deepEqual(lista.filter((p) => p.tieneStockBajo()).map((p) => p.id_producto), [1]);
  });

  test('obtener devuelve un Usuario o null', async () => {
    const usuarios = new Repositorio(new ApiCliente(BASE), Usuario);
    fetchFalso([{ id_usuario: 7, estado: 'activo' }]);
    const u = await usuarios.obtener(7);
    assert.ok(u instanceof Usuario && u.estaActivo());
    assert.equal(llamadas[0].url, `${BASE}/usuario/7`);
    fetchFalso([]);
    assert.equal(await usuarios.obtener(99), null);
  });

  test('registrar envía el objeto en JSON con tipos correctos (POST)', async () => {
    fetchFalso(true);
    await productos.registrar(new Producto({ referencia: 'prb-1', nombre: 'Prueba', unidad_medida: 'Galón', precio_base: '50000', stock_minimo: '5', stock_actual: '10', es_quimico: false, activo: true }));
    assert.equal(llamadas[0].metodo, 'POST');
    assert.equal(llamadas[0].cuerpo.referencia, 'PRB-1');
    assert.equal(llamadas[0].cuerpo.precio_base, 50000);
  });

  test('registrar no llama a la API si el modelo no es válido', async () => {
    fetchFalso(true);
    await assert.rejects(productos.registrar({ referencia: '' }), (e) => e instanceof ValidacionError && Boolean(e.errores.referencia));
    assert.equal(llamadas.length, 0);
  });

  test('actualizar usa PUT y conserva la llave', async () => {
    fetchFalso(true);
    await productos.actualizar({ id_producto: 4, referencia: 'A', nombre: 'B', unidad_medida: 'Galón', precio_base: 1 });
    assert.equal(llamadas[0].metodo, 'PUT');
    assert.equal(llamadas[0].cuerpo.id_producto, 4);
  });

  test('eliminar con un objeto usa DELETE api/producto/{id}', async () => {
    fetchFalso(true);
    await productos.eliminar(new Producto({ id_producto: 9 }));
    assert.equal(llamadas[0].metodo, 'DELETE');
    assert.equal(llamadas[0].url, `${BASE}/producto/9`);
  });

  test('el RegistroPeticiones guarda método, estado, Content-Type y JSON', async () => {
    fetchFalso(true);
    await productos.eliminar([9]);
    const p = registro.peticiones[0];
    assert.equal(p.metodo, 'DELETE');
    assert.equal(p.estado, 200);
    assert.match(p.tipoContenido, /application\/json/);
    assert.equal(p.respuesta, true);
  });
});
