import * as projectModel from '../models/project.models.js';
import * as pieceModel from '../models/piece.models.js';
import { successResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validateSearchTerm } from '../middleware/validation.js';
import { SUCCESS_MESSAGES } from '../config/constants.js';

// Recherche globale dans les projets et pièces
export const globalSearch = [
  validateSearchTerm,
  asyncHandler(async (req, res) => {
    const searchTerm = req.query.q;
    
    // Rechercher en parallèle dans les projets et les pièces
    const [projects, pieces] = await Promise.all([
      projectModel.searchProjects(searchTerm),
      pieceModel.searchPieces(searchTerm)
    ]);
    
    const searchResults = {
      query: searchTerm,
      projects: {
        count: projects.length,
        results: projects
      },
      pieces: {
        count: pieces.length,
        results: pieces
      },
      total_results: projects.length + pieces.length
    };
    
    return successResponse(res, searchResults, SUCCESS_MESSAGES.SEARCH_COMPLETED);
  })
]; 