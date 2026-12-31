import { Router } from 'express';
import * as controller from '../controllers/prenda.controller.js';


const router = Router();

router.get('/', controller.listarCatalogo);

export default router;