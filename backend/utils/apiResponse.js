/**
 * Utilitaires pour standardiser les réponses API
 */

// Réponse de succès
export const successResponse = (res, data = null, message = 'Succès', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    ...(Array.isArray(data) && { count: data.length })
  });
};

// Réponse d'erreur
export const errorResponse = (res, message = 'Erreur interne', statusCode = 500, error = null) => {
  const response = {
    success: false,
    message
  };
  
  if (error && process.env.NODE_ENV === 'development') {
    response.error = error;
  }
  
  return res.status(statusCode).json(response);
};

// Réponse de validation échouée
export const validationErrorResponse = (res, message) => {
  return errorResponse(res, message, 400);
};

// Réponse non trouvé
export const notFoundResponse = (res, message = 'Ressource non trouvée') => {
  return errorResponse(res, message, 404);
};

// Réponse de création réussie
export const createdResponse = (res, data, message = 'Créé avec succès') => {
  return successResponse(res, data, message, 201);
};

// Réponse sans contenu
export const noContentResponse = (res, message = 'Opération réussie') => {
  return res.status(204).json({
    success: true,
    message
  });
}; 