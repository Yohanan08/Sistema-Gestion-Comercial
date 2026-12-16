/**
 * Pruebas de componentes del frontend con el test runner nativo de Node.js.
 * Ejecutar:  npm test
 */
import { test, describe } from 'node:test';
import { CASOS_UNITARIOS } from '../public/js/pruebas/casos-unitarios.js';

const grupos = [...new Set(CASOS_UNITARIOS.map((c) => c.grupo))];

for (const grupo of grupos) {
  describe(grupo, () => {
    for (const caso of CASOS_UNITARIOS.filter((c) => c.grupo === grupo)) {
      test(caso.nombre, () => caso.ejecutar());
    }
  });
}
