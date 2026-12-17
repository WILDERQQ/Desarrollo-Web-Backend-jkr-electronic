import { useState } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { ShieldCheck, Menu, X, LogOut, ChevronDown } from 'lucide-react';
import { obtenerMenu } from '../config/menuConfig';
import ThemeToggle from './ThemeToggle';
import { useAuth } from '../context/AuthContext';
import ChatAgent from './ChatAgent';

export default function DashboardLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { usuario, logout, esAdmin } = useAuth();
  const [sidebarAbierto, setSidebarAbierto] = useState(false);
  const [menuUsuario, setMenuUsuario] = useState(false);

  const menuGroups = obtenerMenu(usuario?.rol);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-jkr-dark-200 dark:bg-jkr-dark-900">
      {/* Overlay móvil */}
      {sidebarAbierto && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 md:hidden"
          onClick={() => setSidebarAbierto(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`
          fixed md:static inset-y-0 left-0 z-40 w-72 
          bg-white dark:bg-jkr-dark-800 
          border-r border-gray-200 dark:border-jkr-dark-700
          flex flex-col
          transform transition-transform duration-300
          ${sidebarAbierto ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        <div className="h-16 px-5 border-b border-gray-200 dark:border-jkr-dark-700 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-jkr-primary-500 to-jkr-primary-700 rounded-lg flex items-center justify-center shadow-md">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-base text-jkr-dark-900 dark:text-white leading-tight">
                JKR Electronic
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {esAdmin ? 'Administrador' : 'Vendedor'}
              </p>
            </div>
          </Link>
          <button
            onClick={() => setSidebarAbierto(false)}
            className="md:hidden p-1 hover:bg-gray-100 dark:hover:bg-jkr-dark-700 rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-6 overflow-y-auto">
          {menuGroups.map((grupo) => (
            <div key={grupo.titulo}>
              <p className="px-3 mb-2 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                {grupo.titulo}
              </p>
              <div className="space-y-1">
                {grupo.items.map(({ path, label, icon: Icon }) => {
                  const active = location.pathname === path;
                  return (
                    <Link
                      key={path}
                      to={path}
                      onClick={() => setSidebarAbierto(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors group ${
                        active
                          ? 'bg-jkr-primary-600 text-white shadow-sm'
                          : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-jkr-dark-700'
                      }`}
                    >
                      <Icon className={`w-5 h-5 flex-shrink-0 ${
                        active ? 'text-white' : 'text-gray-500 dark:text-gray-400 group-hover:text-jkr-primary-600 dark:group-hover:text-jkr-primary-400'
                      }`} />
                      <span className="text-sm font-medium">{label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-gray-200 dark:border-jkr-dark-700">
          <ThemeToggle variant="full" />
        </div>
      </aside>

      {/* CONTENIDO */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOPBAR */}
        <header className="h-16 bg-white dark:bg-jkr-dark-800 border-b border-gray-200 dark:border-jkr-dark-700
                           flex items-center justify-between px-4 sm:px-6 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarAbierto(true)}
              className="md:hidden p-1.5 hover:bg-gray-100 dark:hover:bg-jkr-dark-700 rounded"
            >
              <Menu className="w-6 h-6 text-gray-700 dark:text-gray-300" />
            </button>
            <div>
              <h1 className="text-sm sm:text-base font-semibold text-jkr-dark-900 dark:text-white">
                {obtenerTitulo(location.pathname)}
              </h1>
              <p className="text-xs text-gray-500 dark:text-gray-400 hidden sm:block">
                {new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="md:aspect-auto">
              <ThemeToggle />
            </div>

            <div className="relative">
              <button
                onClick={() => setMenuUsuario(!menuUsuario)}
                className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-jkr-dark-700"
              >
                <div className="w-8 h-8 bg-jkr-primary-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
                  {(usuario?.nombre || 'U').charAt(0).toUpperCase()}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-sm font-medium text-jkr-dark-900 dark:text-white leading-tight">
                    {usuario?.nombre || 'Usuario'}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {usuario?.rol || 'Sin rol'}
                  </p>
                </div>
                <ChevronDown className="w-4 h-4 text-gray-500 hidden sm:block" />
              </button>

              {menuUsuario && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenuUsuario(false)} />
                  <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-jkr-dark-800
                                  rounded-lg shadow-card-hover border border-gray-200 dark:border-jkr-dark-700
                                  py-2 z-20">
                    <div className="px-4 py-2 border-b border-gray-200 dark:border-jkr-dark-700">
                      <p className="text-sm font-medium text-jkr-dark-900 dark:text-white truncate">
                        {usuario?.nombre || 'Usuario'}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                        {usuario?.email || 'Sin correo'}
                      </p>
                    </div>
                    
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400
                                 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" /> Cerrar sesión
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
      
      {esAdmin && <ChatAgent />};
    </div>
  );
}

function obtenerTitulo(path) {
  const titulos = {
    '/dashboard': 'Dashboard',
    '/dashboard/productos': 'Productos',
    '/dashboard/movimientos': 'Movimientos',
    '/dashboard/ventas': 'Ventas',
    '/dashboard/cajas': 'Cajas',
    '/dashboard/mi-caja': 'Mi Caja',
    '/dashboard/reportes': 'Reportes',
    '/dashboard/estadisticas': 'Estadísticas',
    // '/dashboard/usuarios': 'Usuarios',
  };
  return titulos[path] || 'JKR Electronic';
}