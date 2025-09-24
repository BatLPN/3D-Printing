import * as service3mf from '../services/3mfService.js';
import path from 'path';
import fs from 'fs';
import { dirname } from 'path';
import { fileURLToPath } from 'url';
import { successResponse, validationErrorResponse, errorResponse, notFoundResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validateId } from '../middleware/validation.js';
import { ERROR_MESSAGES, SUCCESS_MESSAGES } from '../config/constants.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Middleware de validation pour fichier 3mf
const validate3mfFile = (req, res, next) => {
  console.log('📁 Validation fichier 3mf:', req.file ? req.file.originalname : 'Aucun fichier');
  
  if (!req.file) {
    console.log('❌ Aucun fichier fourni');
    return validationErrorResponse(res, ERROR_MESSAGES.FILE_NOT_PROVIDED);
  }

  if (!req.file.originalname.toLowerCase().endsWith('.3mf')) {
    console.log('❌ Fichier non .3mf:', req.file.originalname);
    service3mf.cleanupTempFile(req.file.path);
    return validationErrorResponse(res, ERROR_MESSAGES.FILE_3MF_ONLY);
  }

  console.log('✅ Validation fichier 3mf réussie');
  next();
};

// Endpoint pour extraire les paramètres d'un fichier .3mf
export const extract3mfParams = [
  validate3mfFile,
  asyncHandler(async (req, res) => {
    try {
      // Traiter le fichier .3mf
      const result = await service3mf.process3mfFile(req.file.path, req.file.originalname);

      const responseData = {
        success: true,
        params: result.params,
        filename: result.file.originalName,
        stored_path: result.file.filePath
      };

      return successResponse(res, responseData, SUCCESS_MESSAGES.FILE_3MF_PARAMS_EXTRACTED);

    } catch (error) {
      console.error('❌ Erreur extraction 3mf:', error);
      // Nettoyer le fichier temporaire en cas d'erreur
      if (req.file) {
        service3mf.cleanupTempFile(req.file.path);
      }
      throw error; // L'asyncHandler gèrera l'erreur
    }
  })
];

// Endpoint pour extraire ET sauvegarder les paramètres pour une pièce
//!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!! non fonctionnel avec la nouvelle base de données
export const extract3mfParamsAndSave = [
  validateId('pieceId'),
  validate3mfFile,
  asyncHandler(async (req, res) => {
    try {
      const { pieceId } = req.params;
      
      // Traiter le fichier .3mf
      const result = await service3mf.process3mfFile(req.file.path, req.file.originalname);

      // Préparer les données Ultimaker pour la sauvegarde
      const ultimakerData = {
        id_piece: parseInt(pieceId),
        material: result.params.material,
        nozzle: result.params.nozzle,
        resolution: result.params.resolution,
        infill_density: result.params.infill_density,
        infill_pattern: result.params.infill_pattern,
        shell_thickness_side: result.params.shell_thickness_side,
        shell_thickness_floor: result.params.shell_thickness_floor,
        support: result.params.support,
        adhesion: result.params.adhesion
      };

      // Vérifier si des paramètres Ultimaker existent déjà pour cette pièce
      const existingParams = await ultiModel.exists(pieceId);
      
      let savedId;
      if (existingParams) {
        // Mettre à jour les paramètres existants
        await ultiModel.update(pieceId, ultimakerData);
        savedId = pieceId;
      } else {
        // Créer de nouveaux paramètres
        savedId = await ultiModel.create(ultimakerData);
      }

      const responseData = {
        id_ultimaker: savedId,
        params: result.params,
        filename: result.file.originalName,
        stored_path: result.file.filePath,
        saved_to_database: true
      };

      return successResponse(res, responseData, SUCCESS_MESSAGES.FILE_3MF_PARAMS_SAVED);

    } catch (error) {
      // Nettoyer le fichier temporaire en cas d'erreur
      if (req.file) {
        service3mf.cleanupTempFile(req.file.path);
      }
      throw error; // L'asyncHandler gèrera l'erreur
    }
  })
];

// Endpoint pour récupérer les informations d'un fichier .3mf stocké
export const get3mfFileInfo = asyncHandler(async (req, res) => {
  const { filename } = req.params;
  
  // Ici on pourrait ajouter une logique pour récupérer les infos du fichier
  // depuis la base de données si nécessaire
  
  return successResponse(res, { filename }, SUCCESS_MESSAGES.FILE_3MF_INFO_RETRIEVED);
});

// Endpoint pour télécharger un fichier .3mf stocké
export const download3mfFile = asyncHandler(async (req, res) => {
  const { filename } = req.params;
  
  // Construire le chemin du fichier
  const filePath = path.join(__dirname, '../data/3mf_files/', filename);
  
  // Vérifier que le fichier existe
  if (!fs.existsSync(filePath)) {
    return notFoundResponse(res, ERROR_MESSAGES.FILE_3MF_NOT_FOUND);
  }
  
  // Télécharger le fichier
  res.download(filePath, filename);
});

// Endpoint pour sauvegarder des paramètres Ultimaker pour une pièce (sans fichier)
export const saveUltimakerParamsForPiece = [
  validateId('pieceId'),
  asyncHandler(async (req, res) => {
    const { pieceId } = req.params;
    const {
      material,
      nozzle,
      resolution,
      infill_density,
      infill_pattern,
      shell_thickness_side,
      shell_thickness_floor,
      support,
      adhesion
    } = req.body;

    // Préparer les données Ultimaker pour la sauvegarde
    const ultimakerData = {
      id_piece: parseInt(pieceId),
      material: material || 'PLA',
      nozzle: parseFloat(nozzle) || 0.4,
      resolution: parseFloat(resolution) || 0.2,
      infill_density: parseInt(infill_density) || 20,
      infill_pattern: infill_pattern || 'lines',
      shell_thickness_side: parseFloat(shell_thickness_side) || 0.8,
      shell_thickness_floor: parseFloat(shell_thickness_floor) || 0.8,
      support: Boolean(support),
      adhesion: Boolean(adhesion)
    };

    // Vérifier si des paramètres Ultimaker existent déjà pour cette pièce
    const existingParams = await ultiModel.exists(pieceId);
    
    let savedId;
    if (existingParams) {
      // Mettre à jour les paramètres existants
      await ultiModel.update(pieceId, ultimakerData);
      savedId = pieceId;
    } else {
      // Créer de nouveaux paramètres
      savedId = await ultiModel.create(ultimakerData);
    }

    const responseData = {
      id_ultimaker: savedId,
      params: ultimakerData,
      saved_to_database: true,
      action: existingParams ? 'updated' : 'created'
    };

    return successResponse(res, responseData, SUCCESS_MESSAGES.ULTIMAKER_CREATED);
  })
];