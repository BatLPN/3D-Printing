import { dbRun, dbGet, dbAll, dbUpdate, dbExists } from '../utils/dbHelpers.js';

//Créer un process
export const createProcess = async (ProcessData) => {
  const {
    process_name
  } = ProcessData

  const sql = `
    INSERT INTO Process (process_name)
    VALUES (?)
  `;
    
  return dbRun(sql, [process_name]);
};

// Récupérer tous les process
export const getAllProcess = () => {
  const sql = 'SELECT * FROM Process ORDER BY id_process DESC';
  return dbAll(sql);
};

export const getProcessById = (id) => {
  const sql = 'SELECT * FROM Process WHERE id_process = ?';
  return dbGet(sql, [id]);
};

// Mettre à jour un process
export const updateProcess = (id, processData) => {
  const {
    process_name
  } = processData;

  const sql = `
    UPDATE Process
    SET process_name = ?
    WHERE id_process = ?
  `;
  
  return dbUpdate(sql, [process_name, id]);
};

// Supprimer un process
export const deleteProcessById = (id) => {
  const sql = 'DELETE FROM Process WHERE id_process = ?';
  return dbUpdate(sql, [id]);
};

// Vérifier si un process existe
export const ProcessExists = (id) => {
  return dbExists('Process', 'id_process', id);
};



export const createParam = (data) => {
  const {
    param_name,
    id_process,
    type_name,
    min = null,
    max = null,
    unit = null
  } = data;

  const sql = `INSERT INTO Process_parameter (param_name, id_process, type_name, min, max, unit) VALUES (?,?,?,?,?,?)`;
  return dbRun(sql, [param_name, id_process, type_name, min, max, unit]);
};

export const updateParam = (id, data) => {
  const {
    param_name,
    id_process,
    type_name,
    min = null,
    max = null,
    unit = null
  } = data;

  const sql = `
    UPDATE Process_parameter
    SET
      param_name = ?,
      id_process = ?,
      type_name = ?,
      min = ?,
      max = ?,
      unit = ?
    WHERE id_param = ?
    `;
  return dbUpdate(sql, [param_name, id_process, type_name, min, max, unit, id]);
};

// Vérifier si un process existe
export const ParamExists = (id) => {
  return dbExists('Process_parameter', 'id_param', id);
};

export const deleteParam = (id) => {
  const sql = 'DELETE FROM Process_parameter WHERE id_param = ?';
  return dbUpdate(sql, [id]);
};

export const getAllParam = () => {
  const sql = 'SELECT * FROM Process_parameter ORDER BY id_param DESC';
  return dbAll(sql);
};

export const getParamByProcessId = (id) => {
  const sql = `SELECT * FROM Process_parameter WHERE id_process = ? ORDER BY id_param DESC`;
  return dbAll(sql, [id]);
};

export const getParamById = (id) => {
  const sql = `SELECT * FROM Process_parameter  WHERE id_param = ?`;
  return dbGet(sql, [id]);
};


//Lists

export const createListS = (data) => {
  const {
    item_value,
    id_param
  } = data;
  const sql = `INSERT INTO Choices_S (item_value, id_param) VALUES(?,?)`;
  return dbRun(sql, [item_value, id_param]);
};

export const updateListS = (id, data) => {
  const {
    item_value,
    id_param
  } = data;
  const sql = `
  UPDATE Choices_S
  SET
    item_value = ?,
    id_param = ?
  WHERE id_item = ?
  `;
  return dbUpdate(sql, [item_value, id_param, id]);
};

export const deleteListS = (id) => {
  const sql = 'DELETE FROM Choices_S WHERE id_item = ?';
  return dbUpdate(sql, [id]);
};

export const getListSById = (id) => {
  const sql = `SELECT * FROM Choices_S WhERE id_item = ?`;
  return dbGet(sql, [id]);
};

export const getListSByParamId = (id) => {
  const sql = `SELECT * FROM Choices_S WHERE id_param = ? ORDER BY id_item DESC`;
  return dbAll(sql, [id]);
};

export const ListSExists = (id) => {
  return dbExists('Choices_S', 'id_item', id);
};

export const getItemSByValue = (id_param, value) => {
  const sql = `SELECT id_item FROM Choices_S WHERE id_param = ? AND item_value = ?`;
  return dbGet(sql, [id_param, value]);
};








export const createListN = (data) => {
  const {
    item_value,
    id_param
  } = data;
  const sql = `INSERT INTO Choices_N (item_value, id_param) VALUES(?,?)`;
  return dbRun(sql, [item_value, id_param]);
};

export const updateListN = (id, data) => {
  const {
    item_value,
    id_param
  } = data;
  const sql = `
  UPDATE Choices_N
  SET
    item_value = ?,
    id_param = ?
  WHERE id_item = ?
  `;
  return dbUpdate(sql, [item_value, id_param, id]);
};

export const deleteListN = (id) => {
  const sql = 'DELETE FROM Choices_N WHERE id_item = ?';
  return dbUpdate(sql, [id]);
};

export const getListNById = (id) => {
  const sql = `SELECT * FROM Choices_N WhERE id_item = ?`;
  return dbGet(sql, [id]);
};

export const getListNByParamId = (id) => {
  const sql = `SELECT * FROM Choices_N WHERE id_param = ? ORDER BY id_item DESC`;
  return dbAll(sql, [id]);
};

export const ListNExists = (id) => {
  return dbExists('Choices_N', 'id_item', id);
};

export const getItemNByValue = (id_param, value) => {
  const sql = `SELECT id_item FROM Choices_N WHERE id_param = ? AND item_value = ?`;
  return dbGet(sql, [id_param, value]);
};