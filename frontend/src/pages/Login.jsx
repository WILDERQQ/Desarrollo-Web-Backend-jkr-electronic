// src/pages/Login.jsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, Lock, Mail, Eye, EyeOff, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCaptcha } from '../hooks/useCaptcha';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [intentos, setIntentos] = useState(0);
  const [bloqueado, setBloqueado] = useState(false);
  const [error, setError] = useState('');
  const [cargandoLogin, setCargandoLogin] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const { captcha, captchaTexto, setCaptchaTexto, cargando: cargandoCaptcha, cargar } = useCaptcha();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (bloqueado) return;
    setError('');
    setCargandoLogin(true);

    try {
      await login(email, password, captcha.id, captchaTexto);
      navigate('/dashboard');
    } catch (err) {
      const status = err.response?.status;
      const backendMsg = err.response?.data?.message;

      if (!err.response) {
        setError('❌ No se pudo conectar con el servidor.');
      } else if (status === 400) {
        setError(`❌ ${backendMsg || 'CAPTCHA inválido o expirado. Intenta de nuevo.'}`);
        cargar();
      } else if (status === 401) {
        const nuevos = intentos + 1;
        setIntentos(nuevos);
        if (nuevos >= 3) {
          setBloqueado(true);
          setError('🔒 Cuenta bloqueada por 3 intentos fallidos. Intenta en 1 minuto.');
          setTimeout(() => {
            setBloqueado(false);
            setIntentos(0);
            setError('');
          }, 60000);
        } else {
          setError(`❌ Correo o contraseña incorrectos. Intento ${nuevos} de 3.`);
        }
        cargar();
      } else if (status === 403) {
        // 👇 Resetear intentos para que no se muestre el contador
        setIntentos(0);
        setBloqueado(true);
        setError(`🔒 ${backendMsg || 'Cuenta bloqueada. Intenta más tarde.'}`);
        setTimeout(() => {
          setBloqueado(false);
          setError('');
        }, 60000);
      } else {
        setError(`❌ Error del servidor: ${backendMsg || 'Intenta de nuevo.'}`);
      }
    } finally {
      setCargandoLogin(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-jkr-dark-50 dark:bg-jkr-dark-900 p-3 sm:p-4">
      <div className="bg-white dark:bg-jkr-dark-800 rounded-2xl shadow-2xl p-6 sm:p-8 w-full max-w-md">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-jkr-primary-500 to-jkr-primary-700 rounded-full mb-3">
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
                disabled={bloqueado || cargandoLogin}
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
                disabled={bloqueado || cargandoLogin}
                className="input-field pl-10 pr-10"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setMostrarPassword(!mostrarPassword)}
                className="absolute right-3 top-3 text-gray-400"
              >
                {mostrarPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">
              Escribe el texto de la imagen
            </label>
            <div className="flex gap-2 items-center">
              {captcha.image ? (
                <img src={captcha.image} alt="CAPTCHA" className="h-14 bg-white rounded border border-gray-300" />
              ) : (
                <div className="h-14 w-32 bg-gray-100 rounded animate-pulse" />
              )}
              <button
                type="button"
                onClick={cargar}
                disabled={cargandoCaptcha}
                className="p-2 text-jkr-primary-600 hover:bg-jkr-primary-50 rounded-lg disabled:opacity-50"
              >
                <RefreshCw className={`w-5 h-5 ${cargandoCaptcha ? 'animate-spin' : ''}`} />
              </button>
              <input
                type="text"
                value={captchaTexto}
                onChange={(e) => setCaptchaTexto(e.target.value)}
                required
                disabled={bloqueado || cargandoLogin}
                className="input-field flex-1"
                placeholder="Letras"
              />
            </div>
          </div>

          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-300 dark:border-red-700 text-red-700 dark:text-red-300 text-sm rounded-lg p-3">
              {error}
            </div>
          )}

          {/* 👇 Ocultar contador si está bloqueado */}
          {intentos > 0 && intentos < 3 && !bloqueado && (
            <p className="text-xs text-center text-gray-500 dark:text-gray-400 font-medium">
              Intentos fallidos: {intentos} de 3
            </p>
          )}

          <button
            type="submit"
            disabled={bloqueado || cargandoLogin || !captcha.id}
            className="w-full bg-jkr-primary-600 text-white py-2.5 rounded-lg font-medium hover:bg-jkr-primary-700 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {cargandoLogin ? 'Ingresando...' : bloqueado ? 'Cuenta bloqueada...' : 'Iniciar Sesión'}
          </button>
        </form>

        <div className="mt-4 text-center">
          <Link to="/recuperar" className="text-sm text-gray-500 hover:underline">
            ¿Olvidaste tu contraseña?
          </Link>
        </div>
      </div>
    </div>
  );
}