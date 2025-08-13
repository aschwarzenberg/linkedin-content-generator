import { supabase } from '../lib/supabase'
import { ContentGeneration, ContentGenerationInsert, ContentGenerationUpdate, ApiError, GenerateContentRequest } from '../types'

class ApiService {
  // Content Generation API
  async generateContent(request: GenerateContentRequest): Promise<string> {
    try {
      const response = await fetch('https://hook.us2.make.com/8wuy9w2j5fvcm6s7t52ah5cd61nn8wta', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request)
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.text()
      return data || '¡Contenido generado exitosamente!'
    } catch (error) {
      console.error('Generation error:', error)
      throw new Error('Error al generar contenido. Por favor, inténtalo de nuevo.')
    }
  }

  // Database operations
  async fetchContent(userId: string): Promise<ContentGeneration[]> {
    try {
      const { data, error } = await supabase
        .from('content_generations')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Fetch content error:', error)
      throw new Error('Error al cargar el contenido')
    }
  }

  async saveContent(content: ContentGenerationInsert): Promise<ContentGeneration> {
    try {
      const { data, error } = await supabase
        .from('content_generations')
        .insert(content)
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Save content error:', error)
      throw new Error('Error al guardar el contenido')
    }
  }

  async updateContent(id: string, updates: ContentGenerationUpdate): Promise<ContentGeneration> {
    try {
      const { data, error } = await supabase
        .from('content_generations')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Update content error:', error)
      throw new Error('Error al actualizar el contenido')
    }
  }

  async deleteContent(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('content_generations')
        .delete()
        .eq('id', id)

      if (error) throw error
    } catch (error) {
      console.error('Delete content error:', error)
      throw new Error('Error al eliminar el contenido')
    }
  }
}

export const apiService = new ApiService()