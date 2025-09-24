import * as pieceModel from '../models/piece.models.js';
import * as dataModel from '../models/data.models.js';
import { successResponse, createdResponse, notFoundResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validateRequiredFields, validateId, validatePieceUniqueId } from '../middleware/validation.js';
import { ERROR_MESSAGES, SUCCESS_MESSAGES, DEFAULT_STATUS } from '../config/constants.js';

// Créer une nouvelle piece
export const createPiece = [
  validateRequiredFields(['piece_name', 'id_project', 'id_printing_machine']),
  asyncHandler(async (req, res) => {
    const {
      piece_name,
      id_project,
      id_printing_machine,
      status = DEFAULT_STATUS.PIECE
    } = req.body;
    
    const pieceId = await pieceModel.create({
      piece_name,
      id_project,
      id_printing_machine,
      status
    });
    
    return createdResponse(res, {
      id_piece: pieceId,
      piece_name
    }, SUCCESS_MESSAGES.PIECE_CREATED);
  })
];

export const createPieceWithDetails = [
  validateRequiredFields(['piece_name', 'id_project', 'id_printing_machine']),
  asyncHandler(async (req, res) => {
    const {
      piece_name,
      id_project,
      id_printing_machine = null,
      status = DEFAULT_STATUS.PIECE,
      data
    } = req.body;
    try {
      const pieceId = await pieceModel.create({
        piece_name,
        id_project,
        id_printing_machine,
        status
      });

      if(data){
        for(const param of data){
          const process = await processModel.getParamById(param.id_param);
          const format = process.type_name;
          const ID = await dataModel.create({
            id_piece: pieceId,
            id_param: param.id_param,
            format: format,
            value: param.value === "" ? null : param.value
          });
          if (!ID){
            throw new Error('Error while creating parameters');
          };
        }
      };

      return createdResponse(res, {
        id_piece: pieceId,
        piece_name
      }, SUCCESS_MESSAGES.PIECE_CREATED);

    } catch (error) {
      console.error("Error : ", error.message);
    }
  })
];


// Récupérer tous les Pieces (filtrés par utilisateur si connecté)
export const getAllPieces = asyncHandler(async (req, res) => {
  const userId = req.user?.id;
  
  // Si l'utilisateur est connecté, récupérer seulement ses pièces
  // Sinon récupérer toutes les pièces publiques
  const pieces = userId
    ? await pieceModel.getByUserId(userId)
    : await pieceModel.getAll();
    
  return successResponse(res, pieces, SUCCESS_MESSAGES.PIECES_RETRIEVED);
});

// Récupérer une piece par ID
export const getPieceById = [
  validateId('id'),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    
    const piece = await pieceModel.getById(id);
    
    if (!piece) {
      return notFoundResponse(res, ERROR_MESSAGES.PIECE_NOT_FOUND);
    }
    
    return successResponse(res, piece, SUCCESS_MESSAGES.PIECE_RETRIEVED);
  })
];

// Récupérer toutes les pieces d'un projet
export const getPiecesByProjectId = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Validation de l'ID
    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID de projet invalide'
      });
    }
    
    const pieces = await pieceModel.getPiecesByProjectId(id);
    
    if (!pieces) {
      return res.status(404).json({
        success: false,
        message: 'Piece non trouvé'
      });
    }
    
    res.json({
      success: true,
      message: 'Pieces récupérées',
      data: pieces
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des pieces',
      error: error.message
    });
  }
};


// Mettre à jour une Piece
export const updatePiece = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      piece_name,
      id_project,
      id_printing_machine,
      status = 'pending',
      data,
    } = req.body;
    
    // Validations
    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID de Piece invalide'
      });
    }
    if (!piece_name || piece_name.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Le nom de la piece est requis'
      });
    }
    if (!id_project) {
      return res.status(400).json({
        success: false,
        message: 'Le nom du projet est requis'
      });
    }
    if (!id_printing_machine) {
      return res.status(400).json({
        success: false,
        message: 'Le nom de l\'imprimante est requis'
      });
    }
    
    // Vérifier si la Piece existe
    const exists = await pieceModel.exists(id);
    if (!exists) {
      return res.status(404).json({
        success: false,
        message: 'Piece non trouvé'
      });
    }
    
    let changes = await pieceModel.update(id, {piece_name: piece_name.trim(), id_project: id_project, id_printing_machine: id_printing_machine, status: status.trim()});
    
    if(data){
      for(const param of data){
        const exist = await dataModel.Exists(param.id_data);
        if(exist){
          const change = await dataModel.update(param.id_data, {format: param.type_name, value: param.value});
          changes += change;
        }
        else {
          const change = await dataModel.create({id_piece: id, id_param: param.id_param, format: param.type_name, value: param.value});
          if(change){
            changes+=1;
          }
        }
      }
    }

    if (changes === 0) {
      return res.status(404).json({
        success: false,
        message: 'Aucune modification effectuée'
      });
    }
    
    res.json({
      success: true,
      message: 'Piece mise à jour avec succès',
      data: {
        id_piece: parseInt(id),
        piece_name: piece_name.trim(),
        id_project: id_project,
        id_printing_machine: id_printing_machine,
        status: status.trim()
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour de la piece',
      error: error.message
    });
  }
};

// Supprimer une Piece
export const deletePiece = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Validation de l'ID
    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID de Piece invalide'
      });
    }
    
    // Vérifier si la Piece existe
    const exists = await pieceModel.exists(id);
    if (!exists) {
      return res.status(404).json({
        success: false,
        message: 'Piece non trouvée'
      });
    }
    
    const changes = await pieceModel.deleteById(id);
    
    if (changes === 0) {
      return res.status(404).json({
        success: false,
        message: 'Aucune suppression effectuée'
      });
    }
    
    res.json({
      success: true,
      message: 'Piece supprimée avec succès',
      data: { id_project: parseInt(id) }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression de la piece',
      error: error.message
    });
  }
};

// Récupérer une pièce avec tous ses détails complets
export const getPieceCompleteDetails = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Validation de l'ID
    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID de pièce invalide'
      });
    }
    
    const piece = await pieceModel.getPieceWithCompleteDetails(id);
    
    if (!piece) {
      return res.status(404).json({
        success: false,
        message: 'Pièce non trouvée'
      });
    }
    
    res.json({
      success: true,
      message: 'Détails complets de la pièce récupérés',
      data: piece
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des détails de la pièce',
      error: error.message
    });
  }
};

// Récupérer une pièce par unique_id (ex: PR-001-001)
export const getPieceByUniqueId = [
  validatePieceUniqueId,
  asyncHandler(async (req, res) => {
    const { uniqueId } = req.params;
    
    const piece = await pieceModel.getByUniqueId(uniqueId);
    
    if (!piece) {
      return notFoundResponse(res, ERROR_MESSAGES.PIECE_NOT_FOUND);
    }
    
    return successResponse(res, piece, SUCCESS_MESSAGES.PIECE_RETRIEVED);
  })
];

// Récupérer une pièce avec ses détails complets par unique_id
export const getPieceCompleteDetailsByUniqueId = [
  validatePieceUniqueId,
  asyncHandler(async (req, res) => {
    const { uniqueId } = req.params;
    
    const piece = await pieceModel.getPieceWithCompleteDetailsByUniqueId(uniqueId);
    
    if (!piece) {
      return notFoundResponse(res, ERROR_MESSAGES.PIECE_NOT_FOUND);
    }
    
    return successResponse(res, piece, SUCCESS_MESSAGES.PIECE_DETAILS_RETRIEVED);
  })
];

