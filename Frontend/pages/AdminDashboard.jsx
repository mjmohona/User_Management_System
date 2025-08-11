import { useEffect, useState } from 'react';
import api from '../services/api';

export default function AdminDashboard(){
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    (async () => {
      const u = await api.get('/users');
      setUsers(u.data);
      const l = await api.get('/users/activity/logs');
      setLogs(l.data);
    })();
  }, []);

  return (
    <div>
      <h2>Admin Dashboard</h2>
      <h3>Users</h3>
      <ul>{users.map(u=> <li key={u._id}>{u.name} — {u.email} — {u.roles.join(', ')}</li>)}</ul>
      <h3>Activity Logs</h3>
      <ul>{logs.map(log=> <li key={log._id}>{new Date(log.createdAt).toLocaleString()} — {log.action} — {log.user?.email}</li>)}</ul>
    </div>
  );
}
