import { useMemo } from 'react'
import * as api from '../api'

/**
 * Hook personnalisé qui retourne toutes les fonctions API
 * Facilite l'utilisation des API dans les composants
 */
export function useApiFunctions() {
  return useMemo(() => ({
    // Projets
    getProjects: api.getProjects,
    getAllProjects: api.getAllProjects,
    getProjectDetails: api.getProjectDetails,
    updateProject: api.updateProject,
    deleteProject: api.deleteProject,
    createProjectWithPieces: api.createProjectWithPieces,
    
    // Pièces
    getAllPieces: api.getAllPieces,
    getPieceDetails: api.getPieceDetails,
    createPiece: api.createPiece,
    createUltimaker: api.createUltimaker,
    checkStlFile: api.checkStlFile,
    extract3mfParams: api.extract3mfParams,
    SaveFile: api.SaveFile,
    
    // Machines
    getMachines: api.getMachines,
    getMachinesWithDetails: api.getMachinesWithDetails,
    createMachine: api.createMachine,
    createMachineWithProcess: api.createMachineWithProcess,
    getProcess: api.getProcess,
    
    // Recherche
    search: api.search,
  }), [])
}
