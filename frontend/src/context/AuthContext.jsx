// src/context/AuthContext.jsx
/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

// Usuarios por defecto CON estado
const USUARIOS_DEFAULT = [
  {
    id: 1,
    nombre: 'Admin JKR',
    email: 'admin@jkr.com',
    password: 'Admin123!',
    rol: 'Administrador',
    estado: 'Activo',
    fechaCreacion: '2026-11-01T08:00:00',
  },
  {
    id: 2,
    nombre: 'María (Ventas)',
    email: 'maria@jkr.com',
    password: 'Vendedor123!',
    rol: 'Vendedor',
    estado: 'Activo',
    fechaCreacion: '2026-11-05T09:30:00',
  },
];

function leerUsuarioGuardado() {
  try {
    const guardado = localStorage.getItem('jkr-usuario');
    if (guardado) return JSON.parse(guardado);
  } catch {
    localStorage.removeItem('jkr-usuario');
  }
  return null;
}

function obtenerUsuarios() {
  try {
    const guardado = localStorage.getItem('jkr-usuarios');
    if (guardado) {
      const parsed = JSON.parse(guardado);
      // ⚠️ MIGRACIÓN: si algún usuario no tiene 'estado', lo agregamos
      const migrados = parsed.map((u) => ({
        ...u,
        estado: u.estado || 'Activo',
        fechaCreacion: u.fechaCreacion || new Date().toISOString(),
      }));
      // Si hubo cambios, guardamos de nuevo
      if (JSON.stringify(migrados) !== JSON.stringify(parsed)) {
        localStorage.setItem('jkr-usuarios', JSON.stringify(migrados));
      }
      return migrados;
    }
  } catch {
    // Si hay error, borra y recrea
    localStorage.removeItem('jkr-usuarios');
  }
  // Si no hay usuarios, crea los default
  localStorage.setItem('jkr-usuarios', JSON.stringify(USUARIOS_DEFAULT));
  return USUARIOS_DEFAULT;
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(leerUsuarioGuardado);

  const login = async (email, password) => {
    await new Promise((r) => setTimeout(r, 600));

    const usuarios = obtenerUsuarios();
    const encontrado = usuarios.find(
      (u) =>
        u.email.toLowerCase() === email.toLowerCase() &&
        u.password === password &&
        (u.estado || 'Activo') === 'Activo' // 👈 Tolerante a usuarios sin estado
    );

    if (!encontrado) {
      throw new Error('Credenciales incorrectas o usuario inactivo');
    }

    const usuarioSinPassword = {
      id: encontrado.id,
      nombre: encontrado.nombre,
      email: encontrado.email,
      rol: encontrado.rol,
    };

    setUsuario(usuarioSinPassword);
    localStorage.setItem('jkr-usuario', JSON.stringify(usuarioSinPassword));
    return usuarioSinPassword;
  };

  const logout = () => {
    setUsuario(null);
    localStorage.removeItem('jkr-usuario');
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