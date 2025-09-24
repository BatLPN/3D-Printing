// Utilitaires pour les appels API
import { API_BASE_URL } from './constants'
import type {
  ApiResponse,
  CreatePieceResponse,
  CreateProjectResponse,
  ProjectDetailsResponse,
  PieceDetails,
  SearchResponse,
  SaveFileResponse,
  Project,
  Piece,
  ManageMachineResponse,
  Machine,
  MachineDetails,
  Process,
  ProcessParam,
  ParamSend,
  item,
  UpdatePieceResponce,
  PieceDetails_Data
} from './types'

/**
 * Classe d'erreur personnalisée pour les erreurs API
 */
export class ApiError extends Error {
  constructor(message: string, public status?: number) {
    super(message)
    this.name = 'ApiError'
  }
}

/**
 * Utilitaire générique pour les appels API
 */
async function apiCall<T>(endpoint: string, options?: RequestInit): Promise<T> {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      credentials: 'include', // Important pour envoyer les cookies
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    })

    if (!response.ok) {
      throw new ApiError(`Erreur HTTP: ${response.status}`, response.status)
    }

    const data = await response.json()
    
    if (!data.success) {
      throw new ApiError(data.message || data.error || 'Erreur inconnue')
    }

    return data
  } catch (error) {
    if (error instanceof ApiError) {
      throw error
    }
    throw new ApiError('Erreur de connexion au serveur')
  }
}

/**
 * Récupère la liste de tous les projets
 */
export const getProjects = async (): Promise<Project[]> => {
  const response = await apiCall<ApiResponse<Project[]>>('/projects')
  return response.data
}

/**
 * Récupère la liste de tous les projets publiques
 */
export const getPublic = async (): Promise<Project[]> => {
  const response = await apiCall<ApiResponse<Project[]>>('/projects/public')
  return response.data
}

/**
 * Récupère la liste de tous les projets (alias pour compatibilité)
 */
export const getAllProjects = getProjects

/**
 * Récupère la liste de toutes les pièces
 */
export const getAllPieces = async (): Promise<Piece[]> => {
  const response = await apiCall<ApiResponse<Piece[]>>('/pieces')
  return response.data
}

/**
 * Met à jour un projet (nom)
 */
export const updateProject = async (id: number, projectName: string): Promise<Project> => {
  const response = await apiCall<ApiResponse<Project>>(`/projects/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ project_name: projectName })
  })
  return response.data
}

/**
 * Supprime un projet
 */
export const deleteProject = async (id: number): Promise<{ id_project: number }> => {
  const response = await apiCall<ApiResponse<{ id_project: number }>>(`/projects/${id}`, {
    method: 'DELETE'
  })
  return response.data
}

/**
 * Récupère les détails d'un projet par son unique_id
 */
export const getProjectDetails = async (uniqueId: string): Promise<Project> => {
  const response = await apiCall<ProjectDetailsResponse>(`/projects/unique/${uniqueId}/details`)
  return response.data
}

/**
 * Récupère les détails d'une pièce par son unique_id
 */
export const getPieceDetails = async (uniqueId: string): Promise<PieceDetails> => {
  const response = await apiCall<ApiResponse<PieceDetails>>(`/pieces/unique/${uniqueId}/details`)
  return response.data
}

/**
 * Crée une piece
 */
export const createPiece = async(pieceName: string, id_project: number, id_printing_machine: number | null, status: string): Promise<CreatePieceResponse['data']> => {
  const response = await apiCall<CreatePieceResponse>('/pieces', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body : JSON.stringify({
      piece_name: pieceName,
      id_project: id_project,
      id_printing_machine: id_printing_machine,
      status: status
    })
  })
  return response.data
}

/**
 * Crée un projet avec ses pièces
 */
export const createProjectWithPieces = async (projectName: string, privacy: string, pieces: Piece[]): Promise<CreateProjectResponse['data']> => {
  const response = await apiCall<CreateProjectResponse>('/projects/with-pieces', {
    method: 'POST',
    body: JSON.stringify({
      project_name: projectName,
      privacy: privacy,
      pieces: pieces
    })
  })
  return response.data
}

/**
 * Update a project
 */

export const UpdatePiece = async(id_piece: number, piece_name: string, id_project: number, id_printing_machine: number, status: string, data:PieceDetails_Data[]): Promise<UpdatePieceResponce['data']> => {
  const response = await apiCall<UpdatePieceResponce>(`/pieces/${id_piece}`, {
    method: 'PUT',
    body: JSON.stringify({
      piece_name,
      id_printing_machine,
      id_project,
      status,
      data
    })
  })
  return response.data
}

/**
 * Enregistrer un fichier
 */
export const SaveFile = async(FormData: FormData): Promise<SaveFileResponse['data']> => {
  const response = await fetch(`${API_BASE_URL}/pieces/save-file`, {
    method: 'POST',
    credentials: 'include', // Important pour envoyer les cookies de session
    body: FormData
  });
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`)
  }
  
  const file_data: SaveFileResponse = await response.json()
  return file_data.data
}
/**
 * Effectue une recherche
 */
export const search = async (query: string): Promise<import('./types').SearchResults> => {
  const response = await apiCall<SearchResponse>(`/search?q=${encodeURIComponent(query)}`)
  return response.data
}

/**
 * Extrait les paramètres d'un fichier .3mf
 */
export const extract3mfParams = async (file: File): Promise<import('./types').UltimakerParams> => {
  const formData = new FormData()
  formData.append('file', file)

  const response = await fetch(`${API_BASE_URL}/pieces/extract-3mf-params`, {
    method: 'POST',
    credentials: 'include', // Important pour envoyer les cookies de session
    body: formData
  })

  if (!response.ok) {
    throw new ApiError(`Erreur lors de l'extraction: ${response.status}`, response.status)
  }

  const data = await response.json()
  
  if (!data.success) {
    throw new ApiError(data.message || 'Erreur lors de l\'extraction')
  }

  // Gérer la structure de réponse du backend
  const extractedParams = data.data?.params || data.params
  
  if (!extractedParams) {
    throw new ApiError('Aucun paramètre trouvé dans le fichier .3mf')
  }

  return extractedParams
}

/**
 * Vérifie si un fichier STL existe pour une pièce
 */
export const checkStlFile = async (uniqueId: string): Promise<boolean> => {
  try {
    const response = await fetch(`${API_BASE_URL}/pieces/${uniqueId}/download-stl`, {
      credentials: 'include' // Important pour envoyer les cookies de session
    })
    return response.ok
  } catch {
    return false
  }
}

/**
 * Télécharge un fichier STL avec authentification
 */
export const downloadStlFile = async (uniqueId: string): Promise<void> => {
  try {
    const response = await fetch(`${API_BASE_URL}/pieces/${uniqueId}/download-stl`, {
      credentials: 'include' // Important pour envoyer les cookies de session
    })
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    
    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.style.display = 'none'
    a.href = url
    a.download = `${uniqueId}.stl`
    document.body.appendChild(a)
    a.click()
    window.URL.revokeObjectURL(url)
    document.body.removeChild(a)
  } catch (error) {
    console.error('Erreur lors du téléchargement du fichier STL:', error)
    throw error
  }
}

/**
 * Obtient l'URL d'un fichier STL avec authentification pour le viewer
 */
export const getStlFileUrl = async (uniqueId: string): Promise<string> => {
  try {
    const response = await fetch(`${API_BASE_URL}/pieces/${uniqueId}/download-stl`, {
      credentials: 'include' // Important pour envoyer les cookies de session
    })
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    
    const blob = await response.blob()
    return window.URL.createObjectURL(blob)
  } catch (error) {
    console.error('Erreur lors du chargement du fichier STL:', error)
    throw error
  }
}

/**
 * Créer une machine
 */
export const createMachine =  async (machineName: string, processId: number): Promise<ManageMachineResponse['data']> => {
  const response = await apiCall<ManageMachineResponse>('/machines', {
    method: 'POST',
    body: JSON.stringify({
      machineName: machineName,
      idProcess: processId
    })
  })
  return response.data
}

/**
 * Créer une machine avec un nouveau process
 */
export const createMachineWithProcess =  async (machineName: string, newProcessName: string, params: ParamSend[]): Promise<ManageMachineResponse['data']> => {
  const response = await apiCall<ManageMachineResponse>('/machines/with-process', {
    method: 'POST',
    body: JSON.stringify({
      machineName: machineName,
      process_name: newProcessName,
      processParam: params
    })
  })
  return response.data
}

/**
 * Récupère la liste de toutes les machines
 */
export const getMachines = async (): Promise<Machine[]> => {
  const response = await apiCall<ApiResponse<Machine[]>>('/machines');
  return response.data
}

/**
 * Récupère la liste de toutes les machines avec leur process
 */
export const getMachinesWithDetails = async (): Promise<MachineDetails[]> => {
  const response = await apiCall<ApiResponse<MachineDetails[]>>('/machines/with-details');
  return response.data
}

/**
 * Get  information of a machine dy its id
 */
export const getMachineById = async (id: number): Promise<Machine> => {
  const response = await apiCall<ApiResponse<Machine>>(`/machines/${id}`);
  return response.data
}

/**
 * Récupère la liste de toutes les machines
 */
export const getProcess = async (): Promise<Process[]> => {
  const response = await apiCall<ApiResponse<Process[]>>('/process');
  return response.data
}

/**
 * Get every details of parameters of a process
 */
export const getParamByProcessId = async(id:number): Promise<ProcessParam[]> => {
  const response = await apiCall<ApiResponse<ProcessParam[]>>(`/process/byprocess/${id}`);
  return response.data
}

export const getItemSById = async(id:number): Promise<item> => {
  const response = await apiCall<ApiResponse<item>>(`/process/lists/${id}`);
  return response.data
}

export const getItemNById = async(id:number): Promise<item> => {
  const response = await apiCall<ApiResponse<item>>(`/process/listn/${id}`);
  return response.data
}

export const getItemSByValue = async(id_param:number, value:string): Promise<number> => {
  const response = await apiCall<ApiResponse<number>>('/process/items', {
    method: 'GET',
    body: JSON.stringify({
      id_param: id_param,
      value: value
    })
  })
  return response.data
}

export const getItemNByValue = async(id_param:number, value:number): Promise<number> => {
  const response = await apiCall<ApiResponse<number>>('/process/itemn', {
    method: 'GET',
    body: JSON.stringify({
      id_param: id_param,
      value: value
    })
  })
  return response.data
}