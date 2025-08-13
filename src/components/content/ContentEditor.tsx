import React, { useState, useEffect } from 'react'
import { Save, X } from 'lucide-react'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Textarea } from '../ui/Textarea'
import { Card } from '../ui/Card'
import { ErrorMessage } from '../common/ErrorMessage'
import { ContentGeneration } from '../../types'
import { useAppStore } from '../../store/useAppStore'

interface ContentEditorProps {
  content: ContentGeneration | null
  onCancel: () => void
}

export const ContentEditor: React.FC<ContentEditorProps> = ({
  content,
  onCancel
}) => {
  const [title, setTitle] = useState('')
  const [generatedContent, setGeneratedContent] = useState('')
  
  const { updateContent, operationLoading, error, clearError } = useAppStore()

  useEffect(() => {
    if (content) {
      setTitle(content.title)
      setGeneratedContent(content.generated_content)
    }
  }, [content])

  const handleSave = async () => {
    if (!content) return
    
    await updateContent(content.id, title, generatedContent)
    
    // Close editor on success
    if (!useAppStore.getState().error) {
      onCancel()
    }
  }

  if (!content) return null

  return (
    <Card className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
          Editar Contenido
        </h2>
        <Button
          variant="ghost"
          size="sm"
          onClick={onCancel}
          className="p-2"
          disabled={operationLoading}
        >
          <X className="w-5 h-5" />
        </Button>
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
          label="Título"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ingresa el título del contenido..."
          disabled={operationLoading}
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Instrucción Original
          </label>
          <div className="p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {content.prompt}
            </p>
          </div>
        </div>

        <Textarea
          label="Contenido Generado"
          value={generatedContent}
          onChange={(e) => setGeneratedContent(e.target.value)}
          placeholder="Edita tu contenido generado..."
          rows={10}
          disabled={operationLoading}
        />

        <div className="flex space-x-3">
          <Button
            onClick={handleSave}
            loading={operationLoading}
            className="flex-1"
            disabled={operationLoading}
          >
            <Save className="w-4 h-4 mr-2" />
            Guardar Cambios
          </Button>
          <Button
            variant="outline"
            onClick={onCancel}
            className="flex-1"
            disabled={operationLoading}
          >
            Cancelar
          </Button>
        </div>
      </div>
    </Card>
  )
}