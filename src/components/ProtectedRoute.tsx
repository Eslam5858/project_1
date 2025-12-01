import { Navigate } from 'react-router-dom'
import { useAuthStore, UserRole } from '../store/authStore'

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredRole: UserRole
}

export default function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const { isAuthenticated, otpVerified, user } = useAuthStore()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (!otpVerified) {
    return <Navigate to="/otp" replace />
  }

  if (user?.role !== requiredRole) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}

