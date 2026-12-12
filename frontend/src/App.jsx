// src/App.jsx
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import RecuperarPassword from './pages/RecuperarPassword';
import DashboardLayout from './components/DashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';
import Inicio from './pages/Inicio';
import Productos from './pages/Productos';
import Usuarios from './pages/Usuarios';
import Movimientos from './pages/Movimientos';
import Estadisticas from './pages/Estadisticas';
import Reportes from './pages/Reportes';
import MiCaja from './pages/MiCaja';
import Cajas from './pages/Cajas';
import Ventas from './pages/Ventas';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/recuperar" element={<RecuperarPassword />} />

      <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
        {/* Comunes */}
        <Route path="/dashboard" element={<Inicio />} />
        <Route path="/dashboard/productos" element={<Productos />} />

        {/* Solo vendedor */}
        <Route path="/dashboard/mi-caja" element={<MiCaja />} />

        {/* Solo admin */}
        <Route path="/dashboard/movimientos" element={
          <ProtectedRoute rolesPermitidos={['Administrador']}><Movimientos /></ProtectedRoute>
        } />
        <Route path="/dashboard/reportes" element={
          <ProtectedRoute rolesPermitidos={['Administrador']}><Reportes /></ProtectedRoute>
        } />
        <Route path="/dashboard/estadisticas" element={
          <ProtectedRoute rolesPermitidos={['Administrador']}><Estadisticas /></ProtectedRoute>
        } />
        <Route path="/dashboard/usuarios" element={
          <ProtectedRoute rolesPermitidos={['Administrador']}><Usuarios /></ProtectedRoute>
        } />
        <Route path="/dashboard/cajas" element={
          <ProtectedRoute rolesPermitidos={['Administrador']}><Cajas /></ProtectedRoute>
        } />
        <Route path="/dashboard/ventas" element={
          <ProtectedRoute rolesPermitidos={['Administrador']}><Ventas /></ProtectedRoute>
        } />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}