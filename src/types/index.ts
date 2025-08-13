export interface User {
  id: string
  email: string
}

export interface ContentGeneration {
  id: string
  user_id: string
  title: string
  prompt: string
  generated_content: string
  is_edited: boolean
  created_at: string
  updated_at: string
}

export interface ContentGenerationInsert {
  user_id: string
  title?: string
  prompt: string
  generated_content: string
  is_edited?: boolean
}

export interface ContentGenerationUpdate {
  title?: string
  generated_content?: string
  is_edited?: boolean
  updated_at?: string
}

export interface ApiError {
  message: string
  code?: string
  details?: any
}

export interface GenerateContentRequest {
  prompt: string
  title: string
  language: string
  instructions: string
}

export interface AppState {
  user: User | null
  content: ContentGeneration[]
  loading: boolean
  error: string | null
  authLoading: boolean
}