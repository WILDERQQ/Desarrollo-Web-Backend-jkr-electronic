// src/config/menuConfig.js
import {
  LayoutDashboard,
  Package,
  ArrowLeftRight,
  Users,
  BarChart3,
  FileText,
  ShoppingBag,
  Wallet,
  History,
} from 'lucide-react';

// ============ MENÚ ADMINISTRADOR ============
export const menuAdmin = [
  {
    titulo: 'Principal',
    items: [
      { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    ],
  },
  {
    titulo: 'Inventario',
    items: [
      { path: '/dashboard/productos', label: 'Productos', icon: Package },
      { path: '/dashboard/movimientos', label: 'Movimientos', icon: ArrowLeftRight },
    ],
  },
  {
    titulo: 'Ventas y Caja',
    items: [
      { path: '/dashboard/ventas', label: 'Ventas', icon: ShoppingBag },
      { path: '/dashboard/cajas', label: 'Cajas', icon: Wallet },
    ],
  },
  {
    titulo: 'Análisis',
    items: [
      { path: '/dashboard/reportes', label: 'Reportes', icon: FileText },
      { path: '/dashboard/estadisticas', label: 'Estadísticas', icon: BarChart3 },
    ],
  },
  {
    titulo: 'Administración',
    items: [
      { path: '/dashboard/usuarios', label: 'Usuarios', icon: Users },
      // { path: '/dashboard/auditoria', label: 'Auditoría', icon: History },
    ],
  },
];

// ============ MENÚ VENDEDOR ============
export const menuVendedor = [
  {
    titulo: 'Principal',
    items: [
      { path: '/dashboard', label: 'Inicio', icon: LayoutDashboard },
    ],
  },
  {
    titulo: 'Inventario',
    items: [
      { path: '/dashboard/productos', label: 'Productos', icon: Package },
    ],
  },
  {
    titulo: 'Mi Turno',
    items: [
      { path: '/dashboard/mi-caja', label: 'Mi Caja', icon: Wallet },
    ],
  },
];

// Helper para obtener el menú según rol
export function obtenerMenu(rol) {
  return rol === 'Administrador' ? menuAdmin : menuVendedor;
}