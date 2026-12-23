import { useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth, type Role } from '../store/auth'

interface Props {
  role: Role
  children: React.ReactNode
}

export default function ProtectedRoute({ role, children }: Props) {
  const { user, loading, fetchMe } = useAuth()

  useEffect(() => {
    if (!user) fetchMe()
  }, [])

  if (loading) return null

  if (!user) return <Navigate to="/" replace />
  if (user.role !== role) return <Navigate to="/" replace />

  return <>{children}</>
}