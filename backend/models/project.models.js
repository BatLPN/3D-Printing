import { dbRun, dbGet, dbAll, dbUpdate, dbExists, getNextUniqueId } from '../utils/dbHelpers.js';

// Créer un nouveau projet
export const create = async (projectData) => {
  const { project_name, created_by, privacy } = projectData;
  
  // Génération de l'unique_id pour le projet
  const projectCode = await getNextUniqueId(
    'Project',
    'unique_id',
    { start: 4, length: 3 },
    'PR-%'
  );
  const unique_id = `PR-${projectCode}`;

  const sql = `
    INSERT INTO Project (project_name, unique_id, created_by, privacy)
    VALUES (?, ?, ?, ?)
  `;
  
  return dbRun(sql, [project_name, unique_id, created_by, privacy]);
};

// Récupérer tous les projets
export const getAll = () => {
  const sql = 'SELECT * FROM Project ORDER BY created_at DESC';
  return dbAll(sql);
};

//Get all public project
export const getPublic = () => {
  const sql = "SELECT * FROM Project WHERE privacy = 'public' OR privacy = 'semi-public' ORDER BY created_at DESC";
  return dbAll(sql);
}

// Récupérer les projets d'un utilisateur spécifique
export const getByUserId = (userId) => {
  const sql = 'SELECT * FROM Project WHERE created_by = ? ORDER BY created_at DESC';
  return dbAll(sql, [userId]);
};

// Récupérer un projet par ID
export const getById = (id) => {
  const sql = 'SELECT * FROM Project WHERE id_project = ?';
  return dbGet(sql, [id]);
};

// Récupérer un projet par unique_id (ex: PR-001)
export const getByUniqueId = (uniqueId) => {
  const sql = 'SELECT * FROM Project WHERE unique_id = ?';
  return dbGet(sql, [uniqueId]);
};

// Mettre à jour un projet
export const update = (id, projectData) => {
  const { project_name } = projectData;
  const sql = `
    UPDATE Project
    SET project_name = ?
    WHERE id_project = ?
  `;
  return dbUpdate(sql, [project_name, id]);
};

// Supprimer un projet
export const deleteById = (id) => {
  const sql = 'DELETE FROM Project WHERE id_project = ?';
  return dbUpdate(sql, [id]);
};

// Récupérer un projet avec ses pièces
export const getWithPieces = (id) => {
  const sql = `
    SELECT
      p.*,
      COUNT(pc.id_piece) as piece_count
    FROM Project p
    LEFT JOIN Piece pc ON p.id_project = pc.id_project
    WHERE p.id_project = ?
    GROUP BY p.id_project
  `;
  return dbGet(sql, [id]);
};

// Vérifier si un projet existe
export const exists = (id) => {
  return dbExists('Project', 'id_project', id);
};

// Rechercher des projets par nom ou ID
export const searchProjects = (searchTerm) => {
  const sql = `
    SELECT
      p.*,
      COUNT(pc.id_piece) as piece_count
    FROM Project p
    LEFT JOIN Piece pc ON p.id_project = pc.id_project
    WHERE p.project_name LIKE ?
      OR p.id_project = ?
      OR p.unique_id LIKE ?
    GROUP BY p.id_project
    ORDER BY p.created_at DESC
    LIMIT 20
  `;
  
  const searchPattern = `%${searchTerm}%`;
  const projectId = parseInt(searchTerm) || null;
  
  return dbAll(sql, [searchPattern, projectId, searchPattern]);
};
