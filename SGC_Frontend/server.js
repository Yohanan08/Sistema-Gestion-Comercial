/**
 * Servidor del frontend SGC (Node.js + Express).
 *
 * - Sirve la carpeta /public (HTML5, CSS3 y JavaScript con módulos ES).
 * - Las librerías de Material Design se sirven desde public/vendor.
 * - Con `npm run demo` monta además una API simulada en /demo-api, útil para
 *   probar las interfaces cuando SGC_API (Visual Studio) no está en ejecución.
 *
 * Uso:  npm start        -> http://localhost:3000
 *       npm run demo     -> http://localhost:3000 (+ API simulada)
 */
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { crearApiSimulada } from './mock-api/api-simulada.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const MODO_DEMO = process.argv.includes('--demo');

const app = express();

// Las librerías de Material Design (Materialize, Material Icons y Roboto) están copiadas
// en public/vendor para que la aplicación funcione igual con `npm start`, con Live Server
// y sin conexión a internet.

// API simulada (solo en modo demo)
if (MODO_DEMO) {
  app.use('/demo-api', express.json(), crearApiSimulada());
}
// Le indica al navegador si está en modo demo (para configurar la URL de la API)
app.get('/modo.json', (req, res) => res.json({ demo: MODO_DEMO, api: MODO_DEMO ? '/demo-api' : null }));

// Archivos de la aplicación
app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'] }));

// Página no encontrada
app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'public', '404.html'));
});

app.listen(PORT, () => {
  console.log('──────────────────────────────────────────────');
  console.log(' SGC · Frontend en ejecución');
  console.log(` → http://localhost:${PORT}`);
  if (MODO_DEMO) {
    console.log(` → API simulada en http://localhost:${PORT}/demo-api`);
  } else {
    console.log(' → API esperada en https://localhost:44397/api (SGC_API)');
  }
  console.log('──────────────────────────────────────────────');
});
