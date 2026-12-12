import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import PasswordStrength from '../components/PasswordStrength';

export default function Register() {
  const [form, setForm] = useState({ nombre: '', email: '', password: '', confirmar: '' });
  const [captcha, setCaptcha] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.password !== form.confirmar) return alert('Las contraseñas no coinciden');
    if (!captcha) return alert('Marca el CAPTCHA');
    alert('Usuario registrado (simulación). En la siguiente fase se guardará en la BD.');
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-jkr-dark-50 dark:bg-jkr-dark-900 p-3 sm:p-4">
      <div className="bg-white dark:bg-jkr-dark-800 rounded-2xl shadow-2xl p-6 sm:p-8 w-full max-w-md border border-transparent dark:border-jkr-dark-700">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-jkr-accent rounded-full mb-3">
            <UserPlus className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-jkr-dark-900 dark:text-white">Crear Cuenta</h1>
          <p className="text-gray-500 text-sm">JKR Electronic</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-50 mb-1">Nombre completo</label>
            <input
              name="nombre"
              type="text"
              value={form.nombre}
              onChange={handleChange}
              required
              className="input-field pl-10"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-50 mb-1">Correo</label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
              className="input-field pl-10"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-50 mb-1">Contraseña</label>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              required
              className="input-field pl-10"
            />
            <PasswordStrength password={form.password} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-50 mb-1">Confirmar contraseña</label>
            <input
              name="confirmar"
              type="password"
              value={form.confirmar}
              onChange={handleChange}
              required
              className="input-field pl-10"
            />
          </div>

          <div
            className="flex items-center gap-3 p-3 border-2 border-gray-300 rounded-lg cursor-pointer hover:bg-orange-500"
            onClick={() => setCaptcha(!captcha)}
          >
            <div className={`w-6 h-6 border-2 rounded flex items-center justify-center ${captcha ? 'bg-jkr-accent border-jkr-accent' : 'border-gray-400'}`}>
              {captcha && <span className="text-white text-sm">✓</span>}
            </div>
            <span className="text-sm text-gray-200">No soy un robot</span>
            <span className="ml-auto text-xs text-gray-400">reCAPTCHA</span>
          </div>

          <button type="submit" className="w-full bg-blue-800 text-white py-2 rounded-lg font-medium hover:bg-orange-500 transition">
            Registrarse
          </button>
        </form>

        <Link to="/login" className="mt-4 text-sm text-jkr-primary hover:underline block text-center">
          ¿Ya tienes cuenta? Inicia sesión
        </Link>
      </div>
    </div>
  );
}