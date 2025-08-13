import React, { useState, useEffect } from 'react'
import { Save, Calendar } from 'lucide-react'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Textarea } from '../ui/Textarea'
import { ErrorMessage } from '../common/ErrorMessage'
import { ContentGeneration } from '../../types'
import { useAppStore } from '../../store/useAppStore'

interface ContentEditModalProps {
  isOpen: boolean
  content: ContentGeneration | null
  onClose: () => void
}

export const ContentEditModal: React.FC<ContentEditModalProps> = ({
  isOpen,
  content,
  onClose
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
    
    // Close modal on success
    if (!useAppStore.getState().error) {
      onClose()
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (!content) return null

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Editar Contenido"
      size="xl"
    >
      <div className="space-y-6">
        {error && (
          <ErrorMessage 
            message={error} 
            onDismiss={clearError}
          />
        )}

        {/* Content Info */}
        <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-lg">
          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400 mb-2">
            <Calendar className="w-4 h-4 mr-2" />
            Creado el {formatDate(content.created_at)}
            {content.is_edited && (
              <span className="ml-3 text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full dark:bg-blue-900 dark:text-blue-200">
                Editado
              </span>
            )}
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Instrucción Original:
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-400 italic">
              "{content.prompt}"
            </p>
          </div>
        </div>

        {/* Edit Form */}
        <div className="space-y-4">
          <Input
            label="Título del Contenido"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ingresa el título del contenido..."
            disabled={operationLoading}
          />

          <Textarea
            label="Contenido Generado"
            value={generatedContent}
            onChange={(e) => setGeneratedContent(e.target.value)}
            placeholder="Edita tu contenido generado..."
            rows={12}
            disabled={operationLoading}
          />
        </div>

        {/* Actions */}
        <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={operationLoading}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleSave}
            loading={operationLoading}
            disabled={operationLoading}
          >
            <Save className="w-4 h-4 mr-2" />
            Guardar Cambios
          </Button>
        </div>
      </div>
    </Modal>
  )
}