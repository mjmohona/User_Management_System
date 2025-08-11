import { createContext, useContext, useEffect, useState } from 'react';
import api, { setAccessToken } from '../services/api';

const AuthContext = createContext();

export function useAuth() { return useContext(AuthContext); }

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  async function refresh() {
    try {
      const res = await api.post('/auth/refresh');
      const { accessToken } = res.data;
      setToken(accessToken);
      setAccessToken(accessToken);
      const me = await api.get('/users/me');
      setUser(me.data);
      return true;
    } catch (err) {
      setUser(null);
      setToken(null);
      setAccessToken(null);
      return false;
    }
  }

  useEffect(() => {
    (async () => {
      await refresh();
      setLoading(false);
    })();
  }, []);

  async function login(email, password) {
    const res = await api.post('/auth/login', { email, password });
    const { accessToken, user } = res.data;
    setToken(accessToken);
    setAccessToken(accessToken);
    setUser(user);
    return user;
  }

  async function register(payload) {
    const res = await api.post('/auth/register', payload);
    return res.data;
  }

  async function logout() {
    await api.post('/auth/logout');
    setUser(null);
    setToken(null);
    setAccessToken(null);
  }

  return (
    <AuthContext.Provider value={{ user, accessToken, loading, login, register, logout, refresh, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}
