import fs from 'fs';
import path from 'path';
import AdmZip from 'adm-zip';
import { dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Fonction pour créer le dossier s'il n'existe pas
export const ensureDir = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

// Fonction pour parser un fichier de configuration Cura (.cfg)
const parseConfigFile = (configContent, defaultParams) => {
  const params = { ...defaultParams };
  
  try {
    // Parser format INI avec section [values]
    const lines = configContent.split('\n');
    let inValuesSection = false;
    
    lines.forEach(line => {
      const trimmedLine = line.trim();
      
      // Détecter la section [values]
      if (trimmedLine === '[values]') {
        inValuesSection = true;
        return;
      }
      
      // Détecter une nouvelle section
      if (trimmedLine.startsWith('[') && trimmedLine.endsWith(']')) {
        inValuesSection = false;
        return;
      }
      
      // Parser les paramètres dans la section [values]
      if (inValuesSection && trimmedLine.includes('=')) {
        const [key, value] = trimmedLine.split('=').map(s => s.trim());
        if (key && value && !value.startsWith('=')) { // Ignorer les formules
          
          switch (key.toLowerCase()) {
            // Matériau
            case 'material':
              if (value !== 'empty_material') {
                params.material = value.replace(/['"]/g, '').toUpperCase();
              }
              break;
              
            // Buse
            case 'machine_nozzle_size':
              params.nozzle = parseFloat(value) || params.nozzle;
              break;
              
            // Résolution/hauteur de couche
            case 'layer_height':
            case 'layer_height_0':
              params.resolution = parseFloat(value) || params.resolution;
              break;
              
            // Densité de remplissage
            case 'infill_sparse_density':
              params.infill_density = parseInt(value) || params.infill_density;
              break;
              
            // Motif de remplissage
            case 'infill_pattern':
              params.infill_pattern = value.replace(/['"]/g, '') || params.infill_pattern;
              break;
              
            // Épaisseur des parois
            case 'wall_thickness':
              params.shell_thickness_side = parseFloat(value) || params.shell_thickness_side;
              break;
            case 'wall_line_width_0':
            case 'wall_line_width':
              // Calculer épaisseur basée sur largeur de ligne
              const lineWidth = parseFloat(value);
              if (lineWidth > 0) {
                params.shell_thickness_side = lineWidth * 2; // Approximation
              }
              break;
              
            // Épaisseur fond/top
            case 'top_bottom_thickness':
              params.shell_thickness_floor = parseFloat(value) || params.shell_thickness_floor;
              break;
              
            // Support
            case 'support_enable':
              params.support = value.toLowerCase() === 'true';
              break;
              
            // Adhésion
            case 'adhesion_type':
              params.adhesion = value !== 'none' && value !== 'skirt';
              break;
            case 'skirt_line_count':
            case 'brim_width':
              params.adhesion = parseFloat(value) > 0;
              break;
          }
        }
      }
    });
    
    console.log('Paramètres extraits:', params);
    return params;
    
  } catch (error) {
    console.error('Erreur parsing fichier config:', error);
    return defaultParams;
  }
};

// Fonction pour extraire les paramètres d'un fichier .3mf
export const extract3mfParams = (filePath) => {
  return new Promise((resolve, reject) => {
    try {
      const zip = new AdmZip(filePath);
      const entries = zip.getEntries();
      
      // Chercher les fichiers de configuration Cura
      const curaConfigFiles = entries.filter(entry => 
        entry.entryName.includes('Cura/') && entry.entryName.endsWith('.inst.cfg')
      );
      
      // Chercher spécifiquement les fichiers de qualité et de matériau
      const qualityConfigEntry = entries.find(entry => 
        entry.entryName.includes('Cura/') && 
        entry.entryName.includes('.inst.cfg') &&
        !entry.entryName.includes('_settings.inst.cfg') &&
        !entry.entryName.includes('_user.inst.cfg') &&
        (entry.entryName.includes('pla') || entry.entryName.includes('normal') || entry.entryName.includes('quality'))
      );
      
      // Chercher le fichier de configuration de la buse/imprimante
      const machineConfigEntry = entries.find(entry => 
        entry.entryName.includes('Cura/') && 
        entry.entryName.includes('.inst.cfg') &&
        (entry.entryName.includes('ultimaker') || entry.entryName.includes('machine'))
      );
      
      // Fallback : chercher d'autres types de configuration
      let configEntry = qualityConfigEntry || machineConfigEntry;
      if (!configEntry) {
        configEntry = entries.find(entry => 
          entry.entryName.includes('.config') || 
          entry.entryName.includes('settings') ||
          entry.entryName.includes('print_settings')
        );
      }
      
      // Paramètres par défaut si aucune configuration trouvée
      const defaultParams = {
        material: 'PLA',
        nozzle: 0.4,
        resolution: 0.2,
        infill_density: 20,
        infill_pattern: 'grid',
        shell_thickness_side: 0.8,
        shell_thickness_floor: 0.8,
        support: false,
        adhesion: false
      };
      
      if (!configEntry) {
        console.log('Aucun fichier de configuration trouvé, utilisation des paramètres par défaut');
        resolve(defaultParams);
        return;
      }
      
      try {
        // Traiter plusieurs fichiers de configuration si disponibles
        const allParams = { ...defaultParams };
        
        // Traiter le fichier de qualité/matériau
        if (qualityConfigEntry) {
          const qualityContent = qualityConfigEntry.getData().toString('utf8');
          console.log('Fichier qualité trouvé:', qualityConfigEntry.entryName);
          Object.assign(allParams, parseConfigFile(qualityContent, allParams));
        }
        
        // Traiter le fichier de machine/buse
        if (machineConfigEntry) {
          const machineContent = machineConfigEntry.getData().toString('utf8');
          console.log('Fichier machine trouvé:', machineConfigEntry.entryName);
          Object.assign(allParams, parseConfigFile(machineContent, allParams));
        }
        
        // Si un seul fichier trouvé, le traiter
        if (configEntry && !qualityConfigEntry && !machineConfigEntry) {
          const configContent = configEntry.getData().toString('utf8');
          console.log('Fichier config trouvé:', configEntry.entryName);
          Object.assign(allParams, parseConfigFile(configContent, allParams));
        }
        
        // Extraire le matériau depuis les métadonnées du fichier qualité
        if (qualityConfigEntry) {
          const qualityContent = qualityConfigEntry.getData().toString('utf8');
          const materialMatch = qualityContent.match(/material\s*=\s*(\w+)/i);
          if (materialMatch) {
            allParams.material = materialMatch[1].toUpperCase();
          }
        }
        
                 resolve(allParams);
        
      } catch (parseError) {
        console.log('Erreur parsing config, utilisation paramètres par défaut:', parseError.message);
        resolve(defaultParams);
      }
      
    } catch (error) {
      console.error('Erreur extraction 3mf:', error);
      reject(error);
    }
  });
};

// Fonction pour stocker un fichier .3mf de manière permanente
export const store3mfFile = (tempFilePath, originalName) => {
  try {
    // Créer le dossier de stockage s'il n'existe pas
    const storageDir = path.join(__dirname, '../data/3mf_files/');
    ensureDir(storageDir);
    
    // Générer un nom unique pour le fichier
    const timestamp = Date.now();
    const sanitizedName = originalName.replace(/[^a-zA-Z0-9.-]/g, '_');
    const permanentFileName = `${timestamp}_${sanitizedName}`;
    const permanentPath = path.join(storageDir, permanentFileName);
    
    // Copier le fichier vers le stockage permanent
    fs.copyFileSync(tempFilePath, permanentPath);
    
    return {
      success: true,
      filePath: permanentPath,
      fileName: permanentFileName,
      originalName: originalName
    };
    
  } catch (error) {
    console.error('Erreur stockage fichier 3mf:', error);
    throw new Error('Impossible de stocker le fichier .3mf');
  }
};

// Fonction pour nettoyer un fichier temporaire
export const cleanupTempFile = (filePath) => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch (error) {
    console.error('Erreur suppression fichier temporaire:', error);
  }
};

// Fonction complète pour traiter un fichier .3mf uploadé
export const process3mfFile = async (tempFilePath, originalName) => {
  try {
    // Extraire les paramètres
    const params = await extract3mfParams(tempFilePath);
    
    // Stocker le fichier de manière permanente
    const storageResult = store3mfFile(tempFilePath, originalName);
    
    // Nettoyer le fichier temporaire
    cleanupTempFile(tempFilePath);
    
    return {
      success: true,
      params: params,
      file: storageResult
    };
    
  } catch (error) {
    // Nettoyer le fichier temporaire en cas d'erreur
    cleanupTempFile(tempFilePath);
    throw error;
  }
}; 