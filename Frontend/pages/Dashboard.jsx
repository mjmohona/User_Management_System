import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Dashboard(){
  const { user } = useAuth();
  return (
    <div>
      <h2>Dashboard</h2>
      <p>Welcome, {user?.name}</p>
      <div>Your roles: {user?.roles?.join(', ')}</div>
      {user?.roles.includes('admin') && <Link to="/admin">Go to Admin Dashboard</Link>}
    </div>
  );
}
