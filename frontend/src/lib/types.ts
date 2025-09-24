// Types partagés pour l'application 3D Print Tracker

export interface UltimakerParams {
  material: string
  nozzle: number
  resolution: number
  infill_density: number
  infill_pattern: string
  shell_thickness_side: number
  shell_thickness_floor: number
  support: boolean
  adhesion: boolean
}

export interface Piece {
  piece_name: string
  input_type: 'manual' | '3mf'
  id_printing_machine: number | null
  data: Piece_data[]
  file_3mf?: File
  file_3mf_name?: string
}

export interface Project {
  id_project: number
  project_name: string
  unique_id: string
  created_at: string
  description?: string
  pieces?: PieceDetails[]
  privacy: privacy
}

export type privacy = "public" |"semi-public" | "private"

export interface PieceDetails {
  id_piece: number
  piece_name: string
  unique_id: string
  status: string
  created_at: string
  project: {
    id_project: number
    project_name: string
    unique_id: string
    privacy: privacy
  }
  printing_machine:{
    id_printing_machine: number
    machine_name: string
    id_process: number
  }
  data: PieceDetails_Data[]
  stl_file_path?: string
}

export interface PieceDetails_Data {
  id_data: number
  param_name: string
  type_name: ParamType
  id_param: number
  unit?: string
  value: boolean | string | number
}

export interface Machine {
  id_printing_machine: number
  machine_name: string
  id_process: number
}

export interface MachineDetails {
  id_printing_machine: number
  machine_name: string
  id_process: number
  process_name: string
}

export interface Process{
  id_process: number
  process_name: string
}

export type ParamType = "BOOL" | "TEXT" | "INT" | "REAL" | "LIST_S" | "LIST_N"

export interface ParamSend {
  param_name: string
  type_name: ParamType
  min?: number
  max?: number
  unit?: string
  items?: string[]
}


export interface ProcessParam {
  id_param: number
  param_name: string
  type_name: ParamType
  id_process: number
  min?: number
  max?: number
  unit?: string
  items: item[]
}

export interface item {
  id_item?: number
  item_value: string | number
  id_param?: number
}


export interface Piece_data {
  id_data: number
  id_param: number
  id_piece: number
  value: boolean | string | number
}

// Réponses API standardisées
export interface ApiResponse<T = any> {
  success: boolean
  message?: string
  error?: string
  data: T
}


export interface CreatePieceResponse extends ApiResponse {
  data: {
    id_piece: number,
    piece_name: string
  }
}

export interface UpdatePieceResponce extends ApiResponse {
  data: {
    id_piece: number
    piece_name: string
    id_project: number
    id_printing_machine: number
    status: string
  }
}


export interface CreateProjectResponse extends ApiResponse {
  data: {
    project: Project
    pieces: Array<{
      piece_name: string
      unique_id: string
      data: Piece_data[]
    }>
  }
}

export interface ProjectDetailsResponse extends ApiResponse {
  data: Project
}

export interface SaveFileResponse extends ApiResponse{
  data : string   //file name
}

export interface ManageMachineResponse extends ApiResponse{  //fonctionne pour update et pour les create
  data:{
    id_project: number,
    id_process: number,
    machine_name: string
  }
}

export interface UpdateProcessResponse extends ApiResponse{
  data: {
    id_process: number,
    process_name: string
  }
}

export interface ProjectSearchResult extends Project {
  piece_count: number
}

export interface SearchResults {
  query: string
  total_results: number
  projects: {
    count: number
    results: ProjectSearchResult[]
  }
  pieces: {
    count: number
    results: PieceDetails[]
  }
}

export interface SearchResponse extends ApiResponse {
  data: SearchResults
}

// Configuration des statuts
export interface StatusConfig {
  label: string
  color: string
  icon: any
}