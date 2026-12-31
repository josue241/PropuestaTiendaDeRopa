import { Router } from 'express';
import * as controller from '../controllers/variante.controller.js';


const router = Router();

router.get('/', controller.listarVariantes);
router.post('/:id', controller.obtenerVariantePorId);

export default router;