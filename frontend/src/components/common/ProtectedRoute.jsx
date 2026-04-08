import { useSelector } from 'react-redux'
import { Navigate, useLocation } from 'react-router-dom'

export default function ProtectedRoute({ children, roles }) {
  const { isAuthenticated, user } = useSelector(state => state.auth)
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (user?.is_blocked) {
    return <Navigate to="/blocked" replace />
  }

  if (roles && !roles.includes(user?.role)) {
    const redirectMap = {
      admin: '/admin',
      recruiter: '/recruiter',
      job_seeker: '/dashboard',
    }
    return <Navigate to={redirectMap[user?.role] || '/'} replace />
  }

  return children
}
