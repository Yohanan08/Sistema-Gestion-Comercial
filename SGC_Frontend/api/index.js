/**
 * Demo en línea (Vercel): expone la API simulada con datos ficticios.
 * Los cambios viven en memoria y se reinician solos.
 * La API real del proyecto es SGC_API (C# + SQL Server).
 */
import express from 'express';
import { crearApiSimulada } from '../mock-api/api-simulada.js';

const app = express();
app.get('/modo.json', (req, res) => res.json({ demo: true, api: '/demo-api' }));
app.use('/demo-api', express.json(), crearApiSimulada());

export default app;
