/**
 * Constantes centralisées pour l'application
 */

// Messages d'erreur
export const ERROR_MESSAGES = {
  // Génériques
  INTERNAL_ERROR: 'Erreur interne du serveur',
  NOT_FOUND: 'Ressource non trouvée',
  INVALID_ID: 'ID invalide',
  
  // Projets
  PROJECT_NAME_REQUIRED: 'Le nom du projet est requis',
  PROJECT_NOT_FOUND: 'Projet non trouvé',
  PROJECT_ID_INVALID: 'ID de projet invalide',
  PROJECT_UNIQUE_ID_INVALID: 'Identifiant de projet invalide (format attendu: PR-XXX)',
  
  // Pièces
  PIECE_NAME_REQUIRED: 'Le nom de la pièce est requis',
  PIECE_NOT_FOUND: 'Pièce non trouvée',
  PIECE_ID_INVALID: 'ID de pièce invalide',
  PIECE_UNIQUE_ID_INVALID: 'Identifiant de pièce invalide (format attendu: PR-XXX-XXX)',
  PIECE_PROJECT_REQUIRED: 'Le projet est requis',
  PIECE_MACHINE_REQUIRED: 'L\'imprimante est requise',
  
  // Fichiers 3MF
  FILE_NOT_PROVIDED: 'Aucun fichier fourni',
  FILE_3MF_ONLY: 'Seuls les fichiers .3mf sont autorisés',
  FILE_3MF_NOT_FOUND: 'Fichier .3mf non trouvé',
  FILE_3MF_PROCESSING_ERROR: 'Erreur lors du traitement du fichier .3mf',
  
  // Recherche
  SEARCH_TERM_REQUIRED: 'Terme de recherche requis',

  //Machine
  MACHINE_NOT_FOUND: 'Machine non trouvée',
  PROCESS_NOT_FOUND: 'Process non trouvé'
};

// Messages de succès
export const SUCCESS_MESSAGES = {
  // Projets
  PROJECT_CREATED: 'Projet créé avec succès',
  PROJECT_UPDATED: 'Projet mis à jour avec succès',
  PROJECT_DELETED: 'Projet supprimé avec succès',
  PROJECT_RETRIEVED: 'Projet récupéré',
  PROJECTS_RETRIEVED: 'Liste des projets récupérée',
  PROJECT_DETAILS_RETRIEVED: 'Détails complets du projet récupérés',
  
  // Pièces
  PIECE_CREATED: 'Pièce créée avec succès',
  PIECE_UPDATED: 'Pièce mise à jour avec succès',
  PIECE_DELETED: 'Pièce supprimée avec succès',
  PIECE_RETRIEVED: 'Pièce récupérée',
  PIECES_RETRIEVED: 'Liste des pièces récupérée',
  PIECE_DETAILS_RETRIEVED: 'Détails complets de la pièce récupérés',
  
  // Fichiers 3MF
  FILE_3MF_PARAMS_EXTRACTED: 'Paramètres extraits avec succès',
  FILE_3MF_PARAMS_SAVED: 'Paramètres extraits et sauvegardés avec succès',
  FILE_3MF_INFO_RETRIEVED: 'Informations du fichier .3mf',
  
  //Data
  DATA_CREATED: 'Data created',
  DATA_UPDATED: 'Data Updated',
  DATAS_RETRIVED: 'Data retrived',

  //Imprimantes
  MACHINE_CREATED: 'Imprimante créée avec  succès',
  MACHINE_UPDATED: 'Imprimante mise à jour avec succès',
  MACHINE_DELETED: 'Imprimante supprimée avec succès',
  MACHINE_RETRIEVED: 'Imprimante récupérée',
  MACHINES_RETRIEVED: 'Liste des imprimantes récupérée',

  //Process
  PROCESS_CREATED: 'Process créé avec  succès',
  PROCESS_UPDATED: 'Process mis à jour avec succès',
  PROCESS_DELETED: 'Process supprimé avec succès',
  PROCESS_RETRIEVED: 'Process récupéré',
  PROCESSS_RETRIEVED: 'Liste des process récupérée',

  //Parameters
  PARAMETER_CREATED: 'Parameter created',
  PARAMETER_DELETED: 'Parameters deleted',
  PARAMETER_RETRIVED: 'Parameter retrieved',
  PARAMETERS_RETRIVED: 'Parameters retrieved',

  //List
  LIST_RETRIVED: 'List of choice retrieved',
  CHOICE_DELETED: 'Choice deleted',
  ITEM_RETRIVED: 'Item retrieved',

  // Recherche
  SEARCH_COMPLETED: 'Recherche effectuée'
};

// Statuts par défaut
export const DEFAULT_STATUS = {
  PIECE: 'pending'
};

// Formats de validation
export const VALIDATION_PATTERNS = {
  PROJECT_UNIQUE_ID: /^PR-\d{3}$/,
  PIECE_UNIQUE_ID: /^PR-\d{3}-\d{3}$/
};

// Limites
export const LIMITS = {
  SEARCH_RESULTS: 20,
  INFILL_DENSITY_MIN: 0,
  INFILL_DENSITY_MAX: 100
};