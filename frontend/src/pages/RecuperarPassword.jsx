import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';

export default function RecuperarPassword() {
  const [email, setEmail] = useState('');
  const [enviado, setEnviado] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setEnviado(true);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-jkr-dark-50 dark:bg-jkr-dark-900 p-3 sm:p-4">
      <div className="bg-white dark:bg-jkr-dark-800 rounded-2xl shadow-2xl p-6 sm:p-8 w-full max-w-md border border-transparent dark:border-jkr-dark-700">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-jkr-warning rounded-full mb-3">
            <Mail className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-jkr-dark-900 dark:text-white">Recuperar Contraseña</h1>
        </div>

        {enviado ? (
          <div className="bg-green-50 border border-green-300 rounded-lg p-4 text-sm text-green-800">
            ✅ Si el correo existe, recibirás un enlace para restablecer tu contraseña. (Simulación)
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-sm text-gray-50">Ingresa tu correo y te enviaremos un enlace.</p>
            <div className="relative">
              <Mail className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="tu@correo.com"
              className="input-field pl-10"
              />
            </div>
            
            <button type="submit" className="w-full bg-blue-800 text-white py-2 rounded-lg font-medium hover:bg-orange-500">
              Enviar enlace
            </button>
          </form>
        )}

        <Link to="/login" className="mt-4 text-sm text-jkr-primary hover:underline block text-center">
          ← Volver al login
        </Link>
      </div>
    </div>
  );
}