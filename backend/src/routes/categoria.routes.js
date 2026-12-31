import { Router } from 'express';
import * as controller from '../controllers/categoria.controller.js';


const router = Router();

router.get('/', controller.listarCategorias);
router.post('/:id', controller.obtenerCategoriaPorId);

export default router;