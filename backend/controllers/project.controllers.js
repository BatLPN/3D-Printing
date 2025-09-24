import * as projectModel from '../models/project.models.js';
import * as pieceModel from '../models/piece.models.js';
import * as dataModel from '../models/data.models.js';
import * as processModel from '../models/process.models.js';
import { successResponse, createdResponse, notFoundResponse, validationErrorResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validateRequiredFields, validateId, validateProjectUniqueId } from '../middleware/validation.js';
import { ERROR_MESSAGES, SUCCESS_MESSAGES } from '../config/constants.js';


// Créer un nouveau projet
export const createProject = [
  validateRequiredFields(['project_name']),
  asyncHandler(async (req, res) => {
    const { project_name, privacy } = req.body;
    const created_by = req.user?.id; // ID de l'utilisateur connecté
    
    const projectId = await projectModel.create({
      project_name,
      created_by,
      privacy
    });
    
    return createdResponse(res, {
      id_project: projectId,
      project_name
    }, SUCCESS_MESSAGES.PROJECT_CREATED);
  })
];

// Créer un nouveau projet avec des pièces et leurs paramètres
export const createProjectWithPieces = [
  validateRequiredFields(['project_name']),
  asyncHandler(async (req, res) => {
    const { project_name, privacy, pieces = [] } = req.body;
    const created_by = req.user?.id; // ID de l'utilisateur connecté
    
    // Validation des pièces si fournies
    if (pieces.length > 0) {
      for (const piece of pieces) {
        if (!piece.piece_name?.trim()) {
          return validationErrorResponse(res, 'Tous les noms de pièces sont requis');
        }
      }
    }
    
    // 1. Créer le projet
    const projectId = await projectModel.create({
      project_name,
      created_by,
      privacy
    });
    
    // 2. Récupérer le projet créé avec son unique_id
    const createdProject = await projectModel.getById(projectId);
    if (!createdProject) {
      throw new Error('Erreur lors de la récupération du projet créé');
    }
    
    const createdPieces = [];
    
    // 3. Créer les pièces et leurs paramètres si fournies
    if (pieces.length > 0) {
      for (const piece of pieces) {
        // Valider et convertir l'ID de l'imprimante
        let printingMachineId = null;
        if (piece.id_printing_machine && piece.id_printing_machine !== -1 && piece.id_printing_machine !== '-1') {
          printingMachineId = parseInt(piece.id_printing_machine);
          if (isNaN(printingMachineId)) {
            printingMachineId = null;
          }
        }

        // Créer la pièce
        const pieceId = await pieceModel.create({
          piece_name: piece.piece_name.trim(),
          id_project: projectId,
          id_printing_machine: printingMachineId,
          status: piece.status || 'pending'
        });
        
        // Récupérer la pièce créée avec son unique_id
        const createdPiece = await pieceModel.getById(pieceId);
        
        // Créer les paramètres si fournis
        const params = [];
        if (piece.data) {
          for(const data of piece.data){
            const process = await processModel.getParamById(data.id_param);
            const format = process.type_name;
            const param = await dataModel.create({id_piece: createdPiece.id_piece, id_param: data.id_param, format: format, value: data.value === "" ? null : data.value});
            if(!param){
              throw new Error("Error while adding data");
            };
            params.push(param);
        }};
        
        createdPieces.push({
          piece_name: createdPiece.piece_name,
          unique_id: createdPiece.unique_id,
          params: params
        });
      }
    }
    
    // Réponse dans le format exact attendu par le frontend
    const responseData = {
      project: {
        id_project: createdProject.id_project,
        project_name: createdProject.project_name
      },
      pieces: createdPieces
    };
    
    const message = createdPieces.length > 0
      ? `Projet créé avec ${createdPieces.length} pièce(s) et leurs paramètres d'impression`
      : 'Projet créé avec succès';
    
    
    return createdResponse(res, responseData, message);
  })
];

// Récupérer tous les projets (filtrés par utilisateur si connecté)
export const getAllProjects = asyncHandler(async (req, res) => {
  const userId = req.user?.id;
  
  // Si l'utilisateur est connecté, récupérer seulement ses projets
  // Sinon récupérer tous les projets publics
  const projects = userId
    ? await projectModel.getByUserId(userId)
    : await projectModel.getAll();
    
  return successResponse(res, projects, SUCCESS_MESSAGES.PROJECTS_RETRIEVED);
});

// Get all public project
export const getPublicProject = asyncHandler(async(req,res) => {
  const projects = await projectModel.getPublic();
  return successResponse(res, projects, SUCCESS_MESSAGES.PROJECTS_RETRIEVED);
});

// Récupérer un projet par ID
export const getProjectById = [
  validateId('id'),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    
    const project = await projectModel.getById(id);
    
    if (!project) {
      return notFoundResponse(res, ERROR_MESSAGES.PROJECT_NOT_FOUND);
    }
    
    return successResponse(res, project, SUCCESS_MESSAGES.PROJECT_RETRIEVED);
  })
];

// Mettre à jour un projet
export const updateProject = async (req, res) => {
  try {
    const { id } = req.params;
    const { project_name } = req.body;
    
    // Validations
    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID de projet invalide'
      });
    }
    
    if (!project_name || project_name.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Le nom du projet est requis'
      });
    }
    
    // Vérifier si le projet existe
    const exists = await projectModel.exists(id);
    if (!exists) {
      return res.status(404).json({
        success: false,
        message: 'Projet non trouvé'
      });
    }
    
    const changes = await projectModel.update(id, { project_name: project_name.trim() });
    
    if (changes === 0) {
      return res.status(404).json({
        success: false,
        message: 'Aucune modification effectuée'
      });
    }
    
    res.json({
      success: true,
      message: 'Projet mis à jour avec succès',
      data: {
        id_project: parseInt(id),
        project_name: project_name.trim()
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du projet',
      error: error.message
    });
  }
};

// Supprimer un projet
export const deleteProject = [
  validateId('id'),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    
    // Vérifier si le projet existe
    const exists = await projectModel.exists(id);
    if (!exists) {
      return notFoundResponse(res, ERROR_MESSAGES.PROJECT_NOT_FOUND);
    }
    
    const changes = await projectModel.deleteById(id);
    
    if (changes === 0) {
      return notFoundResponse(res, 'Aucune suppression effectuée');
    }
    
    return successResponse(res, { id_project: id }, SUCCESS_MESSAGES.PROJECT_DELETED);
  })
];

// Récupérer un projet avec ses pièces
export const getProjectWithPieces = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Validation de l'ID
    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID de projet invalide'
      });
    }
    
    const project = await projectModel.getWithPieces(id);
    
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Projet non trouvé'
      });
    }
    
    res.json({
      success: true,
      message: 'Projet avec pièces récupéré',
      data: project
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du projet avec pièces',
      error: error.message
    });
  }
};

// Récupérer un projet avec ses pièces et paramètres complets
export const getProjectCompleteDetails = [
  validateId('id'),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    
    const project = await projectModel.getById(id);
    const pieces = await pieceModel.getPiecesByProjectId(id);
    const piece_details=[];
    for (const piece of pieces){
      const details = await pieceModel.getPieceWithCompleteDetails(piece.id_piece);
      piece_details.push(details)
    };
    
    if (!project) {
      return notFoundResponse(res, ERROR_MESSAGES.PROJECT_NOT_FOUND);
    }
    
    return successResponse(res, {
      id_project: project.id_project,
      project_name: project.project_name,
      unique_id: project.unique_id,
      created_at: project.created_at,
      pieces: piece_details
    }, SUCCESS_MESSAGES.PROJECT_DETAILS_RETRIEVED);
  })
];

// Récupérer un projet par unique_id (ex: PR-001)
export const getProjectByUniqueId = [
  asyncHandler(async (req, res) => {
    const { uniqueId } = req.params;
    
    const project = await projectModel.getByUniqueId(uniqueId);
    
    if (!project) {
      return notFoundResponse(res, ERROR_MESSAGES.PROJECT_NOT_FOUND);
    }
    
    return successResponse(res, project, SUCCESS_MESSAGES.PROJECT_RETRIEVED);
  })
];

// Récupérer un projet avec ses détails complets par unique_id
export const getProjectCompleteDetailsByUniqueId = [
  asyncHandler(async (req, res) => {
    const { uniqueId } = req.params;
    
    const project = await projectModel.getByUniqueId(uniqueId);
    const pieces = await pieceModel.getPiecesByProjectId(project.id_project);
    const piece_details=[];
    for (const piece of pieces){
      const details = await pieceModel.getPieceWithCompleteDetails(piece.id_piece);
      piece_details.push(details)
    };
    
    if (!project) {
      return notFoundResponse(res, ERROR_MESSAGES.PROJECT_NOT_FOUND);
    }
    
    return successResponse(res, {
      id_project: project.id_project,
      project_name: project.project_name,
      unique_id: project.unique_id,
      created_at: project.created_at,
      pieces: piece_details
    }, SUCCESS_MESSAGES.PROJECT_DETAILS_RETRIEVED);
  })
];
