import express from 'express';
import * as ProcessController from '../controllers/process.controllers.js';
import { requireAuth, requireSuperuser } from '../middleware/auth.js';


const router = express.Router();


// GET /api/process - Get all process
router.get('/', requireAuth, ProcessController.getAllProcess);

// GET /api/process/param - Get all parameters
router.get('/param', requireAuth, ProcessController.getAllParams);

// GET /api/process/:id - Get process by its id
router.get('/:id', requireAuth, ProcessController.getProcessById);

// GET /api/process/param/:id - Get a parameter by its id
router.get('/param/:id', requireAuth, ProcessController.getParamById);

// GET /api/process/byprocess/:id - Get all parameters of a process
router.get('/byprocess/:id', requireAuth, ProcessController.getParamByProcessId);

// GET /api/process/lists/:id - Get all string choices of a parameter
router.get('/lists/:id', requireAuth, ProcessController.getListSById);

// GET /api/process/listn/:id - Get all number choices of a parameter
router.get('/listn/:id', requireAuth, ProcessController.getListNById);

// GET /api/process/items - Get all number choices of a parameter
router.get('/items', requireAuth, ProcessController.getItemSByValue);

// GET /api/process/itemn - Get all number choices of a parameter
router.get('/itemn', requireAuth, ProcessController.getItemNByValue);

// POST /api/process/param - create a new parameter
router.post('/param', requireSuperuser, ProcessController.createParam);

// PUT /api/process/:id - Mettre à jour un process
router.put('/:id', requireSuperuser, ProcessController.updateProcess);

// DELETE /api/process/:id - Supprimer un process
router.delete('/:id', requireSuperuser, ProcessController.deleteProcess);

// DELETE /api/process/param/:id - Delete a parameter
router.delete('/param/:id', requireSuperuser, ProcessController.deleteParam);

// DELETE /api/process/lists/param/:id - Delete a parameter
router.delete('/lists/:id', requireSuperuser, ProcessController.deleteListS);

// DELETE /api/process/listn/param/:id - Delete a parameter
router.delete('/listn/:id', requireSuperuser, ProcessController.deleteListN);



export default router;