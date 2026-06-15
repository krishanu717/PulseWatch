import { createContext, useContext, useState, useEffect } from 'react';
import API from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('pulsewatch_token'));
  const [loading, setLoading] = useState(true);

  // Fetch the user profile from the API
  const fetchUser = async () => {
    try {
      const res = await API.get('/auth/me');
      const userData = res.data.data || res.data;
      setUser(userData);
      localStorage.setItem('pulsewatch_user', JSON.stringify(userData));
    } catch {
      // Token may be expired or invalid
      localStorage.removeItem('pulsewatch_token');
      localStorage.removeItem('pulsewatch_user');
      setToken(null);
      setUser(null);
    }
  };

  useEffect(() => {
    if (token) {
      // Try to load cached user first for instant display
      const cached = localStorage.getItem('pulsewatch_user');
      if (cached) {
        try {
          setUser(JSON.parse(cached));
        } catch {
          // ignore bad cache
        }
      }
      // Then refresh from API
      fetchUser().finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [token]);

  const login = async (email, password) => {
    const res = await API.post('/auth/login', { email, password });
    const jwt = res.data.token;
    localStorage.setItem('pulsewatch_token', jwt);
    setToken(jwt);
    return res.data;
  };

  const register = async (name, email, password) => {
    const res = await API.post('/auth/register', { name, email, password });
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('pulsewatch_token');
    localStorage.removeItem('pulsewatch_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
