import React, { useState } from 'react'
import { Wand2 } from 'lucide-react'
import { Button } from '../ui/Button'
import { Textarea } from '../ui/Textarea'
import { Input } from '../ui/Input'
import { Card } from '../ui/Card'
import { ErrorMessage } from '../common/ErrorMessage'
import { ContentResultModal } from './ContentResultModal'
import { useAppStore } from '../../store/useAppStore'

interface ContentGeneratorProps {
  onContentGenerated?: (title: string, prompt: string, content: string) => void
}

export const ContentGenerator: React.FC<ContentGeneratorProps> = ({ onContentGenerated }) => {
  const [prompt, setPrompt] = useState('')
  const [title, setTitle] = useState('')
  const [showResultModal, setShowResultModal] = useState(false)
  const [generatedResult, setGeneratedResult] = useState<{
    title: string
    prompt: string
    content: string
  } | null>(null)
  
  const { generateAndSaveContent, operationLoading, error, clearError } = useAppStore()

  const handleGenerate = async () => {
    if (!prompt.trim()) return
    
    try {
      // Generate content but don't save yet
      const result = await generateAndSaveContent(prompt, title)
      
      // Show result in modal
      setGeneratedResult({
        title: title || 'Sin título',
        prompt: prompt,
        content: result || 'Contenido generado exitosamente'
      })
      setShowResultModal(true)
      
      // Notify parent component if callback provided
      if (onContentGenerated) {
        onContentGenerated(title || 'Sin título', prompt, result || 'Contenido generado exitosamente')
      }
    } catch (error) {
      // Error handling is already done in the store
      console.error('Generation failed:', error)
    }
  }

  const handleCloseResultModal = () => {
    setShowResultModal(false)
    setGeneratedResult(null)
    
    // Clear form on success
    if (!useAppStore.getState().error) {
      setPrompt('')
      setTitle('')
    }
  }

  return (
    <Card className="p-6">
      <div className="flex items-center mb-6">
        <Wand2 className="w-6 h-6 text-blue-600 dark:text-blue-400 mr-3" />
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
          Generar Nuevo Contenido
        </h2>
      </div>

      {error && (
        <ErrorMessage 
          message={error} 
          onDismiss={clearError}
          className="mb-6"
        />
      )}

      <div className="space-y-4">
        <Input
          label="Título del contenido (Opcional)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ej: Artículo sobre marketing digital, Guía de recetas, etc."
          disabled={operationLoading}
        />

        <Textarea
          label="Instrucción para la IA"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe detalladamente lo que quieres generar. Ej: 'Escribe un artículo de 500 palabras sobre los beneficios del ejercicio', 'Crea una lista de 10 consejos para ahorrar dinero', etc. Todas las respuestas serán en español."
          rows={4}
          required
          disabled={operationLoading}
        />

        <Button
          onClick={handleGenerate}
          loading={operationLoading}
          disabled={!prompt.trim() || operationLoading}
          className="w-full"
        >
          <Wand2 className="w-4 h-4 mr-2" />
          Generar Contenido
        </Button>
      </div>

      {generatedResult && (
        <ContentResultModal
          isOpen={showResultModal}
          onClose={handleCloseResultModal}
          title={generatedResult.title}
          prompt={generatedResult.prompt}
          generatedContent={generatedResult.content}
          loading={operationLoading}
        />
      )}
    </Card>
  )
}