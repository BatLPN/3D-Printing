import * as dataModel from '../models/data.models.js';
import { successResponse, createdResponse, notFoundResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validateId} from '../middleware/validation.js';
import { SUCCESS_MESSAGES } from '../config/constants.js';


// Créer de nouveaux paramètres
export const create = [
  asyncHandler(async (req, res) => {
    const {
      id_piece,
      datas
    } = req.body;

    try {
      const createdData = []

      //list of every boolean parameters
      if(datas){
        for (const data of datas){
          const process = await processModel.getParamById(data.id_param);
          const format = process.type_name;
          let value
          switch(format){
            case 'BOOL':
              value = Boolean(data.value)
              break;
            case 'TEXT':
              value = data.value
              break;
            case 'INT':
              value = parseInt(data.value)
              break;
            case 'REAL':
              value = parseFloat(data.value)
              break;
            case 'LIST_S':
              value = parseInt(data.value)
              break;
            case 'LIST_N':
              value = parseInt(data.value)
              break;
            default:
              throw "Wrong format"
          }
          const ID = await dataModel.create({
            id_piece : parseInt(id_piece),
            id_param: parseInt(data.id_param),
            format: format,
            value
          });
          
          const created = await dataModel.getDatabyID(ID)

          createdData.push({
            id_created: ID,
            id_param: created.id_param,
            format: created.type_name,
            data: created.value
          });
        }
      }
      
      return createdResponse(res, createdData, SUCCESS_MESSAGES.DATA_CREATED);
    }
    catch(err){
      console.error("Error when creating data :", err);
    };
  })
];


// get all data process
export const getAll = asyncHandler(async (req, res) => {
  const datas = await dataModel.getAll();
  return successResponse(res, datas, SUCCESS_MESSAGES.DATAS_RETRIVED);
});