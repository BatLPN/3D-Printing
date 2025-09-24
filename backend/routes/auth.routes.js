import { Router } from 'express';
import { auth } from '../config/auth.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';
import { requireAuth, requireSuperuser } from '../middleware/auth.js';

const router = Router();

// Route personnalisée pour obtenir l'utilisateur actuel
router.get('/me', requireAuth, async (req, res) => {
  try {
    const user = req.user;
    
    return successResponse(res, {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      createdAt: user.createdAt,
      emailVerified: user.emailVerified,
    }, 'Utilisateur récupéré avec succès');
  } catch (error) {
    console.error('Erreur récupération utilisateur:', error);
    return errorResponse(res, 'Erreur lors de la récupération de l\'utilisateur');
  }
});

// Route pour promouvoir un utilisateur en superuser (réservée aux superusers)
router.patch('/users/:userId/promote', requireSuperuser, async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    if (!['user', 'superuser'].includes(role)) {
      return errorResponse(res, 'Rôle invalide. Doit être "user" ou "superuser"', 400);
    }

    // Mettre à jour le rôle directement dans la base de données
    // Better Auth ne fournit pas d'API pour modifier les champs custom directement
    // On utilise donc une requête SQL directe
    const db = auth.options.database;
    
    const stmt = db.prepare(`
      UPDATE user 
      SET role = ? 
      WHERE id = ?
    `);
    
    const result = stmt.run(role, userId);
    
    if (result.changes === 0) {
      return errorResponse(res, 'Utilisateur non trouvé', 404);
    }

    return successResponse(res, { userId, role }, 'Rôle mis à jour avec succès');
  } catch (error) {
    console.error('Erreur mise à jour rôle:', error);
    return errorResponse(res, 'Erreur lors de la mise à jour du rôle');
  }
});

// Route pour lister tous les utilisateurs (réservée aux superusers)
router.get('/users', requireSuperuser, async (req, res) => {
  try {
    const db = auth.options.database;
    
    const stmt = db.prepare(`
      SELECT id, email, name, role, createdAt, emailVerified
      FROM user 
      ORDER BY createdAt DESC
    `);
    
    const users = stmt.all();

    return successResponse(res, users, 'Liste des utilisateurs récupérée');
  } catch (error) {
    console.error('Erreur récupération utilisateurs:', error);
    return errorResponse(res, 'Erreur lors de la récupération des utilisateurs');
  }
});

// Route pour créer un compte superuser (réservée aux superusers existants)
router.post('/create-superuser', requireSuperuser, async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      return errorResponse(res, 'Email, mot de passe et nom requis', 400);
    }

    // Créer l'utilisateur via Better Auth
    const result = await auth.api.signUpEmail({
      body: {
        email,
        password,
        name,
      },
    });

    if (!result.user) {
      return errorResponse(res, 'Erreur lors de la création du compte', 400);
    }

    // Promouvoir immédiatement en superuser
    const db = auth.options.database;
    const stmt = db.prepare(`
      UPDATE user 
      SET role = 'superuser' 
      WHERE id = ?
    `);
    
    stmt.run(result.user.id);

    return successResponse(res, {
      id: result.user.id,
      email: result.user.email,
      name: result.user.name,
      role: 'superuser',
    }, 'Compte superuser créé avec succès');
  } catch (error) {
    console.error('Erreur création superuser:', error);
    return errorResponse(res, 'Erreur lors de la création du compte superuser');
  }
});

export default router; 

// IMPORTANT: placer l'adaptateur Better Auth APRÈS les routes personnalisées
// pour ne pas intercepter ces routes.
router.all('*', async (req, res) => {
  try {
    const fullPath = `/api/auth${req.path}`;
    const url = new URL(fullPath, `http://${req.get('host')}`);
    const request = new Request(url.toString(), {
      method: req.method,
      headers: req.headers,
      body: req.method !== 'GET' && req.method !== 'HEAD' ? JSON.stringify(req.body) : undefined,
    });

    const response = await auth.handler(request);
    res.status(response.status);
    response.headers.forEach((value, key) => {
      res.setHeader(key, value);
    });
    const body = await response.text();
    res.send(body);
  } catch (error) {
    console.error('Erreur Better Auth:', error);
    res.status(500).json({ error: 'Erreur serveur d\'authentification' });
  }
});