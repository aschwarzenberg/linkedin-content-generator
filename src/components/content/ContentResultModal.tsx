import React from 'react'
import { Check, Copy, Edit2, X } from 'lucide-react'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'

interface ContentResultModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  prompt: string
  generatedContent: string
  onEdit?: () => void
  loading?: boolean
}

export const ContentResultModal: React.FC<ContentResultModalProps> = ({
  isOpen,
  onClose,
  title,
  prompt,
  generatedContent,
  onEdit,
  loading = false
}) => {
  const [copied, setCopied] = React.useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedContent)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error('Failed to copy content:', error)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Contenido Generado"
      size="xl"
    >
      <div className="space-y-6">
        {/* Content Info */}
        <div className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 p-4 rounded-lg border border-green-200 dark:border-green-800">
          <div className="flex items-center mb-2">
            <Check className="w-5 h-5 text-green-600 dark:text-green-400 mr-2" />
            <h3 className="font-semibold text-green-800 dark:text-green-200">
              ¡Contenido generado exitosamente!
            </h3>
          </div>
          <div className="space-y-2">
            <div>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Título: </span>
              <span className="text-sm text-gray-600 dark:text-gray-400">{title || 'Sin título'}</span>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Instrucción: </span>
              <span className="text-sm text-gray-600 dark:text-gray-400 italic">"{prompt}"</span>
            </div>
          </div>
        </div>

        {/* Generated Content */}
        <Card className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Contenido Generado
            </h4>
            <div className="flex space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopy}
                className="flex items-center"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 mr-2 text-green-600" />
                    ¡Copiado!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 mr-2" />
                    Copiar
                  </>
                )}
              </Button>
              {onEdit && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onEdit}
                  className="flex items-center"
                >
                  <Edit2 className="w-4 h-4 mr-2" />
                  Editar
                </Button>
              )}
            </div>
          </div>
          
          <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-lg border border-gray-200 dark:border-gray-700 max-h-96 overflow-y-auto">
            <pre className="whitespace-pre-wrap text-sm text-gray-700 dark:text-gray-300 font-sans leading-relaxed">
              {generatedContent}
            </pre>
          </div>
        </Card>

        {/* Actions */}
        <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={loading}
          >
            Cerrar
          </Button>
        </div>
      </div>
    </Modal>
  )
}