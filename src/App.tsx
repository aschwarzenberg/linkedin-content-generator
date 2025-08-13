import React, { useState, useEffect } from 'react'
import { ThemeProvider } from './contexts/ThemeContext'
import { AuthForm } from './components/auth/AuthForm'
import { Header } from './components/layout/Header'
import { ContentGenerator } from './components/content/ContentGenerator'
import { ContentList } from './components/content/ContentList'
import { ContentEditModal } from './components/content/ContentEditModal'
import { LoadingSpinner } from './components/common/LoadingSpinner'
import { ErrorMessage } from './components/common/ErrorMessage'
import { useAppStore } from './store/useAppStore'
import { ContentGeneration } from './types'

function AppContent() {
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin')
  const [editingContent, setEditingContent] = useState<ContentGeneration | null>(null)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)

  const {
    user,
    content,
    loading,
    error,
    authLoading,
    initializeAuth,
    fetchContent,
    generateAndSaveContent,
    deleteContent,
    clearError
  } = useAppStore()

  const handleEditContent = (content: ContentGeneration) => {
    setEditingContent(content)
    setIsEditModalOpen(true)
  }

  const handleCloseEditModal = () => {
    setIsEditModalOpen(false)
    setEditingContent(null)
  }

  const handleRegenerateContent = async (content: ContentGeneration) => {
    if (window.confirm(`¿Estás seguro de que quieres generar nuevo contenido usando la misma instrucción: "${content.prompt}"?`)) {
      await generateAndSaveContent(content.prompt, `${content.title} (Regenerado)`)
    }
  }
  useEffect(() => {
    initializeAuth()
  }, [initializeAuth])

  useEffect(() => {
    if (user) {
      fetchContent()
    }
  }, [user, fetchContent])

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <LoadingSpinner size="lg" className="mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Cargando...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <AuthForm 
        mode={authMode} 
        onToggleMode={() => setAuthMode(prev => prev === 'signin' ? 'signup' : 'signin')}
      />
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <ErrorMessage 
            message={error} 
            onDismiss={clearError}
            className="mb-6"
          />
        )}

        <div className="space-y-8">
          <ContentGenerator />

          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">
              Tu Historial de Contenido
            </h2>
            <ContentList
              content={content}
              onEdit={handleEditContent}
              onDelete={deleteContent}
              onRegenerate={handleRegenerateContent}
              loading={loading}
            />
          </div>
        </div>

        <ContentEditModal
          isOpen={isEditModalOpen}
          content={editingContent}
          onClose={handleCloseEditModal}
        />
      </main>
    </div>
  )
}

function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  )
}

export default App