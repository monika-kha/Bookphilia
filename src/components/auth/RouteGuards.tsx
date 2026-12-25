
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'

function LoadingScreen() {
  return (
    <div className="auth-loading">
      Loading Bookphilia...
    </div>
  )
}

export function ProtectedRoute() {
  const { user, loading } = useAuth()

  if (loading) return <LoadingScreen />

  return user ? <Outlet /> : <Navigate to="/login" replace />
}

export function PublicOnlyRoute() {
  const { user, loading } = useAuth()

  if (loading) return <LoadingScreen />

  return user ? <Navigate to="/" replace /> : <Outlet />
}
