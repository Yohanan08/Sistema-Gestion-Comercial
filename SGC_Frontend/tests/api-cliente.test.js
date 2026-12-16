/**
 * Pruebas del cliente HTTP (api.js) simulando las respuestas de SGC_API con un fetch falso.
 * Verifican método, URL, cuerpo y manejo de errores sin necesitar Visual Studio.
 */
import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { crearApi, ApiError } from '../public/js/api.js';
import { ENTIDADES } from '../public/js/entidades.js';

const BASE = 'https://localhost:44397/api';
let llamadas;

function fetchFalso(respuesta, { status = 200 } = {}) {
  globalThis.fetch = async (url, opciones) => {
    llamadas.push({ url, ...opciones, cuerpo: opciones.body ? JSON.parse(opciones.body) : undefined });
    return { ok: status < 400, status, text: async () => (respuesta === undefined ? '' : JSON.stringify(respuesta)) };
  };
}

describe('Cliente de la API (fetch)', () => {
  const api = crearApi(BASE);
  beforeEach(() => { llamadas = []; });

  test('listar hace GET api/cliente y devuelve el arreglo', async () => {
    fetchFalso([{ id_cliente: 1 }, { id_cliente: 2 }]);
    const datos = await api.listar(ENTIDADES.cliente);
    assert.equal(llamadas[0].method, 'GET');
    assert.equal(llamadas[0].url, `${BASE}/cliente`);
    assert.equal(datos.length, 2);
  });

  test('obtener hace GET api/cliente/{id} y devuelve el primer elemento', async () => {
    fetchFalso([{ id_cliente: 7, razon_social: 'X' }]);
    const r = await api.obtener(ENTIDADES.cliente, [7]);
    assert.equal(llamadas[0].url, `${BASE}/cliente/7`);
    assert.equal(r.razon_social, 'X');
  });

  test('obtener devuelve null si la API responde lista vacía', async () => {
    fetchFalso([]);
    assert.equal(await api.obtener(ENTIDADES.cliente, [99]), null);
  });

  test('registrar hace POST con JSON y acepta true', async () => {
    fetchFalso(true);
    await api.registrar(ENTIDADES.rol, { nombre_rol: 'Auditor' });
    assert.equal(llamadas[0].method, 'POST');
    assert.equal(llamadas[0].headers['Content-Type'], 'application/json');
    assert.deepEqual(llamadas[0].cuerpo, { nombre_rol: 'Auditor' });
  });

  test('actualizar hace PUT api/{entidad} con la llave en el cuerpo', async () => {
    fetchFalso(true);
    await api.actualizar(ENTIDADES.rol, { id_rol: 3, nombre_rol: 'Maestro' });
    assert.equal(llamadas[0].method, 'PUT');
    assert.equal(llamadas[0].url, `${BASE}/rol`);
    assert.equal(llamadas[0].cuerpo.id_rol, 3);
  });

  test('eliminar con llave compuesta usa api/producto_precio/{a}/{b}', async () => {
    fetchFalso(true);
    await api.eliminar(ENTIDADES.producto_precio, { id_producto: 4, id_lista: 2, precio: 1 });
    assert.equal(llamadas[0].method, 'DELETE');
    assert.equal(llamadas[0].url, `${BASE}/producto_precio/4/2`);
  });

  test('si la API responde false se lanza ApiError', async () => {
    fetchFalso(false);
    await assert.rejects(api.registrar(ENTIDADES.cliente, {}), ApiError);
  });

  test('error HTTP 500 incluye el mensaje de ASP.NET', async () => {
    fetchFalso({ Message: 'Error', ExceptionMessage: 'Violation of UNIQUE KEY' }, { status: 500 });
    await assert.rejects(api.listar(ENTIDADES.cliente), (e) => e.status === 500 && e.detalle.includes('UNIQUE'));
  });

  test('sin conexión se informa que SGC_API no está en ejecución', async () => {
    globalThis.fetch = async () => { throw new TypeError('Failed to fetch'); };
    await assert.rejects(api.listar(ENTIDADES.cliente), /SGC_API/);
  });
});
