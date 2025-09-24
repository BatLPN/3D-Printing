import { validationErrorResponse } from '../utils/apiResponse.js';

/**
 * Middlewares de validation centralisés
 */

// Validation d'un ID numérique
export const validateId = (paramName = 'id') => {
  return (req, res, next) => {
    const id = req.params[paramName];
    
    if (!id || isNaN(id) || parseInt(id) <= 0) {
      return validationErrorResponse(res, `${paramName} invalide`);
    }
    
    req.params[paramName] = parseInt(id);
    next();
  };
};

// Validation d'un unique_id de projet (format: PR-XXX)
export const validateProjectUniqueId = (req, res, next) => {
  const { uniqueId } = req.params;
  
  if (!uniqueId || !uniqueId.match(/^PR-\d{3}$/)) {
    return validationErrorResponse(res, 'Identifiant de projet invalide (format attendu: PR-XXX)');
  }
  
  next();
};

// Validation d'un unique_id de pièce (format: PR-XXX-XXX)
export const validatePieceUniqueId = (req, res, next) => {
  const { uniqueId } = req.params;
  
  if (!uniqueId || !uniqueId.match(/^PR-\d{3}-\d{3}$/)) {
    return validationErrorResponse(res, 'Identifiant de pièce invalide (format attendu: PR-XXX-XXX)');
  }
  
  next();
};

// Validation des champs requis dans le body
export const validateRequiredFields = (fields) => {
  return (req, res, next) => {
    const missingFields = fields.filter(field => {
      const value = req.body[field];
      return !value || (typeof value === 'string' && value.trim() === '');
    });
    
    if (missingFields.length > 0) {
      return validationErrorResponse(res, `Champs requis manquants: ${missingFields.join(', ')}`);
    }
    
    // Nettoyer les chaînes de caractères
    fields.forEach(field => {
      if (typeof req.body[field] === 'string') {
        req.body[field] = req.body[field].trim();
      }
    });
    
    next();
  };
};

// Validation des termes de recherche
export const validateSearchTerm = (req, res, next) => {
  const { q } = req.query;
  
  if (!q || q.trim() === '') {
    return validationErrorResponse(res, 'Terme de recherche requis');
  }
  
  req.query.q = q.trim();
  next();
};