import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RoleRoute({ allowed = [], children }) {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  const ok = user.roles.some(r => allowed.includes(r));
  if (!ok) return <div>Access denied</div>;
  return children;
}
