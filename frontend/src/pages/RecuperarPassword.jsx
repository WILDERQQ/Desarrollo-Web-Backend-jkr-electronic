import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, KeyRound, Lock, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { authService } from '../api/authService';
import PasswordStrength from '../components/PasswordStrength';

export default function RecuperarPassword() {
  const navigate = useNavigate();
  const [paso, setPaso] = useState(1);
  const [email, setEmail] = useState('');
  const [codigoGenerado, setCodigoGenerado] = useState('');
  const [codigoIngresado, setCodigoIngresado] = useState('');
  const [nuevaPassword, setNuevaPassword] = useState('');
  const [confirmarPassword, setConfirmarPassword] = useState('');
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [error, setError] = useState('');
  const [exito, setExito] = useState(false);
  const [cargando, setCargando] = useState(false);

  const handleSolicitar = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);
    try {
      const data = await authService.solicitarRecuperacion(email);
      setCodigoGenerado(data.codigo);
      setPaso(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al solicitar recuperación');
    } finally {
      setCargando(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError('');

    // 👇 Validaciones de contraseña
    if (nuevaPassword.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (nuevaPassword !== confirmarPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    // 👇 Validar fuerza (opcional: exigir al menos "Intermedia")
    if (!esPasswordSegura(nuevaPassword)) {
      setError('La contraseña es demasiado débil. Usa mayúsculas, números y símbolos.');
      return;
    }

    setCargando(true);
    try {
      await authService.resetPassword(email, codigoIngresado, nuevaPassword);
      setExito(true);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al restablecer contraseña');
    } finally {
      setCargando(false);
    }
  };

  if (exito) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-jkr-dark-50 dark:bg-jkr-dark-900 p-4">
        <div className="bg-white dark:bg-jkr-dark-800 rounded-2xl shadow-2xl p-8 w-full max-w-md text-center">
          <CheckCircle2 className="w-16 h-16 text-jkr-accent-600 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-jkr-dark-900 dark:text-white mb-2">
            ¡Contraseña actualizada!
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Redirigiendo al inicio de sesión...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-jkr-dark-50 dark:bg-jkr-dark-900 p-4">
      <div className="bg-white dark:bg-jkr-dark-800 rounded-2xl shadow-2xl p-6 sm:p-8 w-full max-w-md">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-jkr-warning rounded-full mb-3">
            <KeyRound className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-jkr-dark-900 dark:text-white">
            Recuperar Contraseña
          </h1>
        </div>

        {paso === 1 && (
          <form onSubmit={handleSolicitar} className="space-y-4">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Ingresa tu correo y te mostraremos un código para recuperar tu contraseña.
            </p>
            <div className="relative">
              <Mail className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="input-field pl-10"
                placeholder="tu@correo.com"
              />
            </div>
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 text-red-700 text-sm p-3 rounded-lg">
                {error}
              </div>
            )}
            <button
              type="submit"
              disabled={cargando}
              className="w-full bg-jkr-primary-600 hover:bg-jkr-primary-700 text-white py-2.5 rounded-lg font-medium disabled:opacity-50"
            >
              {cargando ? 'Generando código...' : 'Solicitar código'}
            </button>
          </form>
        )}

        {paso === 2 && (
          <>
            <div className="bg-jkr-accent-50 dark:bg-jkr-accent-900/20 border-2 border-jkr-accent-500 rounded-lg p-4 mb-4 text-center">
              <p className="text-xs text-jkr-accent-700 dark:text-jkr-accent-300 mb-1">
                Tu código de recuperación es:
              </p>
              <p className="text-2xl font-bold font-mono text-jkr-accent-700 dark:text-jkr-accent-300 tracking-widest">
                {codigoGenerado}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                Válido por 15 minutos. Cópialo y úsalo abajo.
              </p>
            </div>

            <form onSubmit={handleReset} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">
                  Código de recuperación
                </label>
                <div className="relative">
                  <KeyRound className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={codigoIngresado}
                    onChange={(e) => setCodigoIngresado(e.target.value.toUpperCase())}
                    required
                    className="input-field pl-10 font-mono uppercase"
                    placeholder="A3F9B2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">
                  Nueva contraseña
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <input
                    type={mostrarPassword ? 'text' : 'password'}
                    value={nuevaPassword}
                    onChange={(e) => setNuevaPassword(e.target.value)}
                    required
                    minLength={6}
                    className="input-field pl-10 pr-10"
                    placeholder="Mínimo 6 caracteres"
                  />
                  <button
                    type="button"
                    onClick={() => setMostrarPassword(!mostrarPassword)}
                    className="absolute right-3 top-3 text-gray-400"
                  >
                    {mostrarPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {/* 👇 Indicador de fuerza */}
                <PasswordStrength password={nuevaPassword} />
              </div>

              <div>
                <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">
                  Confirmar nueva contraseña
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <input
                    type="password"
                    value={confirmarPassword}
                    onChange={(e) => setConfirmarPassword(e.target.value)}
                    required
                    className="input-field pl-10"
                    placeholder="Repite la contraseña"
                  />
                </div>
                {confirmarPassword && nuevaPassword !== confirmarPassword && (
                  <p className="text-xs text-red-500 mt-1">Las contraseñas no coinciden</p>
                )}
              </div>

              {error && (
                <div className="bg-red-50 dark:bg-red-900/20 text-red-700 text-sm p-3 rounded-lg">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={cargando}
                className="w-full bg-jkr-accent-600 hover:bg-jkr-accent-700 text-white py-2.5 rounded-lg font-medium disabled:opacity-50"
              >
                {cargando ? 'Actualizando...' : 'Cambiar contraseña'}
              </button>
            </form>
          </>
        )}

        <Link to="/login" className="mt-4 text-sm text-jkr-primary-600 hover:underline block text-center">
          ← Volver al login
        </Link>
      </div>
    </div>
  );
}

// 👇 Función auxiliar: valida que la contraseña sea al menos "Intermedia"
function esPasswordSegura(pwd) {
  let puntos = 0;
  if (pwd.length >= 6) puntos++;
  if (pwd.length >= 10) puntos++;
  if (/[A-Z]/.test(pwd)) puntos++;
  if (/[0-9]/.test(pwd)) puntos++;
  if (/[^A-Za-z0-9]/.test(pwd)) puntos++;
  return puntos >= 3; // Intermedia o Fuerte
}