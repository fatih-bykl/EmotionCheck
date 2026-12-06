import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('emotioncheck_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [admin, setAdmin] = useState(() => {
    try {
      const saved = localStorage.getItem('emotioncheck_admin');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [isGoogleModalOpen, setIsGoogleModalOpen] = useState(false);

  useEffect(() => {
    if (user) {
      localStorage.setItem('emotioncheck_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('emotioncheck_user');
    }
  }, [user]);

  useEffect(() => {
    if (admin) {
      localStorage.setItem('emotioncheck_admin', JSON.stringify(admin));
    } else {
      localStorage.removeItem('emotioncheck_admin');
    }
  }, [admin]);

  const loginGoogle = async (profileData) => {
    try {
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile: profileData }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Giriş yapılamadı.');

      setUser(data.user);
      setIsGoogleModalOpen(false);
      return data.user;
    } catch (err) {
      // Fallback local simulated google user
      const localUser = {
        name: profileData?.name || 'Google Kullanıcısı',
        email: profileData?.email || 'kullanici@gmail.com',
        avatar: profileData?.picture || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces',
        provider: 'google',
        role: 'user',
      };
      setUser(localUser);
      setIsGoogleModalOpen(false);
      return localUser;
    }
  };

  const logoutGoogle = () => {
    setUser(null);
  };

  const loginAdmin = async (username, password) => {
    const adminData = await api.loginAdmin(username, password);
    if (!adminData) {
      throw new Error('Giriş doğrulanamadı.');
    }
    setAdmin(adminData);
    try {
      localStorage.setItem('emotioncheck_admin', JSON.stringify(adminData));
    } catch {}
    return adminData;
  };

  const logoutAdmin = () => {
    setAdmin(null);
    try {
      localStorage.removeItem('emotioncheck_admin');
    } catch {}
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        admin,
        loginGoogle,
        logoutGoogle,
        loginAdmin,
        logoutAdmin,
        isGoogleModalOpen,
        setIsGoogleModalOpen,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
