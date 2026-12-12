// src/components/UsuarioFormModal.jsx
import { useState, useEffect } from 'react';
import { X, Eye, EyeOff, UserPlus, UserCog } from 'lucide-react';
import PasswordStrength from './PasswordStrength';

export default function UsuarioFormModal({ abierto, onCerrar, onGuardar, usuarioEditar }) {
  const esEdicion = Boolean(usuarioEditar);

  const [form, setForm] = useState({
    nombre: '',
    email: '',
    password: '',
    confirmar: '',
    rol: 'Vendedor',
  });
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (abierto) {
      if (usuarioEditar) {
        setForm({
          nombre: usuarioEditar.nombre,
          email: usuarioEditar.email,
          password: '',
          confirmar: '',
          rol: usuarioEditar.rol,
        });
      } else {
        setForm({
          nombre: '',
          email: '',
          password: '',
          confirmar: '',
          rol: 'Vendedor',
        });
      }
      setError('');
    }
  }, [abierto, usuarioEditar]);

  if (!abierto) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!esEdicion) {
      if (form.password.length < 6) {
        setError('La contraseña debe tener al menos 6 caracteres.');
        return;
      }
      if (form.password !== form.confirmar) {
        setError('Las contraseñas no coinciden.');
        return;
      }
    }

    try {
      if (esEdicion) {
        // ✅ CORREGIDO: pasar los datos primero, el id como segundo argumento
        onGuardar(
          {
            nombre: form.nombre,
            email: form.email,
            rol: form.rol,
          },
          usuarioEditar.id
        );
      } else {
        onGuardar({
          nombre: form.nombre,
          email: form.email,
          password: form.password,
          rol: form.rol,
        });
      }
      onCerrar();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4 z-50">
      <div className="bg-white dark:bg-jkr-dark-800 rounded-t-2xl sm:rounded-xl w-full sm:max-w-md max-h-[95vh] overflow-y-auto">
        <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-jkr-dark-700 sticky top-0 bg-white dark:bg-jkr-dark-800 z-10">
          <div className="flex items-center gap-2">
            {esEdicion ? (
              <UserCog className="w-5 h-5 text-jkr-primary-600" />
            ) : (
              <UserPlus className="w-5 h-5 text-jkr-accent-600" />
            )}
            <h2 className="text-lg font-bold text-jkr-dark-900 dark:text-white">
              {esEdicion ? 'Editar Usuario' : 'Nuevo Usuario'}
            </h2>
          </div>
          <button onClick={onCerrar} className="p-1 hover:bg-gray-100 dark:hover:bg-jkr-dark-700 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">
              Nombre completo <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              required
              className="input-field"
              placeholder="Ej: Juan Pérez"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">
              Correo electrónico <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
              className="input-field"
              placeholder="usuario@jkr.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">
              Rol <span className="text-red-500">*</span>
            </label>
            <select
              value={form.rol}
              onChange={(e) => setForm({ ...form, rol: e.target.value })}
              className="input-field"
            >
              <option value="Vendedor">Vendedor</option>
              <option value="Administrador">Administrador</option>
            </select>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Los vendedores solo pueden vender y ver productos.
            </p>
          </div>

          {!esEdicion && (
            <>
              <div>
                <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">
                  Contraseña <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={mostrarPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required
                    className="input-field pr-10"
                    placeholder="Mínimo 6 caracteres"
                  />
                  <button
                    type="button"
                    onClick={() => setMostrarPassword(!mostrarPassword)}
                    className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    {mostrarPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                <PasswordStrength password={form.password} />
              </div>

              <div>
                <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">
                  Confirmar contraseña <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  value={form.confirmar}
                  onChange={(e) => setForm({ ...form, confirmar: e.target.value })}
                  required
                  className="input-field"
                  placeholder="Repite la contraseña"
                />
                {form.confirmar && form.password !== form.confirmar && (
                  <p className="text-xs text-red-500 mt-1">Las contraseñas no coinciden</p>
                )}
              </div>
            </>
          )}

          {esEdicion && (
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-3 text-xs text-blue-800 dark:text-blue-300">
              Para cambiar la contraseña, contacta al administrador del sistema.
            </div>
          )}

          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-300 dark:border-red-700 text-red-700 dark:text-red-300 text-sm rounded-lg p-3">
              {error}
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onCerrar}
              className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-jkr-dark-600 rounded-lg text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-50 dark:hover:bg-jkr-dark-700"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 bg-jkr-primary-600 hover:bg-jkr-primary-700 text-white px-4 py-2.5 rounded-lg font-medium"
            >
              {esEdicion ? 'Guardar cambios' : 'Crear usuario'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}