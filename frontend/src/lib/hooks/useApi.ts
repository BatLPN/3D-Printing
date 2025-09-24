// Hook personnalisé pour la gestion des appels API
import { useState, useEffect } from 'react'
import { ApiError } from '../api'

interface UseApiState<T> {
  data: T | null
  loading: boolean
  error: string | null
}

interface UseApiResult<T> extends UseApiState<T> {
  refetch: () => Promise<void>
  setData: (data: T | null) => void
  setError: (error: string | null) => void
  setLoading: (loading: boolean) => void
}

/**
 * Hook personnalisé pour gérer les états d'API
 */
export function useApi<T>(
  apiCall: () => Promise<T>,
  deps: any[] = []
): UseApiResult<T> {
  const [state, setState] = useState<UseApiState<T>>({
    data: null,
    loading: true,
    error: null
  })

  const fetchData = async () => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }))
      const result = await apiCall()
      setState(prev => ({ ...prev, data: result, loading: false }))
    } catch (err) {
      const errorMessage = err instanceof ApiError 
        ? err.message 
        : err instanceof Error 
        ? err.message 
        : 'Une erreur est survenue'
      
      setState(prev => ({ 
        ...prev, 
        error: errorMessage, 
        loading: false 
      }))
    }
  }

  useEffect(() => {
    fetchData()
  }, deps)

  return {
    ...state,
    refetch: fetchData,
    setData: (data: T | null) => setState(prev => ({ ...prev, data })),
    setError: (error: string | null) => setState(prev => ({ ...prev, error })),
    setLoading: (loading: boolean) => setState(prev => ({ ...prev, loading }))
  }
}

/**
 * Hook pour les opérations asynchrones manuelles (ex: soumission de formulaire)
 */
export function useAsyncOperation() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const execute = async <T>(operation: () => Promise<T>): Promise<T | null> => {
    try {
      setLoading(true)
      setError(null)
      const result = await operation()
      return result
    } catch (err) {
      const errorMessage = err instanceof ApiError 
        ? err.message 
        : err instanceof Error 
        ? err.message 
        : 'Une erreur est survenue'
      
      setError(errorMessage)
      return null
    } finally {
      setLoading(false)
    }
  }

  return {
    loading,
    error,
    execute,
    setError,
    clearError: () => setError(null)
  }
} 