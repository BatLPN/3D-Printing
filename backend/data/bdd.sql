-- Script SQLite simplifié pour 3D Print POC
-- Tables essentielles : Project, Process, Printing_machine, Piece, Process_Ultimaker, Better Auth

-- Activer les clés étrangères
PRAGMA foreign_keys = ON;

-- -----------------------------------------------------
-- Tables Better Auth
-- -----------------------------------------------------

-- Table user (Better Auth)
CREATE TABLE IF NOT EXISTS user (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  emailVerified BOOLEAN DEFAULT 0,
  name TEXT,
  image TEXT,
  role TEXT DEFAULT 'user',
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
);

-- Table session (Better Auth)
CREATE TABLE IF NOT EXISTS session (
  id TEXT PRIMARY KEY,
  expiresAt TEXT NOT NULL,
  token TEXT UNIQUE NOT NULL,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
  ipAddress TEXT,
  userAgent TEXT,
  userId TEXT NOT NULL,
  FOREIGN KEY (userId) REFERENCES user(id) ON DELETE CASCADE
);

-- Table account (Better Auth)
CREATE TABLE IF NOT EXISTS account (
  id TEXT PRIMARY KEY,
  accountId TEXT NOT NULL,
  providerId TEXT NOT NULL,
  userId TEXT NOT NULL,
  accessToken TEXT,
  refreshToken TEXT,
  idToken TEXT,
  accessTokenExpiresAt TEXT,
  refreshTokenExpiresAt TEXT,
  scope TEXT,
  password TEXT,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES user(id) ON DELETE CASCADE
);

-- -----------------------------------------------------
-- Table Project
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS Project (
  id_project INTEGER PRIMARY KEY AUTOINCREMENT,
  project_name TEXT NOT NULL,
  unique_id TEXT UNIQUE NOT NULL,
  privacy TEXT NOT NULL, --public/semi-public/private
  created_by TEXT, -- ID de l'utilisateur créateur
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES user(id)
);

-- -----------------------------------------------------
-- Table Piece
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS Piece (
  id_piece INTEGER PRIMARY KEY AUTOINCREMENT,
  piece_name TEXT NOT NULL,
  unique_id TEXT UNIQUE NOT NULL,
  id_project INTEGER NOT NULL,
  id_printing_machine INTEGER,
  status TEXT DEFAULT 'pending',
  file_3mf_path TEXT,
  file_3mf_name TEXT,
  input_type TEXT DEFAULT 'manual' CHECK(input_type IN ('manual', '3mf')),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_project) REFERENCES Project(id_project) ON DELETE CASCADE,
  FOREIGN KEY (id_printing_machine) REFERENCES Printing_machine(id_printing_machine)
);

-- -----------------------------------------------------
-- Table Printing_machine
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS Printing_machine (
  id_printing_machine INTEGER PRIMARY KEY AUTOINCREMENT,
  machine_name TEXT NOT NULL,
  id_process INTEGER NOT NULL,
  FOREIGN KEY (id_process) REFERENCES Process(id_process)
);

-- -----------------------------------------------------
-- Table Process
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS Process (
  id_process INTEGER PRIMARY KEY AUTOINCREMENT,
  process_name TEXT NOT NULL
);

-- -----------------------------------------------------
-- Table Data Process
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS Process_parameter (
  id_param INTEGER PRIMARY KEY AUTOINCREMENT,
  param_name TEXT NOT NULL,
  id_process INTEGER NOT NULL,
  type_name TEXT NOT NULL,  -- BOOL/TEXT/INT/REAL/LIST_S/LIST_N
  min REAL,
  max REAL,
  unit TEXT,
  FOREIGN KEY (id_process) REFERENCES Process(id_process) ON DELETE CASCADE
);

-- -----------------------------------------------------
-- Table Parameters
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS Data_process (
  id_data INTEGER PRIMARY KEY AUTOINCREMENT,
  id_param INTEGER NOT NULL,
  id_piece INTEGER NOT NULL,
  data_bool INTEGER CHECK(data_bool IN (0,1) OR data_bool IS NULL),
  data_string TEXT,
  data_int INTEGER,
  data_float REAL,
  id_item_S INTEGER,
  id_item_N INTEGER,
  FOREIGN KEY (id_param) REFERENCES Process_parameter (id_param) ON DELETE CASCADE,
  FOREIGN KEY (id_piece) REFERENCES Piece (id_piece) ON DELETE CASCADE,
  FOREIGN KEY (id_item_S) REFERENCES Choices_S (id_item),
  FOREIGN KEY (id_item_N) REFERENCES Choices_N (id_item)
);

-- -----------------------------------------------------
-- Table Choices_S in the listes of strings
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS Choices_S (
  id_item INTEGER PRIMARY KEY AUTOINCREMENT,
  item_value TEXT NOT NULL,
  id_param INTEGER NOT NULL,
  FOREIGN KEY (id_param) REFERENCES Process_parameter (id_param) ON DELETE CASCADE
);

-- -----------------------------------------------------
-- Table Choices_N in the listes of number
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS Choices_N (
  id_item INTEGER PRIMARY KEY AUTOINCREMENT,
  item_value REAL NOT NULL,
  id_param INTEGER NOT NULL,
  FOREIGN KEY (id_param) REFERENCES Process_parameter (id_param) ON DELETE CASCADE
);

-- Index pour optimiser les recherches
CREATE INDEX IF NOT EXISTS idx_project_unique_id ON Project(unique_id);
CREATE INDEX IF NOT EXISTS idx_project_created_by ON Project(created_by);
CREATE INDEX IF NOT EXISTS idx_piece_unique_id ON Piece(unique_id);
CREATE INDEX IF NOT EXISTS idx_piece_project ON Piece(id_project);
CREATE INDEX IF NOT EXISTS idx_piece_machine ON Piece(id_printing_machine);

-- Données de base pour les processus
INSERT OR IGNORE INTO Process (id_process, process_name) VALUES
(1, 'Ultimaker 2+');

-- Données de base pour les machines
INSERT OR IGNORE INTO Printing_machine (id_printing_machine, machine_name, id_process) VALUES
(1, 'Machine 1', 1);

-- Données de base pour Ultimaker 2+
INSERT OR IGNORE INTO Process_parameter (id_param, param_name, id_process, type_name) VALUES
(1, 'material', 1, 'LIST_S');
INSERT OR IGNORE INTO Process_parameter (id_param, param_name, id_process, type_name, unit) VALUES
(2, 'nozzle', 1, 'LIST_N', 'mm');
INSERT OR IGNORE INTO Process_parameter (id_param, param_name, id_process, type_name, unit) VALUES
(3, 'resolution', 1, 'LIST_N', 'mm');
INSERT OR IGNORE INTO Process_parameter (id_param, param_name, id_process, type_name, min, max, unit) VALUES
(4, 'infill_density', 1, 'REAL', 0, 100, '%');
INSERT OR IGNORE INTO Process_parameter (id_param, param_name, id_process, type_name) VALUES
(5, 'infill_pattern', 1, 'LIST_S');
INSERT OR IGNORE INTO Process_parameter (id_param, param_name, id_process, type_name, min, max, unit) VALUES
(6, 'shell_thickness_side', 1, 'REAL', 0.4, 2, 'mm');
INSERT OR IGNORE INTO Process_parameter (id_param, param_name, id_process, type_name, min, max, unit) VALUES
(7, 'shell_thickness_floor', 1, 'REAL', 0.4, 2, 'mm');
INSERT OR IGNORE INTO Process_parameter (id_param, param_name, id_process, type_name) VALUES
(8, 'support', 1, 'BOOL');
INSERT OR IGNORE INTO Process_parameter (id_param, param_name, id_process, type_name) VALUES
(9, 'adhesion', 1, 'BOOL');

INSERT OR IGNORE INTO Choices_S (id_item, item_value, id_param) VALUES
(1, 'PLA', 1);
INSERT OR IGNORE INTO Choices_S (id_item, item_value, id_param) VALUES
(2, 'ABS', 1);
INSERT OR IGNORE INTO Choices_S (id_item, item_value, id_param) VALUES
(3, 'PTEG', 1);
INSERT OR IGNORE INTO Choices_S (id_item, item_value, id_param) VALUES
(4, 'TPU', 1);
INSERT OR IGNORE INTO Choices_S (id_item, item_value, id_param) VALUES
(5, 'PLA+', 1);
INSERT OR IGNORE INTO Choices_S (id_item, item_value, id_param) VALUES
(6, 'ASA', 1);
INSERT OR IGNORE INTO Choices_S (id_item, item_value, id_param) VALUES
(7, 'grid', 5);
INSERT OR IGNORE INTO Choices_S (id_item, item_value, id_param) VALUES
(8, 'triangular', 5);
INSERT OR IGNORE INTO Choices_S (id_item, item_value, id_param) VALUES
(9, 'cubic', 5);
INSERT OR IGNORE INTO Choices_S (id_item, item_value, id_param) VALUES
(10, 'lines', 5);
INSERT OR IGNORE INTO Choices_S (id_item, item_value, id_param) VALUES
(11, 'zigzag', 5);
INSERT OR IGNORE INTO Choices_S (id_item, item_value, id_param) VALUES
(12, 'honeycomb', 5);

INSERT OR IGNORE INTO Choices_N (id_item, item_value, id_param) VALUES
(1, 0.2, 2);

INSERT OR IGNORE INTO Choices_N (id_item, item_value, id_param) VALUES
(2, 0.4, 2);

INSERT OR IGNORE INTO Choices_N (id_item, item_value, id_param) VALUES
(3, 0.6, 2);

INSERT OR IGNORE INTO Choices_N (id_item, item_value, id_param) VALUES
(4, 0.8, 2);

INSERT OR IGNORE INTO Choices_N (id_item, item_value, id_param) VALUES
(5, 1.0, 2);

INSERT OR IGNORE INTO Choices_N (id_item, item_value, id_param) VALUES
(6, 0.1, 3);

INSERT OR IGNORE INTO Choices_N (id_item, item_value, id_param) VALUES
(7, 0.15, 3);

INSERT OR IGNORE INTO Choices_N (id_item, item_value, id_param) VALUES
(8, 0.2, 3);

INSERT OR IGNORE INTO Choices_N (id_item, item_value, id_param) VALUES
(9, 0.25, 3);

INSERT OR IGNORE INTO Choices_N (id_item, item_value, id_param) VALUES
(10, 0.3, 3);
