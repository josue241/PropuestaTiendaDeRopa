import express from 'express';
import cors from 'cors';
import { corsOptions } from './config/cors.js'

const app = express();

app.use(cors(corsOptions));
app.use(express.json());


// Primero la ruta 404 (Pagina no encontrada), después el manejo de errores
app.use(notFound);
app.use(errorHandler);

export default app;

