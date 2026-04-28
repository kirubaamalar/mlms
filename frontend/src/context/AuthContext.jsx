import { createContext, useContext, useState, useEffect } from 'react';
import { getMe, login as loginAPI, logout as logoutAPI, updateProfile as updateProfileAPI } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const checkAuth = async () => {
    try {
      const res = await getMe();
      setUser(res.data);
      setDarkMode(res.data.dark_mode || false);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (username, password) => {
    const res = await loginAPI({ username, password });
    setUser(res.data.user);
    setDarkMode(res.data.user.dark_mode || false);
    return res.data;
  };

  const logout = async () => {
    await logoutAPI();
    setUser(null);
    setDarkMode(false);
  };

  const toggleDarkMode = async () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    if (user) {
      try {
        const res = await updateProfileAPI({ dark_mode: newMode });
        setUser(res.data.user);
      } catch (e) {
        console.error('Failed to save dark mode preference', e);
      }
    }
  };

  const updateBudget = async (budget) => {
    const res = await updateProfileAPI({ budget });
    setUser(res.data.user);
    return res.data;
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      darkMode,
      login,
      logout,
      toggleDarkMode,
      updateBudget,
      checkAuth,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
