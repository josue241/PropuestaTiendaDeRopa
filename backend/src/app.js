import express from 'express';
import cors from 'cors';
import { corsOptions } from './config/cors.js'
import { notFound } from './middlewares/notFound.js';
import { errorHandler } from './middlewares/errorHandler.js';
import prendaRoutes from './routes/prenda.routes.js';
import generoRoutes from './routes/genero.routes.js';
import fotoRoutes from './routes/foto.routes.js';
import categoriaRoutes from './routes/categoria.routes.js';
import varianteRoutes from './routes/variante.routes.js';


const app = express();

app.use(cors(corsOptions));
app.use(express.json());

app.use('/api/prendas', prendaRoutes);
app.use('/api/categorias', categoriaRoutes);
app.use('/api/variantes', varianteRoutes);
app.use('/api/generos', generoRoutes);
app.use('/api/fotos', fotoRoutes);



// Primero la ruta 404 (Pagina no encontrada), después el manejo de errores
app.use(notFound);
app.use(errorHandler);

export default app;

