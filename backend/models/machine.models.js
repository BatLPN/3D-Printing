import { dbRun, dbGet, dbAll, dbUpdate, dbExists } from '../utils/dbHelpers.js';

//Créer une imprimante
export const createMachine = async (machineData) => {
  const {
    machineName,
    idProcess
  } = machineData

  const sql = `
    INSERT INTO Printing_machine (machine_name, id_process)
    VALUES (?, ?)
  `;
    
  return dbRun(sql, [machineName, idProcess]);
};

// Récupérer toutes les imprimantes
export const getAll = () => {
  const sql = 'SELECT * FROM Printing_machine ORDER BY id_printing_machine DESC';
  return dbAll(sql);
};

//Récupérer toutes les imprimantes avec les infos du process
export const getAllWithProcess = () => {
  const sql = `
    SELECT
      m.*,
      p.process_name
    FROM Printing_machine m
    LEFT JOIN Process p ON m.id_process = p.id_process
    ORDER BY m.id_printing_machine DESC
  `;
  return dbAll(sql);
};

// Récupérer une imprimante par ID
export const getMachineById = (id) => {
  const sql = 'SELECT * FROM Printing_machine WHERE id_printing_machine = ?';
  return dbGet(sql, [id]);
};

// Récupérer toutes les imprimantes d'un process
export const getMachineByProcessId = (id) => {
  const sql = 'SELECT * FROM Printing_machine WHERE id_process = ? ORDER BY id_printing_machine DESC';
  return dbAll(sql, [id]);
};

// Mettre à jour une imprimante
export const updateMachine = (id, machineData) => {
  const {
    machine_name,
    id_process
  } = machineData;

  const sql = `
    UPDATE Printing_machine
    SET machine_name = ?,
        id_process = ?
    WHERE id_printing_machine = ?
  `;
  
  return dbUpdate(sql, [machine_name, id_process, id]);
};

// Supprimer une imprimante
export const deleteMachineById = (id) => {
  const sql = 'DELETE FROM Printing_machine WHERE id_printing_machine = ?';
  return dbUpdate(sql, [id]);
};

// Vérifier si une imprimante existe
export const machineExists = (id) => {
  return dbExists('Printing_machine', 'id_printing_machine', id);
};

// Récupérer une imprimante par ID
export const getProcessById = (id) => {
  const sql = 'SELECT * FROM Process WHERE id_process = ?';
  return dbGet(sql, [id]);
};