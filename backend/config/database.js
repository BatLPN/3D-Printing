import sqlite3 from 'sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, '../data/database.db');
const sqlPath = path.join(__dirname, '../data/bdd.sql');

const db = new sqlite3.Database(dbPath);

const initDB = () => {
  if (fs.existsSync(sqlPath)) {
    const sql = fs.readFileSync(sqlPath, 'utf8');
    
    db.exec(sql, (err) => {
      if (err) {
        console.error('Error while creating DB:', err);
      } else {
        console.log('✅ Data base created');
      }
    });
  }
};

initDB();

export default db;