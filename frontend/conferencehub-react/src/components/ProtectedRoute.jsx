import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ children, adminOnly = false }) {
  const { loggedIn, admin } = useAuth();
  if (!loggedIn) return <Navigate to="/login" replace />;
  if (adminOnly && !admin) return <Navigate to="/" replace />;
  return children;
}
