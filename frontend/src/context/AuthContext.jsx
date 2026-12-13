// src/context/AuthContext.jsx
/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState } from 'react';
import { authService } from '../api/authService';

const AuthContext = createContext();

function leerUsuarioGuardado() {
  try {
    const guardado = localStorage.getItem('jkr-usuario');
    if (guardado) return JSON.parse(guardado);
  } catch {
    localStorage.removeItem('jkr-usuario');
  }
  return null;
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(leerUsuarioGuardado);

  const login = async (email, password, captchaId, captchaText) => {
    // 👇 IMPORTANTE: NO atrapar el error aquí.
    // Si lo atrapas, el Login.jsx no verá err.response.status
    const data = await authService.login(email, password, captchaId, captchaText);
    localStorage.setItem('jkr-token', data.token);
    localStorage.setItem('jkr-usuario', JSON.stringify(data.usuario));
    setUsuario(data.usuario);
    return data.usuario;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      // silencioso
    }
    localStorage.removeItem('jkr-token');
    localStorage.removeItem('jkr-usuario');
    setUsuario(null);
  };

  const esAdmin = usuario?.rol === 'Administrador';
  const esVendedor = usuario?.rol === 'Vendedor';

  return (
    <AuthContext.Provider value={{ usuario, login, logout, esAdmin, esVendedor }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}