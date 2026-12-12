// src/context/UsuariosContext.jsx
/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState } from 'react';

const UsuariosContext = createContext();

const USUARIOS_INICIALES = [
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
  {
    id: 3,
    nombre: 'Carlos (Socio)',
    email: 'carlos@jkr.com',
    password: 'Carlos123!',
    rol: 'Vendedor',
    estado: 'Activo',
    fechaCreacion: '2026-11-10T10:00:00',
  },
];

// Lee del localStorage o usa los iniciales
function leerUsuarios() {
  try {
    const guardado = localStorage.getItem('jkr-usuarios');
    if (guardado) return JSON.parse(guardado);
  } catch {
    // si hay error, usa los iniciales
  }
  return USUARIOS_INICIALES;
}

export function UsuariosProvider({ children }) {
  const [usuarios, setUsuarios] = useState(leerUsuarios);

  // Persiste en localStorage cada vez que cambia
  const guardar = (nuevaLista) => {
    setUsuarios(nuevaLista);
    localStorage.setItem('jkr-usuarios', JSON.stringify(nuevaLista));
  };

  const crearUsuario = ({ nombre, email, password, rol }) => {
    // Verifica que el email no exista
    const existe = usuarios.some(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );
    if (existe) {
      throw new Error('Ya existe un usuario con ese correo.');
    }

    const nuevo = {
      id: Date.now(),
      nombre,
      email,
      password, // ⚠️ En backend se encriptará con bcrypt
      rol,
      estado: 'Activo',
      fechaCreacion: new Date().toISOString(),
    };

    guardar([...usuarios, nuevo]);
    return nuevo;
  };

  const actualizarUsuario = (id, datos) => {
    guardar(
      usuarios.map((u) => (u.id === id ? { ...u, ...datos } : u))
    );
  };

  // Eliminación lógica
  const eliminarUsuario = (id) => {
    guardar(
      usuarios.map((u) =>
        u.id === id ? { ...u, estado: 'Inactivo' } : u
      )
    );
  };

  const reactivarUsuario = (id) => {
    guardar(
      usuarios.map((u) =>
        u.id === id ? { ...u, estado: 'Activo' } : u
      )
    );
  };

  return (
    <UsuariosContext.Provider value={{
      usuarios,
      crearUsuario,
      actualizarUsuario,
      eliminarUsuario,
      reactivarUsuario,
    }}>
      {children}
    </UsuariosContext.Provider>
  );
}

export function useUsuarios() {
  const ctx = useContext(UsuariosContext);
  if (!ctx) throw new Error('useUsuarios debe usarse dentro de UsuariosProvider');
  return ctx;
}