import express from 'express';
import * as searchController from '../controllers/search.controllers.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// GET /api/search?q=term - Recherche globale (filtrage selon le rôle)
router.get('/', requireAuth, searchController.globalSearch);

export default router;