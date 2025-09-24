import * as processModel from '../models/process.models.js';
import { successResponse, createdResponse, notFoundResponse, validationErrorResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validateRequiredFields, validateId } from '../middleware/validation.js';
import { ERROR_MESSAGES, SUCCESS_MESSAGES } from '../config/constants.js';


// Récupérer tous les process
export const getAllProcess = asyncHandler(async (req, res) => {
  const process = await processModel.getAllProcess();
  return successResponse(res, process, SUCCESS_MESSAGES.PROCESSS_RETRIEVED);
});

export const getProcessById = asyncHandler(async (req,res) => {
  const {id} = req.params;
  const exist = await processModel.ProcessExists(id);
  if(!exist){
    return notFoundResponse(res, ERROR_MESSAGES.PROCESS_NOT_FOUND);
  }
  const process = await processModel.getProcessById(id);
  return successResponse(res, process, SUCCESS_MESSAGES.PROCESS_RETRIEVED)
});
// Mettre à jour un process
export const updateProcess = async (req, res) => {
  try {
    const { id } = req.params;
    const { process_name, params} = req.body;
    
    // Validations
    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID de projet invalide'
      });
    }
    
    if (!process_name || process_name.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Le nom du process est requis'
      });
    }

    // Vérifier si le process existe
    const exists = await processModel.ProcessExists(id);
    if (!exists) {
      return res.status(404).json({
        success: false,
        message: 'Process non trouvé'
      });
    }
    
    let changes = await processModel.updateProcess(id, { process_name: process_name.trim() });

    if (params){
      for (const param of params){
        const change = await processModel.updateParam(id, {
          param_name: param.param_name,
          id_process: param.id_process,
          type_name: param.type_name,
          min: parseFloat(param.min),
          max: parseFloat(param.max),
          unit: param.unit
        });
        changes += change;

        if(param.type_name == "LIST_S"){
          if (param.items) {
            for(item of items){
              if(item.id_item){
                const c = await processModel.updateListS(item.id_item, {item_value: item.value, id_param: item.id_param});
                changes+=c;
              }
              else{
                await processModel.createListS({item_value: item.value, id_param: item.id_param});
              };
            };
          };
        };

        if(param.type_name == "LIST_N"){
          if (param.items) {
            for(item of items){
              if(item.id_item){
                const c = await processModel.updateListN(item.id_item, {item_value: item.value, id_param: item.id_param});
                changes+=c;
              }
              else{
                await processModel.createListN({item_value: item.value, id_param: item.id_param});
              };
            };
          };
        };
      };
    };
    
    if (changes === 0) {
      return res.status(404).json({
        success: false,
        message: 'Aucune modification effectuée'
      });
    }
    
    res.json({
      success: true,
      message: 'process mis à jour avec succès',
      data: {
        id_process: parseInt(id),
        process_name: process_name.trim(),
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du process',
      error: error.message
    });
  }
};

// Supprimer un process
export const deleteProcess = [
  validateId('id'),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    
    // Vérifier si le projet existe
    const exists = await processModel.ProcessExists(id);
    if (!exists) {
      return notFoundResponse(res, ERROR_MESSAGES.PROCESS_NOT_FOUND);
    }
    
    const changes = await processModel.deleteProcessById(id);
    
    if (changes === 0) {
      return notFoundResponse(res, 'Aucune suppression effectuée');
    }
    
    return successResponse(res, { id_process: id }, SUCCESS_MESSAGES.PROCESS_DELETED);
  })
];


//Parameters

export const createParam = asyncHandler( async (req, res) => {
  const {
    param_name,
    id_process,
    type_name ,
    min,
    max,
    unit
  } = req.body;

  // Vérifier si le projet existe
  const exists = await processModel.ProcessExists(id_process);
  if (!exists) {
    return notFoundResponse(res, ERROR_MESSAGES.PROCESS_NOT_FOUND);
  };

  const ID = await processModel.createParam({
    param_name: param_name,
    id_process: id_process,
    type_name: type_name,
    min: min,
    max: max,
    unit: unit
  });

  if (!ID){
    throw new Error('Error while creating parameters');
  };
  return successResponse(res, ID, SUCCESS_MESSAGES.PARAMETER_CREATED);
});

export const getAllParams = asyncHandler(async (req, res) => {
  const params = await processModel.getAllParam();
  return successResponse(res, params, SUCCESS_MESSAGES.PARAMETERS_RETRIVED);
});

export const getParamById = asyncHandler(async (req, res) => {
  const {id} = req.params;
  const exist = await processModel.ParamExists(id);
  if(!exist){
    return notFoundResponse(res, 'Parameter not Found');
  };
  const param = await processModel.getParamById(id);
  return successResponse(res, param, SUCCESS_MESSAGES.PARAMETER_RETRIVED);
});

export const deleteParam = asyncHandler(async (req, res) => {
  const {id} = req.params;
  const exist = await processModel.ParamExists(id);
  if(!exist){
    return notFoundResponse(res, 'Parameter not Found');
  };
  const changes = await processModel.deleteParam(id);
    
  if (changes === 0) {
    return notFoundResponse(res, 'No suppretion');
  }
  
  return successResponse(res, { id_param: id }, SUCCESS_MESSAGES.PARAMETER_DELETED);
});

export const getParamByProcessId = asyncHandler(async (req, res) => {
  const {id} = req.params;
  const exist = await processModel.ProcessExists(id);
  if(!exist){
    return notFoundResponse(res, 'Process not Found');
  };

  const params = await processModel.getParamByProcessId(id);
  const result = [];
  for(const param of params){
    switch (param.type_name) {
      case 'LIST_S':
        const items = await processModel.getListSByParamId(param.id_param);
        result.push({
          id_param: param.id_param,
          param_name: param.param_name,
          type_name: param.type_name,
          id_process: param.id_process,
          min: param.min,
          max: param.max,
          unit: param.unit,
          items: items
        });
        break;

      case 'LIST_N':
        const itemn = await processModel.getListNByParamId(param.id_param);
        result.push({
          id_param: param.id_param,
          param_name: param.param_name,
          type_name: param.type_name,
          id_process: param.id_process,
          min: param.min,
          max: param.max,
          unit: param.unit,
          items: itemn
        });
        break;

      default:
        result.push({
          id_param: param.id_param,
          param_name: param.param_name,
          type_name: param.type_name,
          id_process: param.id_process,
          min: param.min,
          max: param.max,
          unit: param.unit,
          items: []
        });
        break;
    }};

  return successResponse(res, result, SUCCESS_MESSAGES.PARAMETERS_RETRIVED);
});


//LISTs

export const getListSById = asyncHandler(async (req,res) => {
  const {id} = req.params;
  const value = await processModel.getListSById(id);
  return successResponse(res, value, SUCCESS_MESSAGES.LIST_RETRIVED)
});

export const getListSByParamId = asyncHandler(async (req,res) => {
  const {id} = req.params;
  const exist = await processModel.ParamExists(id);
  if(!exist){
    return notFoundResponse(res, 'Parameter not Found');
  };
  const Choices = await processModel.getListSByParamId(id);
  if(!Choices){
    return notFoundResponse(res, 'No choice found');
  };
  return successResponse(res, Choices, SUCCESS_MESSAGES.LIST_RETRIVED);
});

export const deleteListS = asyncHandler(async(req,res) => {
  const {id} = req.params;
  const exist = await processModel.ListSExists(id);
  if(!exist){
    return notFoundResponse(res, 'Choice not Found');
  };

  const changes = await processModel.deleteListS(id);
    
  if (changes === 0) {
    return notFoundResponse(res, 'No suppretion');
  }
  
  return successResponse(res, { id_choice: id }, SUCCESS_MESSAGES.CHOICE_DELETED);
});

export const getItemSByValue = asyncHandler(async(req,res) => {
  const {id_param, value} = req.body;
  const id = await processModel.getItemSByValue(id_param, value);
  return successResponse(res, id, SUCCESS_MESSAGES.ITEM_RETRIVED);
});







export const getListNById = asyncHandler(async (req,res) => {
  const {id} = req.params;
  const value = await processModel.getListNById(id);
  return successResponse(res, value, SUCCESS_MESSAGES.LIST_RETRIVED)
});

export const getListNByParamId = asyncHandler(async (req,res) => {
  const {id} = req.params;
  const exist = await processModel.ParamExists(id);
  if(!exist){
    return notFoundResponse(res, 'Parameter not Found');
  };
  const Choices = await processModel.getListNByParamId(id);
  if(!Choices){
    return notFoundResponse(res, 'No choice found');
  };
  return successResponse(res, Choices, SUCCESS_MESSAGES.LIST_RETRIVED);
});

export const deleteListN = asyncHandler(async(req,res) => {
  const {id} = req.params;
  const exist = await processModel.ListNExists(id);
  if(!exist){
    return notFoundResponse(res, 'Choice not Found');
  };

  const changes = await processModel.deleteListN(id);
    
  if (changes === 0) {
    return notFoundResponse(res, 'No suppretion');
  };
  
  return successResponse(res, { id_choice: id }, SUCCESS_MESSAGES.CHOICE_DELETED);
});

export const getItemNByValue = asyncHandler(async(req,res) => {
  const {id_param, value} = req.body;
  const id = await processModel.getItemNByValue(id_param, parseInt(value));
  return successResponse(res, id, SUCCESS_MESSAGES.ITEM_RETRIVED);
});