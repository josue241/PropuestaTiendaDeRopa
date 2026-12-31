import { Router } from 'express';
import * as controller from '../controllers/genero.controller.js';


const router = Router();

router.get('/', controller.listarGeneros);

export default router;