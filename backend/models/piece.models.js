import { dbRun, dbGet, dbAll, dbUpdate, dbExists } from '../utils/dbHelpers.js';

export const create = async (pieceData) => {
  const {
    piece_name,
    id_project,
    id_printing_machine,
    status = 'pending'
  } = pieceData;

  // Création de l'unique_id de la pièce
  const projectCode = String(id_project).padStart(3, '0');
  const getMaxSQL = `
    SELECT MAX(CAST(SUBSTR(unique_id, 8, 3) AS INTEGER)) AS maxIndex
    FROM Piece
    WHERE id_project = ?
      AND unique_id LIKE ?
  `;

  const row = await dbGet(getMaxSQL, [id_project, `PR-${projectCode}-%`]);
  const nextPieceIndex = (row?.maxIndex || 0) + 1;
  const pieceCode = String(nextPieceIndex).padStart(3, '0');
  const unique_id = `PR-${projectCode}-${pieceCode}`;
    
  const sql = `
    INSERT INTO Piece (piece_name, unique_id, id_project, id_printing_machine, status)
    VALUES (?, ?, ?, ?, ?)
  `;
    
  return dbRun(sql, [piece_name, unique_id, id_project, id_printing_machine, status]);
};


// Récupérer toutes les pieces
export const getAll = () => {
  const sql = 'SELECT * FROM Piece ORDER BY created_at DESC';
  return dbAll(sql);
};

// Récupérer toutes les pieces d'un utilisateur spécifique
export const getByUserId = (userId) => {
  const sql = `
    SELECT p.* 
    FROM Piece p
    INNER JOIN Project pr ON p.id_project = pr.id_project
    WHERE pr.created_by = ?
    ORDER BY p.created_at DESC
  `;
  return dbAll(sql, [userId]);
};

// Récupérer une piece par ID
export const getById = (id) => {
  const sql = 'SELECT * FROM Piece WHERE id_piece = ?';
  return dbGet(sql, [id]);
};

// Récupérer une pièce par unique_id (ex: PR-001-001)
export const getByUniqueId = (uniqueId) => {
  const sql = 'SELECT * FROM Piece WHERE unique_id = ?';
  return dbGet(sql, [uniqueId]);
};


// Récupérer toutes les pieces d'un projet par son ID
export const getPiecesByProjectId = (id) => {
  const sql = 'SELECT * FROM Piece WHERE id_project = ? ORDER BY created_at DESC';
  return dbAll(sql, [id]);
};

// Mettre à jour une piece
export const update = (id, pieceData) => {
  const {
    piece_name,
    id_project,
    id_printing_machine,
    status
  } = pieceData;

  const sql = `
    UPDATE Piece
    SET piece_name = ?,
        id_project = ?,
        id_printing_machine = ?,
        status = ?
    WHERE id_piece = ?
  `;
  
  return dbUpdate(sql, [piece_name, id_project, id_printing_machine, status, id]);
};

// Supprimer une piece
export const deleteById = (id) => {
  const sql = 'DELETE FROM Piece WHERE id_piece = ?';
  return dbUpdate(sql, [id]);
};

// Vérifier si une piece existe
export const exists = (id) => {
  return dbExists('Piece', 'id_piece', id);
};

// Récupérer une pièce avec tous ses détails complets
export const getPieceWithCompleteDetails = async (id) => {
  const sql = `
    SELECT
      p.*,
      pr.project_name,
      pr.created_at as project_created_at,
      pm.machine_name as printing_machine_name,
      pm.id_process as id_process
    FROM Piece p
    LEFT JOIN Project pr ON p.id_project = pr.id_project
    LEFT JOIN Printing_machine pm ON p.id_printing_machine = pm.id_printing_machine
    WHERE p.id_piece = ?
  `;
  
  const piece = await dbGet(sql, [id]);

  if (!piece) {
    return null;
  }
  
  const sql_data = `
  SELECT
    d.id_data,
    p.param_name,
    p.type_name,
    p.id_param,
    p.unit,
    CASE
      WHEN d.data_bool IS NOT NULL THEN d.data_bool
      WHEN d.data_string IS NOT NULL THEN d.data_string
      WHEN d.data_int IS NOT NULL THEN d.data_int
      WHEN d.data_float IS NOT NULL THEN d.data_float
      WHEN d.id_item_S IS NOT NULL THEN d.id_item_S
      WHEN d.id_item_N IS NOT NULL THEN d.id_item_N
    END AS value
  FROM Data_process d
  LEFT JOIN Process_parameter p ON d.id_param = p.id_param
  WHERE id_piece = ?
  ORDER BY id_data DESC
  `
  const data = await dbAll(sql_data, [id])

  // Formater la réponse
  const result = {
    id_piece: piece.id_piece,
    piece_name: piece.piece_name,
    unique_id: piece.unique_id,
    status: piece.status,
    created_at: piece.created_at,
    project: {
      id_project: piece.id_project,
      project_name: piece.project_name,
      created_at: piece.project_created_at
    },
    printing_machine: {
      id_printing_machine: piece.id_printing_machine,
      machine_name: piece.printing_machine_name,
      id_process: piece.id_process
    },
    data: data,
  };
  

  return result;
};

// Récupérer une pièce avec tous ses détails complets par unique_id
export const getPieceWithCompleteDetailsByUniqueId = async (uniqueId) => {
  
  const sql = `
    SELECT
      p.*,
      pr.project_name,
      pr.unique_id as project_unique_id,
      pr.created_at as project_created_at,
      pm.machine_name as printing_machine_name,
      pm.id_process as id_process
    FROM Piece p
    LEFT JOIN Project pr ON p.id_project = pr.id_project
    LEFT JOIN Printing_machine pm ON p.id_printing_machine = pm.id_printing_machine
    WHERE p.unique_id = ?
  `;
  
  const piece = await dbGet(sql, [uniqueId]);

  if (!piece) {
    return null;
  }
  
  const sql_data = `
  SELECT
    d.id_data,
    p.param_name,
    p.type_name,
    p.id_param,
    p.unit,
    CASE
      WHEN d.data_bool IS NOT NULL THEN d.data_bool
      WHEN d.data_string IS NOT NULL THEN d.data_string
      WHEN d.data_int IS NOT NULL THEN d.data_int
      WHEN d.data_float IS NOT NULL THEN d.data_float
      WHEN d.id_item_S IS NOT NULL THEN d.id_item_S
      WHEN d.id_item_N IS NOT NULL THEN d.id_item_N
    END AS value
  FROM Data_process d
  LEFT JOIN Process_parameter p ON d.id_param = p.id_param
  WHERE id_piece = ?
  ORDER BY id_data DESC
  `
  const data = await dbAll(sql_data, [piece.id_piece])
  
  // Formater la réponse
  const result = {
    id_piece: piece.id_piece,
    piece_name: piece.piece_name,
    unique_id: piece.unique_id,
    status: piece.status,
    created_at: piece.created_at,
    project: {
      id_project: piece.id_project,
      project_name: piece.project_name,
      unique_id: piece.project_unique_id,
      created_at: piece.project_created_at
    },
    printing_machine: {
      id_printing_machine: piece.id_printing_machine,
      machine_name: piece.printing_machine_name,
      id_process: piece.id_process
    },
    data: data
  };
  
  return result;
};

// Rechercher des pièces par nom, ID unique ou projet
export const searchPieces = async (searchTerm) => {
  const sql = `
    SELECT
      p.*,
      pr.project_name,
      pr.unique_id as project_unique_id,
      pm.machine_name as printing_machine_name
    FROM Piece p
    LEFT JOIN Project pr ON p.id_project = pr.id_project
    LEFT JOIN Printing_machine pm ON p.id_printing_machine = pm.id_printing_machine
    WHERE p.piece_name LIKE ?
      OR p.unique_id LIKE ?
      OR pr.project_name LIKE ?
      OR p.id_piece = ?
    ORDER BY p.created_at DESC
    LIMIT 20
  `;
  
  const searchPattern = `%${searchTerm}%`;
  const pieceId = parseInt(searchTerm) || null;
  
  const rows = await dbAll(sql, [searchPattern, searchPattern, searchPattern, pieceId]);
  
  return rows.map(row => ({
    id_piece: row.id_piece,
    piece_name: row.piece_name,
    unique_id: row.unique_id,
    status: row.status,
    created_at: row.created_at,
    project: {
      id_project: row.id_project,
      project_name: row.project_name,
      unique_id: row.project_unique_id
    },
    printing_machine_name: row.printing_machine_name
  }));
};