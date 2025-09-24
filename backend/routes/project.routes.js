import express from 'express';
import * as projectController from '../controllers/project.controllers.js';
import { requireAuth, requireSuperuser } from '../middleware/auth.js';

const router = express.Router();

// Routes publiques ou avec authentification optionnelle (pour la visibilité)
// GET /api/projects - Récupérer tous les projets (avec filtrage selon le rôle)
router.get('/', requireAuth,  projectController.getAllProjects);

// GET /api/projects/public - Get all public projects
router.get('/public', requireAuth,  projectController.getPublicProject);

// GET /api/projects/:id - Récupérer un projet par ID
router.get('/:id', requireAuth,  projectController.getProjectById);

// GET /api/projects/unique/:uniqueId - Récupérer un projet par unique_id (ex: PR-001)
router.get('/unique/:uniqueId', requireAuth,  projectController.getProjectByUniqueId);

// Routes nécessitant une authentification
// GET /api/projects/:id/details - Récupérer un projet avec détails complets
router.get('/:id/details', requireAuth,  projectController.getProjectCompleteDetails);

// GET /api/projects/unique/:uniqueId/details - Récupérer un projet avec détails complets par unique_id
router.get('/unique/:uniqueId/details', requireAuth,  projectController.getProjectCompleteDetailsByUniqueId);

// GET /api/projects/:id/pieces - Récupérer un projet avec ses pièces
router.get('/:id/pieces', requireAuth,  projectController.getProjectWithPieces);

// Routes nécessitant une authentification (création/modification)
// POST /api/projects - Créer un nouveau projet (tous les utilisateurs connectés)
router.post('/', requireAuth,  projectController.createProject);

// POST /api/projects/with-pieces - Créer un nouveau projet avec des pièces
router.post('/with-pieces', requireAuth,  projectController.createProjectWithPieces);

// Routes réservées aux superviseurs
// PUT /api/projects/:id - Mettre à jour un projet (seuls les superviseurs)
router.put('/:id', requireSuperuser, projectController.updateProject);

// DELETE /api/projects/:id - Supprimer un projet (seuls les superviseurs)
router.delete('/:id', requireSuperuser, projectController.deleteProject);

export default router;
