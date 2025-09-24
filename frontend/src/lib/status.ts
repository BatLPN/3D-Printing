// Configuration des statuts des pièces
import { CheckCircle, Clock, XCircle, AlertTriangle } from 'lucide-react'
import type { StatusConfig } from './types'

/**
 * Configuration des statuts avec leurs couleurs et icônes
 */
export const STATUS_CONFIGS: Record<string, StatusConfig> = {
  completed: {
    label: 'completed',
    color: 'bg-green-100 text-green-600 border-green-200',
    icon: CheckCircle
  },
  pending: {
    label: 'pending',
    color: 'bg-gray-100 text-gray-600 border-gray-200',
    icon: Clock
  },
  failed: {
    label: 'failed',
    color: 'bg-red-100 text-red-600 border-red-200',
    icon: XCircle
  },
  in_progress: {
    label: 'inProgress',
    color: 'bg-orange-100 text-orange-600 border-orange-200',
    icon: AlertTriangle
  }
}

/**
 * Récupère la configuration d'un statut
 * bg-gray-100 text-gray-600 border-gray-200
 */
export const getStatusConfig = (status: string): StatusConfig => {
  return STATUS_CONFIGS[status] || STATUS_CONFIGS.pending
}