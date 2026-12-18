import { useSelector } from 'react-redux'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { isAdminRole } from '../utils/auth'

const ProtectedRoute = ({ children, redirectTo = '/admin/login' }) => {
  const { isAuthenticated, role, status } = useSelector((state) => state.auth)
  const location = useLocation()

  // Token exists but the profile check (AuthSession) hasn't finished yet.
  if (status === 'checking') return null

  // role comes from getUserProfile. Only role 2 may open the admin area.
  if (!(isAuthenticated && isAdminRole(role))) {
    const returnTo = `${location.pathname}${location.search}${location.hash}`
    return <Navigate to={redirectTo} state={{ returnTo }} replace />
  }

  return children || <Outlet />
}

export default ProtectedRoute
