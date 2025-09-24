import type { Project } from './types'

export interface ProjectStatusInfo {
  status: 'pending' | 'inProgress' | 'completed'
  label: string
  variant: 'default' | 'secondary' | 'outline' | 'destructive'
  className?: string
}

/**
 * Calcule le statut d'un projet basé sur l'état de ses pièces
 * @param project - Le projet dont on veut calculer le statut
 * @param translations - Objet contenant les traductions pour les statuts
 * @returns Informations sur le statut du projet (status, label, variant)
 */
export const getProjectStatus = (
  project: Project,
  translations: {
    pending: string
    inProgress: string
    completed: string
  }
): ProjectStatusInfo => {
  if (!project.pieces || project.pieces.length === 0) {
    return { 
      status: 'pending', 
      label: translations.pending, 
      variant: 'secondary',
      className: 'bg-gray-100 text-gray-600 border-gray-200'
    }
  }
  
  const completedPieces = project.pieces.filter(piece => piece.status === 'completed').length
  const totalPieces = project.pieces.length
  
  if (completedPieces === totalPieces) {
    return { 
      status: 'completed', 
      label: translations.completed, 
      variant: 'default',
      className: 'bg-green-100 text-green-700 border-green-200'
    }
  } else if (completedPieces > 0) {
    return { 
      status: 'inProgress', 
      label: translations.inProgress, 
      variant: 'outline',
      className: 'bg-orange-100 text-orange-700 border-orange-200'
    }
  } else {
    return { 
      status: 'pending', 
      label: translations.pending, 
      variant: 'secondary',
      className: 'bg-gray-100 text-gray-600 border-gray-200'
    }
  }
}

/**
 * Calcule les statistiques d'un projet (nombre de pièces terminées, en cours, etc.)
 * @param project - Le projet dont on veut calculer les statistiques
 * @returns Statistiques du projet
 */
export const getProjectStats = (project: Project) => {
  if (!project.pieces || project.pieces.length === 0) {
    return {
      total: 0,
      completed: 0,
      inProgress: 0,
      pending: 0,
      completionPercentage: 0
    }
  }

  const total = project.pieces.length
  const completed = project.pieces.filter(piece => piece.status === 'completed').length
  const inProgress = project.pieces.filter(piece => piece.status === 'inProgress').length
  const pending = project.pieces.filter(piece => piece.status === 'pending').length
  const completionPercentage = Math.round((completed / total) * 100)

  return {
    total,
    completed,
    inProgress,
    pending,
    completionPercentage
  }
}
