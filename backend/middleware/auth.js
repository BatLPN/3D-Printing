import { auth, hasRole, isSuperuser } from '../config/auth.js';
import { errorResponse } from '../utils/apiResponse.js';

/**
 * Middleware pour vérifier qu'un utilisateur est authentifié
 */
export const requireAuth = async (req, res, next) => {
  try {
    // Récupérer la session depuis les headers ou cookies
    const session = await auth.api.getSession({
      headers: req.headers,
    });

    if (!session) {
      return errorResponse(res, 'Authentification requise', 401);
    }

    // Ajouter l'utilisateur et la session à l'objet request
    req.user = session.user;
    req.session = session.session;
    
    next();
  } catch (error) {
    console.error('Erreur middleware auth:', error);
    return errorResponse(res, 'Erreur d\'authentification', 401);
  }
};

/**
 * Middleware pour vérifier qu'un utilisateur est superuser
 */
export const requireSuperuser = async (req, res, next) => {
  try {
    // Assurer que req.user est défini même si requireAuth n'a pas été appelé avant
    if (!req.user) {
      const session = await auth.api.getSession({ headers: req.headers });
      if (!session) {
        return errorResponse(res, 'Authentification requise', 401);
      }
      req.user = session.user;
      req.session = session.session;
    }

    if (!isSuperuser(req.user)) {
      return errorResponse(res, 'Accès réservé aux superviseurs', 403);
    }

    next();
  } catch (error) {
    return errorResponse(res, 'Erreur d\'authentification', 401);
  }
};

/**
 * Middleware optionnel pour récupérer l'utilisateur s'il est connecté
 * (ne bloque pas si non authentifié)
 */
export const optionalAuth = async (req, res, next) => {
  try {
    const session = await auth.api.getSession({
      headers: req.headers,
    });

    if (session) {
      req.user = session.user;
      req.session = session.session;
    }
    
    next();
  } catch (error) {
    // En cas d'erreur, on continue sans utilisateur
    next();
  }
}; 