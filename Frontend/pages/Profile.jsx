import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Profile(){
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [msg, setMsg] = useState('');

  useEffect(()=> setName(user?.name || ''), [user]);

  const submit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.patch('/users/me', { name });
      setUser(prev => ({ ...prev, name }));
      setMsg(res.data.message);
    } catch (err) {
      setMsg(err?.response?.data?.message || 'Update failed');
    }
  };

  return (
    <div>
      <h2>Profile</h2>
      <form onSubmit={submit}>
        <input value={name} onChange={e=>setName(e.target.value)} />
        <button>Save</button>
      </form>
      <div>{msg}</div>
      <div>Email: {user?.email}</div>
    </div>
  );
}
