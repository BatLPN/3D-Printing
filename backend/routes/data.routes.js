import express from 'express';
import * as dataController from '../controllers/data.controllers.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// Routes nécessitant une authentification

//GET /api/data
router.get('/', requireAuth, dataController.getAll);

// POST /api/data - Créer de nouveaux paramètres
router.post('/', requireAuth,  dataController.create);



export default router;