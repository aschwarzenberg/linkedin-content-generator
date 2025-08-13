import React, { useState } from 'react'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Card } from '../ui/Card'
import { ErrorMessage } from '../common/ErrorMessage'
import { useAppStore } from '../../store/useAppStore'

interface AuthFormProps {
  mode: 'signin' | 'signup'
  onToggleMode: () => void
}

export const AuthForm: React.FC<AuthFormProps> = ({ mode, onToggleMode }) => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const { signIn, signUp } = useAppStore()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { error } = mode === 'signin' 
      ? await signIn(email, password)
      : await signUp(email, password)

    if (error) {
      setError(error.message)
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
      <Card className="w-full max-w-md p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            Generador de Contenido IA
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            {mode === 'signin' ? 'Inicia sesión en tu cuenta' : 'Crea tu cuenta'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Correo electrónico"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="Ingresa tu correo electrónico"
            disabled={loading}
          />
          
          <Input
            label="Contraseña"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="Ingresa tu contraseña"
            minLength={6}
            disabled={loading}
          />

          {error && (
            <ErrorMessage message={error} />
          )}

          <Button
            type="submit"
            loading={loading}
            className="w-full"
            size="lg"
            disabled={loading}
          >
            {mode === 'signin' ? 'Iniciar Sesión' : 'Registrarse'}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={onToggleMode}
            className="text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors duration-200 dark:text-blue-400 dark:hover:text-blue-300"
            disabled={loading}
          >
            {mode === 'signin' 
              ? "¿No tienes una cuenta? Regístrate" 
              : "¿Ya tienes una cuenta? Inicia sesión"
            }
          </button>
        </div>
      </Card>
    </div>
  )
}