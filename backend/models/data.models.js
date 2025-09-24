import { dbRun, dbGet, dbAll, dbUpdate, dbExists } from '../utils/dbHelpers.js';

// Créer un nouveau paramètre pour une pièce
export const create = (data) => {
  const {
    id_piece,
    id_param,
    format,
    value
  } = data;
  switch(format){
    case 'BOOL':
      const sqlB = ` INSERT INTO Data_process (id_param, id_piece, data_bool) VALUES (?,?,?) `;
      return dbRun(sqlB, [id_param, id_piece, value]);
    case 'TEXT':
      const sqlT = ` INSERT INTO Data_process (id_param, id_piece, data_string) VALUES (?,?,?) `;
      return dbRun(sqlT, [id_param, id_piece, value]);
    case 'INT':
      const sqlI = ` INSERT INTO Data_process (id_param, id_piece, data_int) VALUES (?,?,?) `;
      return dbRun(sqlI, [id_param, id_piece, value]);
    case 'REAL':
      const sqlF = ` INSERT INTO Data_process (id_param, id_piece, data_float) VALUES (?,?,?) `;
      return dbRun(sqlF, [id_param, id_piece, value]);
    case 'LIST_S':
      const sqlS = ` INSERT INTO Data_process (id_param, id_piece, id_item_S) VALUES (?,?,?) `;
      return dbRun(sqlS, [id_param, id_piece, value]);
    case 'LIST_N':
      const sqlN = ` INSERT INTO Data_process (id_param, id_piece, id_item_N) VALUES (?,?,?) `;
      return dbRun(sqlN, [id_param, id_piece, value]);
    default:
      throw "format is wrong"
  };
};

// Mettre à jour les paramètres d'une pièce
export const update = (id, data) => {
  const {
    format,
    value
  } = data

  switch(format){
    case 'BOOL':
      const sqlB = `
        UPDATE Data_process
        SET data_bool = ?
        WHERE id_data = ?
      `;
      return dbUpdate(sqlB, [Boolean(value), id]);
    
      case 'TEXT':
      const sqlT = `
        UPDATE Data_process
        SET data_string = ?
        WHERE id_data = ?
      `;
      return dbUpdate(sqlT, [value, id]);
    
      case 'INT':
      const sqlI = `
        UPDATE Data_process
        SET data_int = ?
        WHERE id_data = ?
      `;
      return dbUpdate(sqlI, [parseInt(value), id]);
    
      case 'REAL':
      const sqlF = `
        UPDATE Data_process
        SET data_float = ?
        WHERE id_data = ?
      `;
      return dbUpdate(sqlF, [parseFloat(value), id]);
    
      case 'LIST_S':
      const sqlS = `
        UPDATE Data_process
        SET id_item_S = ?
        WHERE id_data = ?
      `;
      return dbUpdate(sqlS, [parseInt(value), id]);
    
      case 'LIST_N':
      const sqlN = `
        UPDATE Data_process
        SET id_item_N = ?
        WHERE id_data = ?
      `;
      return dbUpdate(sqlN, [parseInt(value), id]);
    
      default:
      throw "format is wrong"
  };
};

export const getDatabyID = (id) => {
  const sql = `
  SELECT
    d.id_data,
    d.id_param,
    p.type_name,
    d.id_piece,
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
  WHERE id_data = ?`
  return dbGet(sql, [id]);
};


export const Exists = (id) => {
  return dbExists('Data_process', 'id_data', id);
};

export const getAll = () => {
  const sql = 'SELECT * FROM Data_process ORDER BY id_data DESC';
  return dbAll(sql);
};

export const getDataByPieceId = (id) => {
  const sql = `SELECT * FROM Data_process WHERE id_piece = ? ORDER BY id_data DESC`;
  return dbAll(sql, [id]);
}