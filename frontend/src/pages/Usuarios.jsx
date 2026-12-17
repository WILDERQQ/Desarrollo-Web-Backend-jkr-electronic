// src/pages/Usuarios.jsx
import { useState, useEffect, useCallback } from 'react';
import {
  Plus, Pencil, Trash2, Search, Users, History, LogIn, LogOut,
  UserCheck, UserX
} from 'lucide-react';
import { usuariosService } from '../api/usuariosService';
import UsuarioFormModal from '../components/UsuarioFormModal';
import api from '../api/cliente';

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [logs, setLogs] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [tab, setTab] = useState('usuarios');
  const [busqueda, setBusqueda] = useState('');
  const [filtroRol, setFiltroRol] = useState('TODOS');
  const [modalForm, setModalForm] = useState(false);
  const [usuarioEditar, setUsuarioEditar] = useState(null);
  const [toast, setToast] = useState(null);

  const cargarUsuarios = useCallback(async () => {
    try {
      setCargando(true);
      const data = await usuariosService.listar();
      setUsuarios(data);
    } catch {
      // silencioso
    } finally {
      setCargando(false);
    }
  }, []);

  const cargarLogs = useCallback(async () => {
    try {
      const { data } = await api.get('/auditoria');
      setLogs(data);
    } catch {
      // silencioso
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    cargarUsuarios();
  }, [cargarUsuarios]);

  useEffect(() => {
    if (tab === 'auditoria') {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      cargarLogs();
    }
  }, [cargarLogs, tab]);

  const mostrarToast = (mensaje, tipo = 'success') => {
    setToast({ mensaje, tipo });
    setTimeout(() => setToast(null), 3000);
  };

  const filtrados = usuarios.filter((u) => {
    const coincideBusqueda =
      u.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      u.email.toLowerCase().includes(busqueda.toLowerCase());
    const coincideRol = filtroRol === 'TODOS' || u.rol === filtroRol;
    return coincideBusqueda && coincideRol;
  });

  const abrirNuevo = () => { setUsuarioEditar(null); setModalForm(true); };
  const abrirEditar = (usuario) => { setUsuarioEditar(usuario); setModalForm(true); };

  const handleGuardar = async (datos, id = null) => {
    try {
      if (id) {
        await usuariosService.actualizar(id, datos);
        mostrarToast('Usuario actualizado');
      } else {
        await usuariosService.crear(datos);
        mostrarToast('Usuario creado');
      }
      await cargarUsuarios();
      setModalForm(false);
    } catch (err) {
      mostrarToast(err.response?.data?.message || 'Error', 'error');
      throw err;
    }
  };

  const handleEliminar = async (usuario) => {
    if (!confirm(`¿Desactivar a ${usuario.nombre}?`)) return;
    try {
      await usuariosService.eliminar(usuario.id);
      await cargarUsuarios();
      mostrarToast('Usuario desactivado');
    } catch {
      mostrarToast('Error al desactivar', 'error');
    }
  };

  const handleReactivar = async (usuario) => {
    if (!confirm(`¿Reactivar a ${usuario.nombre}?`)) return;
    try {
      await usuariosService.reactivar(usuario.id);
      await cargarUsuarios();
      mostrarToast('Usuario reactivado');
    } catch {
      mostrarToast('Error al reactivar', 'error');
    }
  };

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
          <button onClick={abrirNuevo}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-jkr-primary-600 hover:bg-jkr-primary-700 text-white rounded-lg font-medium">
            <Plus className="w-5 h-5" /> Nuevo Usuario
          </button>
        )}
      </div>

      <div className="flex gap-1 mb-4 border-b border-gray-200 dark:border-jkr-dark-700">
        <button onClick={() => setTab('usuarios')}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition -mb-px ${
            tab === 'usuarios'
              ? 'border-jkr-primary-600 text-jkr-primary-600 dark:text-jkr-primary-400'
              : 'border-transparent text-gray-500 dark:text-gray-400'
          }`}>
          <Users className="w-4 h-4" /> Usuarios
        </button>
        <button onClick={() => setTab('auditoria')}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition -mb-px ${
            tab === 'auditoria'
              ? 'border-jkr-primary-600 text-jkr-primary-600 dark:text-jkr-primary-400'
              : 'border-transparent text-gray-500 dark:text-gray-400'
          }`}>
          <History className="w-4 h-4" /> Auditoría
        </button>
      </div>

      {/* TAB USUARIOS */}
      {tab === 'usuarios' && (
        <>
          <div className="card p-3 sm:p-4 mb-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                <input placeholder="Buscar por nombre o correo..." value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)} className="input-field pl-9" />
              </div>
              <div className="flex gap-1 bg-gray-100 dark:bg-jkr-dark-900 rounded-lg p-1">
                {['TODOS', 'Administrador', 'Vendedor'].map((r) => (
                  <button key={r} onClick={() => setFiltroRol(r)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${
                      filtroRol === r
                        ? 'bg-white dark:bg-jkr-dark-700 text-jkr-primary-600 dark:text-jkr-primary-400 shadow-sm'
                        : 'text-gray-600 dark:text-gray-400'
                    }`}>
                    {r === 'TODOS' ? 'Todos' : r === 'Administrador' ? 'Admins' : 'Vendedores'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {cargando ? (
            <div className="p-12 text-center text-gray-400">Cargando usuarios...</div>
          ) : (
            <div className="card overflow-hidden">
              <div className="block md:hidden divide-y divide-gray-200 dark:divide-jkr-dark-700">
                {filtrados.map((u) => (
                  <div key={u.id} className={`p-4 ${u.estado === 'Inactivo' ? 'opacity-60' : ''}`}>
                    <div className="flex items-center gap-3 mb-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0 ${
                        u.rol === 'Administrador' ? 'bg-jkr-primary-600' : 'bg-jkr-accent-600'
                      }`}>
                        {u.nombre.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-jkr-dark-900 dark:text-white truncate">{u.nombre}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{u.email}</p>
                      </div>
                    </div>
                    <div className="flex gap-2 flex-wrap mb-3">
                      <span className={u.rol === 'Administrador' ? 'badge-info' : 'badge-success'}>{u.rol}</span>
                      <span className={u.estado === 'Activo' ? 'badge-success' : 'badge-danger'}>{u.estado}</span>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => abrirEditar(u)}
                        className="flex-1 flex items-center justify-center gap-1 py-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-300 rounded-lg text-sm font-medium">
                        <Pencil className="w-4 h-4" /> Editar
                      </button>
                      {u.estado === 'Activo' ? (
                        <button onClick={() => handleEliminar(u)}
                          className="flex-1 flex items-center justify-center gap-1 py-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-300 rounded-lg text-sm font-medium">
                          <UserX className="w-4 h-4" /> Desactivar
                        </button>
                      ) : (
                        <button onClick={() => handleReactivar(u)}
                          className="flex-1 flex items-center justify-center gap-1 py-2 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-300 rounded-lg text-sm font-medium">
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

              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-jkr-accent-200 dark:bg-jkr-dark-900/50 text-gray-600 dark:text-gray-300">
                    <tr>
                      <th className="text-left px-4 py-3">Usuario</th>
                      <th className="text-left px-4 py-3">Correo</th>
                      <th className="text-left px-4 py-3">Rol</th>
                      <th className="text-left px-4 py-3">Estado</th>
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
                          <span className={u.rol === 'Administrador' ? 'badge-info' : 'badge-success'}>{u.rol}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={u.estado === 'Activo' ? 'badge-success' : 'badge-danger'}>{u.estado}</span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1 justify-center">
                            <button onClick={() => abrirEditar(u)}
                              className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg">
                              <Pencil className="w-5 h-5" />
                            </button>
                            {u.estado === 'Activo' ? (
                              <button onClick={() => handleEliminar(u)}
                                className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg">
                                <Trash2 className="w-5 h-5" />
                              </button>
                            ) : (
                              <button onClick={() => handleReactivar(u)}
                                className="p-2 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg">
                                <UserCheck className="w-5 h-5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* TAB AUDITORÍA */}
      {tab === 'auditoria' && (
        <div className="card overflow-hidden">
          <div className="p-4 border-b border-gray-200 dark:border-jkr-dark-700">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Registro de accesos al sistema.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-jkr-primary-300 dark:bg-jkr-dark-900/50 text-gray-600 dark:text-gray-300">
                <tr>
                  <th className="text-left px-4 py-3">Usuario</th>
                  <th className="text-left px-4 py-3">Evento</th>
                  <th className="text-left px-4 py-3">IP</th>
                  <th className="text-left px-4 py-3">Navegador</th>
                  <th className="text-left px-4 py-3">Fecha y hora</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((l) => (
                  <tr key={l.id} className="border-t border-gray-200 dark:border-jkr-dark-700">
                    <td className="px-4 py-3 font-medium text-jkr-dark-900 dark:text-white">{l.usuarioNombre}</td>
                    <td className="px-4 py-3">
                      {l.evento === 'INGRESO' ? (
                        <span className="badge-success flex items-center gap-1 w-fit">
                          <LogIn className="w-3 h-3" /> {l.evento}
                        </span>
                      ) : l.evento === 'SALIDA' ? (
                        <span className="bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 px-2 py-0.5 rounded text-xs font-medium flex items-center gap-1 w-fit">
                          <LogOut className="w-3 h-3" /> {l.evento}
                        </span>
                      ) : (
                        <span className="bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300 px-2 py-0.5 rounded text-xs font-medium w-fit">
                          {l.evento}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-700 dark:text-gray-300">{l.ip || '—'}</td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300 text-xs">{l.browser || '—'}</td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300 text-xs">
                      {new Date(l.fecha).toLocaleString('es-ES')}
                    </td>
                  </tr>
                ))}
                {logs.length === 0 && (
                  <tr>
                    <td colSpan="5" className="text-center py-8 text-gray-400">Sin registros de auditoría</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <UsuarioFormModal
        abierto={modalForm}
        onCerrar={() => setModalForm(false)}
        onGuardar={handleGuardar}
        usuarioEditar={usuarioEditar}
      />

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