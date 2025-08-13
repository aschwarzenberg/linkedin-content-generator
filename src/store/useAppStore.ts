import { create } from 'zustand'
import { User } from '@supabase/supabase-js'
import { ContentGeneration, ApiError } from '../types'
import { apiService } from '../services/api'
import { supabase } from '../lib/supabase'

interface AppStore {
  // State
  user: User | null
  content: ContentGeneration[]
  loading: boolean
  error: string | null
  authLoading: boolean
  operationLoading: boolean

  // Actions
  setUser: (user: User | null) => void
  setContent: (content: ContentGeneration[]) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  setAuthLoading: (loading: boolean) => void
  setOperationLoading: (loading: boolean) => void

  // Auth actions
  signIn: (email: string, password: string) => Promise<{ error: any }>
  signUp: (email: string, password: string) => Promise<{ error: any }>
  signOut: () => Promise<void>
  initializeAuth: () => Promise<void>

  // Content actions
  fetchContent: () => Promise<void>
  generateAndSaveContent: (prompt: string, title: string) => Promise<void>
  updateContent: (id: string, title: string, generatedContent: string) => Promise<void>
  deleteContent: (id: string) => Promise<void>
  clearError: () => void
}

export const useAppStore = create<AppStore>((set, get) => ({
  // Initial state
  user: null,
  content: [],
  loading: false,
  error: null,
  authLoading: true,
  operationLoading: false,

  // Basic setters
  setUser: (user) => set({ user }),
  setContent: (content) => set({ content }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  setAuthLoading: (authLoading) => set({ authLoading }),
  setOperationLoading: (operationLoading) => set({ operationLoading }),
  clearError: () => set({ error: null }),

  // Auth actions
  signIn: async (email: string, password: string) => {
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      return { error }
    } catch (error) {
      console.error('Sign in error:', error)
      return { error }
    }
  },

  signUp: async (email: string, password: string) => {
    try {
      const { error } = await supabase.auth.signUp({ email, password })
      return { error }
    } catch (error) {
      console.error('Sign up error:', error)
      return { error }
    }
  },

  signOut: async () => {
    try {
      await supabase.auth.signOut()
      set({ user: null, content: [], error: null })
    } catch (error) {
      console.error('Sign out error:', error)
      set({ error: 'Error al cerrar sesión' })
    }
  },

  initializeAuth: async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      set({ user: session?.user ?? null, authLoading: false })

      // Listen for auth changes
      supabase.auth.onAuthStateChange((_event, session) => {
        set({ user: session?.user ?? null, authLoading: false })
      })
    } catch (error) {
      console.error('Auth initialization error:', error)
      set({ authLoading: false, error: 'Error al inicializar autenticación' })
    }
  },

  // Content actions
  fetchContent: async () => {
    const { user } = get()
    if (!user) return

    try {
      set({ loading: true, error: null })
      const content = await apiService.fetchContent(user.id)
      set({ content, loading: false })
    } catch (error) {
      set({ 
        loading: false, 
        error: error instanceof Error ? error.message : 'Error al cargar contenido' 
      })
    }
  },

  generateAndSaveContent: async (prompt: string, title: string) => {
    const { user } = get()
    if (!user) return
    if (!user) return ''

    try {
      set({ operationLoading: true, error: null })

      // Generate content
      const generatedContent = await apiService.generateContent({
        prompt,
        title: title || 'Sin título',
        language: 'spanish',
        instructions: 'Por favor responde en español. Toda la respuesta debe estar en idioma español.'
      })

      // Save to database
      const newContent = await apiService.saveContent({
        user_id: user.id,
        prompt,
        title: title || 'Sin título',
        generated_content: generatedContent,
      })

      // Update local state
      const { content } = get()
      set({ content: [newContent, ...content], operationLoading: false })
      
      return generatedContent
    } catch (error) {
      set({ 
        operationLoading: false, 
        error: error instanceof Error ? error.message : 'Error al generar contenido' 
      })
      throw error
    }
  },

  updateContent: async (id: string, title: string, generatedContent: string) => {
    try {
      set({ operationLoading: true, error: null })

      const updatedContent = await apiService.updateContent(id, {
        title,
        generated_content: generatedContent,
        is_edited: true,
      })

      // Update local state
      const { content } = get()
      const updatedList = content.map(item => 
        item.id === id ? updatedContent : item
      )
      set({ content: updatedList, operationLoading: false })
    } catch (error) {
      set({ 
        operationLoading: false, 
        error: error instanceof Error ? error.message : 'Error al actualizar contenido' 
      })
    }
  },

  deleteContent: async (id: string) => {
    try {
      set({ error: null })
      await apiService.deleteContent(id)

      // Update local state
      const { content } = get()
      const filteredContent = content.filter(item => item.id !== id)
      set({ content: filteredContent })
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Error al eliminar contenido' 
      })
    }
  },
}))