import express from 'express';
import * as machineController from '../controllers/machine.controllers.js';
import { requireAuth, requireSuperuser } from '../middleware/auth.js';


const router = express.Router();

// GET /api/machines - Récupérer tous les machines
router.get('/', requireAuth, machineController.getAllMachines);

// GET /api/machines - Récupérer tous les machines avec leur process
router.get('/with-details', requireAuth, machineController.getAllMachinesWithDetails);

// GET /api/machines/:id - Récupérer une machine par ID
router.get('/:id', requireAuth, machineController.getMachineById);

// GET /api/machines/process/:id - Récupérer tous les machines qui appartiennent a process de l'id donné
router.get('/process/:id', requireAuth, machineController.getMachinesByProcessId);

// POST /api/machines - Créer une nouvelle machine
router.post('/', requireSuperuser, machineController.createMachine);

// POST /api/machines/with-process - Créer une nouvelle machine avec son process
router.post('/with-process', requireSuperuser, machineController.createMachineWithProcess);

// PUT /api/machines/machine/:id - Mettre à jour une machine
router.put('/machine/:id', requireSuperuser, machineController.updateMachine);

// DELETE /api/machines/machine/:id - Supprimer une machine
router.delete('/machine/:id', requireSuperuser, machineController.deleteMachine);

export default router;