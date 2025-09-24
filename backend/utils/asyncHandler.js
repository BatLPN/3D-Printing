import { errorResponse } from './apiResponse.js';

/**
 * Wrapper pour gérer automatiquement les erreurs async dans les contrôleurs
 * Évite la duplication des try/catch
 */
export const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch((error) => {
      console.error('Erreur dans le contrôleur:', error);
      
      // Si l'erreur a déjà été gérée (réponse envoyée), ne pas envoyer de nouvelle réponse
      if (res.headersSent) {
        return next(error);
      }
      
      return errorResponse(res, 'Erreur interne du serveur', 500, error.message);
    });
  };
};

/**
 * Middleware de gestion d'erreur globale pour Express
 */
export const globalErrorHandler = (error, req, res, next) => {
  console.error('Erreur non gérée:', error);
  
  // Si l'erreur a déjà été gérée, ne pas envoyer de nouvelle réponse
  if (res.headersSent) {
    return next(error);
  }
  
  return errorResponse(res, 'Erreur interne du serveur', 500, error.message);
}; 