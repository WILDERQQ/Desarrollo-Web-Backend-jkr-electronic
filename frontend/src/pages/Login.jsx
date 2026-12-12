// src/pages/Login.jsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, Lock, Mail, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [captcha, setCaptcha] = useState(false);
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [intentos, setIntentos] = useState(0);
  const [bloqueado, setBloqueado] = useState(false);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (bloqueado) return;
    if (!captcha) {
      setError('Por favor marca el CAPTCHA');
      return;
    }
    setError('');
    setCargando(true);

    try {
      await login(email, password);
      navigate('/dashboard');
    } catch {
      // ✅ Sin variable 'err' sin usar
      const nuevosIntentos = intentos + 1;
      setIntentos(nuevosIntentos);
      if (nuevosIntentos >= 3) {
        setBloqueado(true);
        setError('Cuenta bloqueada por 30 segundos.');
        setTimeout(() => {
          setBloqueado(false);
          setIntentos(0);
          setError('');
        }, 30000);
      } else {
        setError(`Credenciales incorrectas. Intento ${nuevosIntentos} de 3.`);
      }
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-jkr-dark-50 dark:bg-jkr-dark-900 p-3 sm:p-4">
      <div className="bg-white dark:bg-jkr-dark-800 rounded-2xl shadow-2xl p-6 sm:p-8 w-full max-w-md border border-transparent dark:border-jkr-dark-700">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-jkr-primary-500 to-jkr-primary-700 rounded-full mb-3 shadow-md">
            <ShieldCheck className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-jkr-dark-900 dark:text-white">JKR Electronic</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Sistema de Inventario</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">Correo</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={bloqueado || cargando}
                className="input-field pl-10"
                placeholder="admin@jkr.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">Contraseña</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type={mostrarPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={bloqueado || cargando}
                className="input-field pl-10 pr-10"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setMostrarPassword(!mostrarPassword)}
                className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                {mostrarPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div
            className="flex items-center gap-3 p-3 border-2 border-gray-300 dark:border-jkr-dark-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-jkr-dark-700"
            onClick={() => !bloqueado && setCaptcha(!captcha)}
          >
            <div className={`w-6 h-6 border-2 rounded flex items-center justify-center ${
              captcha ? 'bg-jkr-accent-500 border-jkr-accent-500' : 'border-gray-400'
            }`}>
              {captcha && <span className="text-white text-sm font-bold">✓</span>}
            </div>
            <span className="text-sm text-gray-700 dark:text-gray-300">No soy un robot</span>
            <span className="ml-auto text-xs text-gray-400">reCAPTCHA</span>
          </div>

          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-300 dark:border-red-700 text-red-700 dark:text-red-300 text-sm rounded-lg p-3">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={bloqueado || cargando}
            className="w-full bg-jkr-primary-600 text-white py-2.5 rounded-lg font-medium hover:bg-jkr-primary-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {cargando ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Ingresando...
              </>
            ) : bloqueado ? (
              'Cuenta bloqueada...'
            ) : (
              'Iniciar Sesión'
            )}
          </button>
        </form>

        <div className="mt-4 text-center">
          <Link to="/recuperar" className="text-sm text-gray-500 dark:text-gray-400 hover:underline">
            ¿Olvidaste tu contraseña?
          </Link>
        </div>

        <div className="mt-6 pt-4 border-t border-gray-200 dark:border-jkr-dark-700">
          <p className="text-xs text-center text-gray-500 dark:text-gray-400 mb-2">Credenciales de prueba:</p>
          <div className="text-xs text-center space-y-1">
            <p className="text-jkr-primary-600 dark:text-jkr-primary-400">
              👤 Admin: <code className="font-mono">admin@jkr.com</code> / <code className="font-mono">Admin123!</code>
            </p>
            <p className="text-jkr-accent-600 dark:text-jkr-accent-400">
              👤 Vendedor: <code className="font-mono">maria@jkr.com</code> / <code className="font-mono">Vendedor123!</code>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}