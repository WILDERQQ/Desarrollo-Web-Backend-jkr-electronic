// src/pages/Usuarios.jsx
import { useState } from 'react';
import {
  Plus, Pencil, Trash2, Search, Users, History, LogIn, LogOut,
  UserCheck, UserX, Filter
} from 'lucide-react';
import { useUsuarios } from '../context/UsuariosContext';
import UsuarioFormModal from '../components/UsuarioFormModal';

// Mock de auditoría (luego vendrá del backend)
const logsMock = [
  { id: 1, usuario: 'Admin JKR', ip: '192.168.1.10', evento: 'INGRESO', browser: 'Chrome 120 / Windows 11', fecha: '2026-11-17 08:30:15' },
  { id: 2, usuario: 'María (Ventas)', ip: '192.168.1.25', evento: 'INGRESO', browser: 'Chrome 120 / Android 14', fecha: '2026-11-17 09:15:42' },
  { id: 3, usuario: 'María (Ventas)', ip: '192.168.1.25', evento: 'SALIDA', browser: 'Chrome 120 / Android 14', fecha: '2026-11-17 13:20:03' },
  { id: 4, usuario: 'Carlos (Socio)', ip: '192.168.1.18', evento: 'INGRESO', browser: 'Firefox 121 / Windows 10', fecha: '2026-11-17 14:05:11' },
  { id: 5, usuario: 'Admin JKR', ip: '192.168.1.10', evento: 'SALIDA', browser: 'Chrome 120 / Windows 11', fecha: '2026-11-17 18:45:00' },
  { id: 6, usuario: 'María (Ventas)', ip: '192.168.1.25', evento: 'INGRESO', browser: 'Chrome 120 / Android 14', fecha: '2026-11-18 08:45:00' },
];

export default function Usuarios() {
  const { usuarios, crearUsuario, actualizarUsuario, eliminarUsuario, reactivarUsuario } = useUsuarios();

  const [tab, setTab] = useState('usuarios');
  const [busqueda, setBusqueda] = useState('');
  const [filtroRol, setFiltroRol] = useState('TODOS');
  const [modalForm, setModalForm] = useState(false);
  const [usuarioEditar, setUsuarioEditar] = useState(null);
  const [toast, setToast] = useState(null);

  const mostrarToast = (mensaje, tipo = 'success') => {
    setToast({ mensaje, tipo });
    setTimeout(() => setToast(null), 3000);
  };

  // Filtro de usuarios
  const filtrados = usuarios.filter((u) => {
    const coincideBusqueda =
      u.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      u.email.toLowerCase().includes(busqueda.toLowerCase());
    const coincideRol = filtroRol === 'TODOS' || u.rol === filtroRol;
    return coincideBusqueda && coincideRol;
  });

  const abrirNuevo = () => {
    setUsuarioEditar(null);
    setModalForm(true);
  };

  const abrirEditar = (usuario) => {
    setUsuarioEditar(usuario);
    setModalForm(true);
  };

  const handleGuardar = (datos, id = null) => {
    // Validar email duplicado al editar
    if (id) {
      const emailDuplicado = usuarios.some(
        (u) => u.id !== id && u.email.toLowerCase() === datos.email.toLowerCase()
      );
      if (emailDuplicado) {
        throw new Error('Ya existe otro usuario con ese correo.');
      }
      actualizarUsuario(id, datos);
      mostrarToast('Usuario actualizado');
    } else {
      crearUsuario(datos);
      mostrarToast('Usuario creado correctamente');
    }
    setModalForm(false);
  };

  const handleEliminar = (usuario) => {
    if (confirm(`¿Desactivar a ${usuario.nombre}? (eliminación lógica)`)) {
      eliminarUsuario(usuario.id);
      mostrarToast('Usuario desactivado');
    }
  };

  const handleReactivar = (usuario) => {
    if (confirm(`¿Reactivar a ${usuario.nombre}?`)) {
      reactivarUsuario(usuario.id);
      mostrarToast('Usuario reactivado');
    }
  };

  // Totales para las pestañas
  const totalAdmins = usuarios.filter((u) => u.rol === 'Administrador' && u.estado === 'Activo').length;
  const totalVendedores = usuarios.filter((u) => u.rol === 'Vendedor' && u.estado === 'Activo').length;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 sm:mb-6 gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-jkr-dark-900 dark:text-white">Usuarios</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {totalAdmins} administrador{totalAdmins !== 1 ? 'es' : ''} · {totalVendedores} vendedor{totalVendedores !== 1 ? 'es' : ''}
          </p>
        </div>
        {tab === 'usuarios' && (
          <button
            onClick={abrirNuevo}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-jkr-primary-600 hover:bg-jkr-primary-700 text-white rounded-lg font-medium"
          >
            <Plus className="w-5 h-5" /> Nuevo Usuario
          </button>
        )}
      </div>

      {/* Pestañas */}
      <div className="flex gap-1 mb-4 border-b border-gray-200 dark:border-jkr-dark-700">
        <button
          onClick={() => setTab('usuarios')}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition -mb-px ${
            tab === 'usuarios'
              ? 'border-jkr-primary-600 text-jkr-primary-600 dark:text-jkr-primary-400'
              : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-jkr-dark-900 dark:hover:text-white'
          }`}
        >
          <Users className="w-4 h-4" /> Usuarios
        </button>
        <button
          onClick={() => setTab('auditoria')}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition -mb-px ${
            tab === 'auditoria'
              ? 'border-jkr-primary-600 text-jkr-primary-600 dark:text-jkr-primary-400'
              : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-jkr-dark-900 dark:hover:text-white'
          }`}
        >
          <History className="w-4 h-4" /> Auditoría
        </button>
      </div>

      {/* ========== TAB USUARIOS ========== */}
      {tab === 'usuarios' && (
        <>
          {/* Filtros */}
          <div className="card p-3 sm:p-4 mb-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                <input
                  placeholder="Buscar por nombre o correo..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  className="input-field pl-9"
                />
              </div>
              <div className="flex gap-1 bg-gray-100 dark:bg-jkr-dark-900 rounded-lg p-1">
                {['TODOS', 'Administrador', 'Vendedor'].map((r) => (
                  <button
                    key={r}
                    onClick={() => setFiltroRol(r)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${
                      filtroRol === r
                        ? 'bg-white dark:bg-jkr-dark-700 text-jkr-primary-600 dark:text-jkr-primary-400 shadow-sm'
                        : 'text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    {r === 'TODOS' ? 'Todos' : r === 'Administrador' ? 'Admins' : 'Vendedores'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Lista */}
          <div className="card overflow-hidden">
            {/* Móvil */}
            <div className="block md:hidden divide-y divide-gray-200 dark:divide-jkr-dark-700">
              {filtrados.map((u) => (
                <div key={u.id} className={`p-4 ${u.estado === 'Inactivo' ? 'opacity-60' : ''}`}>
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0 ${
                        u.rol === 'Administrador' ? 'bg-jkr-primary-600' : 'bg-jkr-accent-600'
                      }`}>
                        {u.nombre.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-jkr-dark-900 dark:text-white truncate">{u.nombre}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{u.email}</p>
                        <div className="flex gap-2 mt-1 flex-wrap">
                          <span className={u.rol === 'Administrador' ? 'badge-info' : 'badge-success'}>
                            {u.rol}
                          </span>
                          <span className={u.estado === 'Activo' ? 'badge-success' : 'badge-danger'}>
                            {u.estado}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={() => abrirEditar(u)}
                      className="flex-1 flex items-center justify-center gap-1 py-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-300 rounded-lg text-sm font-medium"
                    >
                      <Pencil className="w-4 h-4" /> Editar
                    </button>
                    {u.estado === 'Activo' ? (
                      <button
                        onClick={() => handleEliminar(u)}
                        className="flex-1 flex items-center justify-center gap-1 py-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-300 rounded-lg text-sm font-medium"
                      >
                        <UserX className="w-4 h-4" /> Desactivar
                      </button>
                    ) : (
                      <button
                        onClick={() => handleReactivar(u)}
                        className="flex-1 flex items-center justify-center gap-1 py-2 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-300 rounded-lg text-sm font-medium"
                      >
                        <UserCheck className="w-4 h-4" /> Reactivar
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {filtrados.length === 0 && (
                <p className="text-center py-8 text-gray-400 text-sm">Sin usuarios</p>
              )}
            </div>

            {/* Escritorio */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-jkr-dark-900/50 text-gray-600 dark:text-gray-300">
                  <tr>
                    <th className="text-left px-4 py-3">Usuario</th>
                    <th className="text-left px-4 py-3">Correo</th>
                    <th className="text-left px-4 py-3">Rol</th>
                    <th className="text-left px-4 py-3">Estado</th>
                    <th className="text-left px-4 py-3">Creado</th>
                    <th className="text-center px-4 py-3">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filtrados.map((u) => (
                    <tr key={u.id} className={`border-t border-gray-200 dark:border-jkr-dark-700 hover:bg-gray-50 dark:hover:bg-jkr-dark-700/50 ${u.estado === 'Inactivo' ? 'opacity-60' : ''}`}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 ${
                            u.rol === 'Administrador' ? 'bg-jkr-primary-600' : 'bg-jkr-accent-600'
                          }`}>
                            {u.nombre.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-medium text-jkr-dark-900 dark:text-white">{u.nombre}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{u.email}</td>
                      <td className="px-4 py-3">
                        <span className={u.rol === 'Administrador' ? 'badge-info' : 'badge-success'}>
                          {u.rol}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={u.estado === 'Activo' ? 'badge-success' : 'badge-danger'}>
                          {u.estado}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500 dark:text-gray-400">
                        {new Date(u.fechaCreacion).toLocaleDateString('es-ES')}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1 justify-center">
                          <button
                            onClick={() => abrirEditar(u)}
                            className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg"
                            title="Editar"
                          >
                            <Pencil className="w-5 h-5" />
                          </button>
                          {u.estado === 'Activo' ? (
                            <button
                              onClick={() => handleEliminar(u)}
                              className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                              title="Desactivar"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          ) : (
                            <button
                              onClick={() => handleReactivar(u)}
                              className="p-2 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg"
                              title="Reactivar"
                            >
                              <UserCheck className="w-5 h-5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filtrados.length === 0 && (
                    <tr>
                      <td colSpan="6" className="text-center py-8 text-gray-400">Sin usuarios</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ========== TAB AUDITORÍA ========== */}
      {tab === 'auditoria' && (
        <div className="card overflow-hidden">
          <div className="p-4 border-b border-gray-200 dark:border-jkr-dark-700">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Registro de accesos al sistema (usuario, IP, evento, navegador, fecha).
            </p>
          </div>

          {/* Móvil */}
          <div className="block md:hidden divide-y divide-gray-200 dark:divide-jkr-dark-700">
            {logsMock.map((l) => (
              <div key={l.id} className="p-4">
                <div className="flex justify-between items-start gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    {l.evento === 'INGRESO' ? (
                      <LogIn className="w-4 h-4 text-jkr-accent-600" />
                    ) : (
                      <LogOut className="w-4 h-4 text-orange-500" />
                    )}
                    <span className="font-semibold text-sm text-jkr-dark-900 dark:text-white">{l.usuario}</span>
                  </div>
                  <span className={l.evento === 'INGRESO' ? 'badge-success' : 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 px-2 py-0.5 rounded text-xs font-medium'}>
                    {l.evento}
                  </span>
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                  <p><span className="text-gray-500 dark:text-gray-500">IP:</span> {l.ip}</p>
                  <p><span className="text-gray-500 dark:text-gray-500">Navegador:</span> {l.browser}</p>
                  <p><span className="text-gray-500 dark:text-gray-500">Fecha:</span> {l.fecha}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Escritorio */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-jkr-dark-900/50 text-gray-600 dark:text-gray-300">
                <tr>
                  <th className="text-left px-4 py-3">Usuario</th>
                  <th className="text-left px-4 py-3">Evento</th>
                  <th className="text-left px-4 py-3">IP</th>
                  <th className="text-left px-4 py-3">Navegador</th>
                  <th className="text-left px-4 py-3">Fecha y hora</th>
                </tr>
              </thead>
              <tbody>
                {logsMock.map((l) => (
                  <tr key={l.id} className="border-t border-gray-200 dark:border-jkr-dark-700 hover:bg-gray-50 dark:hover:bg-jkr-dark-700/50">
                    <td className="px-4 py-3 font-medium text-jkr-dark-900 dark:text-white">{l.usuario}</td>
                    <td className="px-4 py-3">
                      {l.evento === 'INGRESO' ? (
                        <span className="badge-success flex items-center gap-1 w-fit">
                          <LogIn className="w-3 h-3" /> {l.evento}
                        </span>
                      ) : (
                        <span className="bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 px-2 py-0.5 rounded text-xs font-medium flex items-center gap-1 w-fit">
                          <LogOut className="w-3 h-3" /> {l.evento}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-700 dark:text-gray-300">{l.ip}</td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{l.browser}</td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{l.fecha}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal crear/editar */}
      <UsuarioFormModal
        abierto={modalForm}
        onCerrar={() => setModalForm(false)}
        onGuardar={handleGuardar}
        usuarioEditar={usuarioEditar}
      />

      {/* Toast */}
      {toast && (
        <div className={`fixed top-20 right-4 z-50 px-4 py-3 rounded-lg shadow-lg text-white ${
          toast.tipo === 'error' ? 'bg-red-600' : 'bg-jkr-accent-600'
        }`}>
          {toast.mensaje}
        </div>
      )}
    </div>
  );
}