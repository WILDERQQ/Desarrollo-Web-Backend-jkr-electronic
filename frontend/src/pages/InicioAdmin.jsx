// src/pages/InicioAdmin.jsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package, AlertTriangle, TrendingUp, Wallet, ShoppingBag,
  BarChart3, ArrowRight, Users, ArrowDownCircle, ArrowUpCircle
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts';
import { productosMock } from '../data/productos';
import { useMovimientos } from '../context/MovimientosContext';
import { useCaja } from '../context/CajaContext';
import { useAuth } from '../context/AuthContext';

export default function InicioAdmin() {
  const { usuario } = useAuth();
  const { movimientos } = useMovimientos();
  const { cajas, calcularTotales } = useCaja();

  // ============ CÁLCULOS ============
  const totalProductos = productosMock.length;
  const stockBajo = productosMock.filter((p) => p.stock < p.stockMinimo);
  const valorInventario = productosMock.reduce((sum, p) => sum + p.precio * p.stock, 0);

  // Ventas del día (movimientos SALIDA con motivo Venta de hoy)
  const hoy = new Date().toDateString();
  const ventasHoy = movimientos.filter(
    (m) => m.tipo === 'SALIDA' && m.motivo === 'Venta' && new Date(m.fecha).toDateString() === hoy
  );
  const totalVentasHoy = ventasHoy.reduce((sum, m) => sum + (m.precio || 0) * m.cantidad, 0);

  // Cajas abiertas
  const cajasAbiertas = cajas.filter((c) => c.estado === 'ABIERTA');
  const totalEnCajas = cajasAbiertas.reduce((sum, c) => {
    const t = calcularTotales(c);
    return sum + (t?.totalEsperado || 0);
  }, 0);

  // Top 5 productos más vendidos (últimos 30 días aprox)
  const ventasPorProducto = {};
  movimientos
    .filter((m) => m.tipo === 'SALIDA' && m.motivo === 'Venta')
    .forEach((m) => {
      if (!ventasPorProducto[m.producto]) {
        ventasPorProducto[m.producto] = { nombre: m.producto, cantidad: 0, total: 0 };
      }
      ventasPorProducto[m.producto].cantidad += m.cantidad;
      ventasPorProducto[m.producto].total += (m.precio || 0) * m.cantidad;
    });

  const topProductos = Object.values(ventasPorProducto)
    .sort((a, b) => b.cantidad - a.cantidad)
    .slice(0, 5);

  // Ventas de los últimos 7 días (para el gráfico)
  const ventasSemana = [];
  const diasSemana = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  for (let i = 6; i >= 0; i--) {
    const dia = new Date();
    dia.setDate(dia.getDate() - i);
    const totalDia = movimientos
      .filter((m) => m.tipo === 'SALIDA' && m.motivo === 'Venta' && 
        new Date(m.fecha).toDateString() === dia.toDateString())
      .reduce((sum, m) => sum + (m.precio || 0) * m.cantidad, 0);
    ventasSemana.push({
      dia: diasSemana[dia.getDay()],
      total: totalDia,
    });
  }

  // ============ TARJETAS KPI ============
  const kpis = [
    {
      label: 'Productos totales',
      value: totalProductos,
      subtexto: `Bs. ${valorInventario.toFixed(2)} en stock`,
      icon: Package,
      color: 'bg-blue-500',
    },
    {
      label: 'Stock bajo',
      value: stockBajo.length,
      subtexto: 'Requieren reabastecimiento',
      icon: AlertTriangle,
      color: stockBajo.length > 0 ? 'bg-red-500' : 'bg-green-500',
    },
    {
      label: 'Ventas hoy',
      value: ventasHoy.length,
      subtexto: `Bs. ${totalVentasHoy.toFixed(2)}`,
      icon: ShoppingBag,
      color: 'bg-green-500',
    },
    {
      label: 'En cajas',
      value: `Bs. ${totalEnCajas.toFixed(2)}`,
      subtexto: `${cajasAbiertas.length} caja${cajasAbiertas.length !== 1 ? 's' : ''} abierta${cajasAbiertas.length !== 1 ? 's' : ''}`,
      icon: Wallet,
      color: 'bg-purple-500',
    },
  ];

  return (
    <div>
      {/* Saludo */}
      <div className="mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-jkr-dark-900 dark:text-white">
          ¡Bienvenido, {usuario?.nombre}!
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Resumen general de JKR Electronic
        </p>
      </div>

      {/* Tarjetas KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="card p-5">
            <div className={`w-10 h-10 ${kpi.color} rounded-lg flex items-center justify-center mb-3`}>
              <kpi.icon className="w-5 h-5 text-white" />
            </div>
            <p className="text-gray-500 dark:text-gray-400 text-sm">{kpi.label}</p>
            <p className="text-2xl font-bold text-jkr-dark-900 dark:text-white">{kpi.value}</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{kpi.subtexto}</p>
          </div>
        ))}
      </div>

      {/* Grid: Gráfico + Top productos */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {/* Gráfico ventas semana */}
        <div className="card p-5 lg:col-span-2">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-bold text-jkr-dark-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-jkr-accent-600" />
              Ventas de la semana
            </h2>
            <Link to="/dashboard/estadisticas"
              className="text-sm text-jkr-primary-600 hover:underline flex items-center gap-1">
              Ver más <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={ventasSemana}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" opacity={0.3} />
              <XAxis dataKey="dia" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip
                formatter={(value) => `Bs. ${value.toFixed(2)}`}
                contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              />
              <Bar dataKey="total" fill="#10B981" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top productos */}
        <div className="card p-5">
          <h2 className="font-bold text-jkr-dark-900 dark:text-white mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-jkr-primary-600" />
            Top 5 productos
          </h2>
          {topProductos.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">Sin ventas aún</p>
          ) : (
            <div className="space-y-3">
              {topProductos.map((p, idx) => (
                <div key={p.nombre} className="flex items-center gap-3">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    idx === 0 ? 'bg-yellow-400 text-yellow-900' :
                    idx === 1 ? 'bg-gray-300 text-gray-700' :
                    idx === 2 ? 'bg-orange-400 text-orange-900' :
                    'bg-gray-100 dark:bg-jkr-dark-700 text-gray-600 dark:text-gray-300'
                  }`}>
                    {idx + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-jkr-dark-900 dark:text-white truncate">
                      {p.nombre}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {p.cantidad} vendidos · Bs. {p.total.toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Alertas de stock bajo */}
      {stockBajo.length > 0 && (
        <div className="card p-5 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-bold text-jkr-dark-900 dark:text-white flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-jkr-danger" />
              Productos con stock bajo ({stockBajo.length})
            </h2>
            <Link to="/dashboard/productos"
              className="text-sm text-jkr-primary-600 hover:underline flex items-center gap-1">
              Ver todos <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {stockBajo.slice(0, 6).map((p) => (
              <div key={p.id} className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
                <p className="text-sm font-medium text-jkr-dark-900 dark:text-white truncate">{p.nombre}</p>
                <div className="flex justify-between text-xs mt-1">
                  <span className="text-red-700 dark:text-red-300 font-bold">
                    Stock: {p.stock}
                  </span>
                  <span className="text-gray-500 dark:text-gray-400">
                    Mín: {p.stockMinimo}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Estado de cajas abiertas */}
      {cajasAbiertas.length > 0 && (
        <div className="card p-5">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-bold text-jkr-dark-900 dark:text-white flex items-center gap-2">
              <Wallet className="w-5 h-5 text-purple-600" />
              Cajas abiertas ({cajasAbiertas.length})
            </h2>
            <Link to="/dashboard/cajas"
              className="text-sm text-jkr-primary-600 hover:underline flex items-center gap-1">
              Gestionar <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {cajasAbiertas.map((c) => {
              const t = calcularTotales(c);
              return (
                <div key={c.id} className="bg-gray-50 dark:bg-jkr-dark-900/50 rounded-lg p-3">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-medium text-jkr-dark-900 dark:text-white">{c.vendedor_nombre}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {new Date(c.fecha_apertura).toLocaleTimeString('es-ES')}
                      </p>
                    </div>
                    <span className="badge-success">ABIERTA</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <p className="text-gray-500 dark:text-gray-400">Efectivo</p>
                      <p className="font-bold">Bs. {t.efectivoEsperado.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 dark:text-gray-400">QR</p>
                      <p className="font-bold">Bs. {t.qrEsperado.toFixed(2)}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}