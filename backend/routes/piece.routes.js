import express from 'express';
import * as pieceController from '../controllers/piece.controllers.js';
import * as controller3mf from '../controllers/3mfController.js';
import { upload3mf } from '../config/multer.js';
import { requireAuth, requireSuperuser, optionalAuth } from '../middleware/auth.js';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import multer from 'multer';

const storage = multer.diskStorage({
destination: (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase()

  let folder = ''
  if (ext === '.stl') folder = '../backend/data/stl_files'
  else if (ext === '.gcode') folder = '../backend/data/gcode_files'
  else return cb(new Error('Type de fichier non autorisé'), '')

  // Crée le dossier s'il n'existe pas
  fs.mkdirSync(folder, { recursive: true })
  cb(null, folder)
},
filename: (req, file, cb) => {
  const uniqueName = file.originalname
  cb(null, uniqueName)
}
})


const upload = multer({ storage: storage });

const router = express.Router();

// Routes avec authentification optionnelle (pour la visibilité publique/semi-publique)
// GET /api/pieces - Récupérer toutes les pieces (avec filtrage selon le rôle)
router.get('/', requireAuth,  pieceController.getAllPieces);

// GET /api/pieces/:id - Récupérer une piece par ID
router.get('/:id', requireAuth,  pieceController.getPieceById);

// GET /api/pieces/unique/:uniqueId - Récupérer une pièce par unique_id (ex: PR-001-001)
router.get('/unique/:uniqueId', requireAuth,  pieceController.getPieceByUniqueId);

// Routes nécessitant une authentification
// GET /api/pieces/:id/details - Récupérer une pièce avec détails complets
router.get('/:id/details', requireAuth, pieceController.getPieceCompleteDetails);

// GET /api/pieces/unique/:uniqueId/details - Récupérer une pièce avec détails complets par unique_id
router.get('/unique/:uniqueId/details', requireAuth,  pieceController.getPieceCompleteDetailsByUniqueId);

// GET /api/pieces/project/:id - Récupérer toutes les pieces d'un projet
router.get('/project/:id', requireAuth,  pieceController.getPiecesByProjectId);

// Routes pour les fichiers 3MF - authentification requise
// POST /api/pieces/extract-3mf-params - Extraire les paramètres d'un fichier .3mf
router.post('/extract-3mf-params', requireAuth,  upload3mf.single('file'), controller3mf.extract3mfParams);

// GET /api/pieces/3mf/:filename/info - Récupérer les informations d'un fichier .3mf
router.get('/3mf/:filename/info', requireAuth,  controller3mf.get3mfFileInfo);

// GET /api/pieces/3mf/:filename/download - Télécharger un fichier .3mf
router.get('/3mf/:filename/download', requireAuth,  controller3mf.download3mfFile);

// Routes de création/modification - authentification requise
// POST /api/pieces - Créer une nouvelle piece
router.post('/', requireAuth,  pieceController.createPiece);

// POST /api/pieces/details - Créer une nouvelle piece avec les parametres
router.post('/details', requireAuth,  pieceController.createPieceWithDetails);

// PUT /api/pieces/:id - Mettre à jour une piece (propriétaire ou superviseur)
router.put('/:id', requireAuth,  pieceController.updatePiece);

// DELETE /api/pieces/:id - Supprimer une piece (propriétaire ou superviseur)
router.delete('/:id', requireAuth,  pieceController.deletePiece);

//GET /api/pieces/:id/download-stl - recupere le fichier stl lié à une piece
router.get('/:id/download-stl', requireAuth,  (req, res) => {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const { id } = req.params;
  const filePath = path.join(__dirname, '..', 'data', 'stl_files', `${id}.stl`);
  

  if (fs.existsSync(filePath)) {
    res.download(filePath, `${id}.stl`); // Forcer le téléchargement
  } else {
    res.status(404).json({ error: 'Fichier STL non trouvé' });
  }
});

//POST /api/pieces/save-file enregistre le fichier fourni
router.post('/save-file', requireAuth,  upload.single('file'), (req, res) => {
  if (!req.file)
    return res.status(400).json({
      success: false,
      message: 'Aucun fichier'
  });
  res.status(201).json({
    success: true,
    message: 'Fichier enregistré',
    filename: req.file.filename
  });
});


export default router;