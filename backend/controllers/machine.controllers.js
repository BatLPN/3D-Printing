import * as machineModel from '../models/machine.models.js';
import * as processModel from '../models/process.models.js';
import { successResponse, createdResponse, notFoundResponse, validationErrorResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validateRequiredFields, validateId } from '../middleware/validation.js';
import { ERROR_MESSAGES, SUCCESS_MESSAGES } from '../config/constants.js';

// Créer une nouvelle imprimante
export const createMachine = [
  asyncHandler(async (req, res) => {
    const { machineName, idProcess } = req.body;
    
    const machineId = await machineModel.createMachine({  machineName, idProcess });
    
    return createdResponse(res, {
      id_printing_machine: machineId,
      id_process: idProcess,
      machine_name: machineName
    }, SUCCESS_MESSAGES.MACHINE_CREATED);
  })
];

// Créer une nouvelle imprimante avec un nouveau process
export const createMachineWithProcess = [
  asyncHandler(async (req, res) => {
    const { machineName, process_name, processParam } = req.body;
    
    const idProcess = await processModel.createProcess({process_name})
    if (!idProcess) {
      throw new Error('Erreur lors de la création du process');
    }

    if (processParam){
      for (const param of processParam){

        const ID = await processModel.createParam({
          param_name: param.param_name,
          id_process: idProcess,
          type_name: param.type_name,
          min: parseFloat(param.min),
          max: parseFloat(param.max),
          unit: param.unit
        });
        
        if (!ID){
          throw new Error('Error while creating parameters');
        };





        if (param.type_name == "LIST_S"){
          for (const item of param.items){
            const IDChoices = processModel.createListS({
              item_value: item,
              id_param: ID
            });
            
            if(!IDChoices){
              throw new Error('Error while creating item in List_S');
            };
          };

        };

        if (param.type_name == "LIST_N"){
          for(const item of param.items){
          const IDChoices = processModel.createListN({
            item_value: parseFloat(item),
            id_param: ID
          });

          if(!IDChoices){
            throw new Error('Error while creating item in List_N');
      }}};

      };
    };

    const machineId = await machineModel.createMachine({  machineName, idProcess });
    
    return createdResponse(res, {
      id_printing_machine: machineId,
      id_process: idProcess,
      machine_name: machineName
    }, SUCCESS_MESSAGES.MACHINE_CREATED);
  })
];

// Récupérer toutes les imprimantes
export const getAllMachines = asyncHandler(async (req, res) => {
  const machines = await machineModel.getAll();
  return successResponse(res, machines, SUCCESS_MESSAGES.MACHINES_RETRIEVED);
});

// Récupérer toutes les imprimantes
export const getAllMachinesWithDetails = asyncHandler(async (req, res) => {
  const machines = await machineModel.getAllWithProcess();
  return successResponse(res, machines, SUCCESS_MESSAGES.MACHINES_RETRIEVED);
});


// Récupérer une imprimante par ID
export const getMachineById = [
  validateId('id'),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    
    const machine = await machineModel.getMachineById(id);
    
    if (!machine) {
      return notFoundResponse(res, ERROR_MESSAGES.MACHINE_NOT_FOUND);
    }
    
    return successResponse(res, machine, SUCCESS_MESSAGES.MACHINE_RETRIEVED);
  })
];

// Récupérer les imprimantes d'un process
export const getMachinesByProcessId = [
  validateId('id'),
  asyncHandler(async (req, res) => {
    const{id} = req.params;

    const machines = await machineModel.getMachineByProcessId(id);

    if (!machines) {
      return notFoundResponse(res, ERROR_MESSAGES.PROCESS_NOT_FOUND);
    }
    
    return successResponse(res, machines, SUCCESS_MESSAGES.MACHINES_RETRIEVED);
  })
];

// Mettre à jour une imprimante
export const updateMachine = async (req, res) => {
  try {
    const { id } = req.params;
    const { machine_name, id_process } = req.body;
    
    // Validations
    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID de projet invalide'
      });
    }
    
    if (!machine_name || machine_name.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Le nom de l\'imprimante est requis'
      });
    }
    
    // Vérifier si l'imprimante' existe
    const exists = await machineModel.machineExists(id);
    if (!exists) {
      return res.status(404).json({
        success: false,
        message: 'Machine non trouvée'
      });
    }

    // Vérifier si le process existe
    const existsProcess = await processModel.ProcessExists(id_process);
    if (!existsProcess) {
      return res.status(404).json({
        success: false,
        message: 'Process non trouvé'
      });
    }
    
    const changes = await machineModel.updateMachine(id, { machine_name: machine_name.trim(), id_process: id_process });
    
    if (changes === 0) {
      return res.status(404).json({
        success: false,
        message: 'Aucune modification effectuée'
      });
    }
    
    res.json({
      success: true,
      message: 'Imprimante mis à jour avec succès',
      data: {
        id_printing_machine: parseInt(id),
        id_process: id_process,
        machine_name: machine_name.trim()
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour de la machine',
      error: error.message
    });
  }
};

// Supprimer une imprimante
export const deleteMachine = [
  validateId('id'),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    
    // Vérifier si le projet existe
    const exists = await machineModel.machineExists(id);
    if (!exists) {
      return notFoundResponse(res, ERROR_MESSAGES.MACHINE_NOT_FOUND);
    }
    
    const changes = await machineModel.deleteMachineById(id);
    
    if (changes === 0) {
      return notFoundResponse(res, 'Aucune suppression effectuée');
    }
    
    return successResponse(res, { id_printing_machine: id }, SUCCESS_MESSAGES.MACHINE_DELETED);
  })
];