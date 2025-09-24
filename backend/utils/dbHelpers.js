import db from '../config/database.js';

/**
 * Utilitaires centralisés pour les opérations de base de données
 * Élimine la duplication de code dans les modèles
 */

// Wrapper pour les opérations INSERT avec Promise
export const dbRun = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) {
        reject(err);
      } else {
        resolve(this.lastID); // Retourne l'ID inséré
      }
    });
  });
};

// Wrapper pour les opérations SELECT (une ligne) avec Promise
export const dbGet = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) {
        reject(err);
      } else {
        resolve(row); // null si non trouvé
      }
    });
  });
};

// Wrapper pour les opérations SELECT (plusieurs lignes) avec Promise
export const dbAll = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) {
        reject(err);
      } else {
        resolve(rows); // [] si aucun résultat
      }
    });
  });
};

// Wrapper pour les opérations UPDATE/DELETE avec Promise
export const dbUpdate = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) {
        reject(err);
      } else {
        resolve(this.changes); // Nombre de lignes affectées
      }
    });
  });
};

// Fonction générique pour vérifier l'existence d'un enregistrement
export const dbExists = (table, column, value) => {
  const sql = `SELECT 1 FROM ${table} WHERE ${column} = ? LIMIT 1`;
  return dbGet(sql, [value]).then(row => !!row);
};

// Fonction générique pour compter des enregistrements
export const dbCount = (table, whereClause = '', params = []) => {
  const sql = `SELECT COUNT(*) as count FROM ${table} ${whereClause}`;
  return dbGet(sql, params).then(row => row.count);
};

// Fonction générique pour récupérer le prochain ID unique
export const getNextUniqueId = async (table, column, pattern, likePattern) => {
  const sql = `
    SELECT MAX(CAST(SUBSTR(${column}, ${pattern.start}, ${pattern.length}) AS INTEGER)) AS maxIndex
    FROM ${table}
    WHERE ${column} LIKE ?
  `;
  
  const row = await dbGet(sql, [likePattern]);
  const nextIndex = (row?.maxIndex || 0) + 1;
  return String(nextIndex).padStart(pattern.length, '0');
};

// Transaction helper
export const dbTransaction = async (operations) => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run('BEGIN TRANSACTION');
      
      Promise.all(operations)
        .then(results => {
          db.run('COMMIT', (err) => {
            if (err) reject(err);
            else resolve(results);
          });
        })
        .catch(error => {
          db.run('ROLLBACK', () => {
            reject(error);
          });
        });
    });
  });
}; 