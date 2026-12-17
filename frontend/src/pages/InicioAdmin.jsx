// src/pages/InicioAdmin.jsx
import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Package, AlertTriangle, TrendingUp, Wallet, ShoppingBag,
  BarChart3, ArrowRight
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts';
import { productosService } from '../api/productosService';
import { movimientosService } from '../api/movimientosService';
import { cajasService } from '../api/cajasService';
import { useAuth } from '../context/AuthContext';

export default function InicioAdmin() {
  const { usuario } = useAuth();
  const [productos, setProductos] = useState([]);
  const [movimientos, setMovimientos] = useState([]);
  const [cajas, setCajas] = useState([]);
  const [cargando, setCargando] = useState(true);

  // Cargar productos
  const cargarProductos = useCallback(async () => {
    try {
      const data = await productosService.listar();
      setProductos(data);
    } catch {
      // silencioso
    }
  }, []);

  // Cargar movimientos
  const cargarMovimientos = useCallback(async () => {
    try {
      const data = await movimientosService.listar();
      setMovimientos(data);
    } catch {
      // silencioso
    }
  }, []);

  // Cargar cajas
  const cargarCajas = useCallback(async () => {
    try {
      const data = await cajasService.listar();
      setCajas(data);
    } catch {
      // silencioso
    }
  }, []);

  // Cargar todo al montar
  useEffect(() => {
    const cargarTodo = async () => {
      setCargando(true);
      await Promise.all([cargarProductos(), cargarMovimientos(), cargarCajas()]);
      setCargando(false);
    };
    cargarTodo();
  }, [cargarProductos, cargarMovimientos, cargarCajas]);

  // ============ CÁLCULOS ============
  const totalProductos = productos.length;
  const stockBajo = productos.filter((p) => p.stock < p.stockMinimo);
  const valorInventario = productos.reduce((sum, p) => sum + Number(p.precio) * p.stock, 0);

  // Ventas del día
  const hoy = new Date().toDateString();
  const ventasHoy = movimientos.filter(
    (m) => m.tipo === 'SALIDA' && m.motivo === 'Venta' && new Date(m.fecha).toDateString() === hoy
  );
  const totalVentasHoy = ventasHoy.reduce((sum, m) => sum + Number(m.precio || 0) * m.cantidad, 0);

  // Cajas abiertas (desde el backend)
  const cajasAbiertas = cajas.filter((c) => c.estado === 'ABIERTA');
  const totalEnCajas = cajasAbiertas.reduce((sum, c) => {
    const efectivo = Number(c.saldoInicialEfectivo) + Number(c.ventasEfectivo);
    const qr = Number(c.saldoInicialQr) + Number(c.ventasQr);
    return sum + efectivo + qr;
  }, 0);

  // Top 5 productos más vendidos
  const ventasPorProducto = {};
  movimientos
    .filter((m) => m.tipo === 'SALIDA' && m.motivo === 'Venta')
    .forEach((m) => {
      const nombre = m.producto?.nombre || m.productoNombre || m.producto || 'Desconocido';
      if (!ventasPorProducto[nombre]) {
        ventasPorProducto[nombre] = { nombre, cantidad: 0, total: 0 };
      }
      ventasPorProducto[nombre].cantidad += m.cantidad;
      ventasPorProducto[nombre].total += Number(m.precio || 0) * m.cantidad;
    });

  const topProductos = Object.values(ventasPorProducto)
    .sort((a, b) => b.cantidad - a.cantidad)
    .slice(0, 5);

  // Ventas de los últimos 7 días
  const ventasSemana = [];
  const diasSemana = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  for (let i = 6; i >= 0; i--) {
    const dia = new Date();
    dia.setDate(dia.getDate() - i);
    const totalDia = movimientos
      .filter((m) => m.tipo === 'SALIDA' && m.motivo === 'Venta' &&
        new Date(m.fecha).toDateString() === dia.toDateString())
      .reduce((sum, m) => sum + Number(m.precio || 0) * m.cantidad, 0);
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

  if (cargando) {
    return <div className="p-12 text-center text-gray-400">Cargando dashboard...</div>;
  }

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
                formatter={(value) => `Bs. ${Number(value).toFixed(2)}`}
                contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              />
              <Bar dataKey="total" fill="#10B981" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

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
              const efectivoEsperado = Number(c.saldoInicialEfectivo) + Number(c.ventasEfectivo);
              const qrEsperado = Number(c.saldoInicialQr) + Number(c.ventasQr);
              return (
                <div key={c.id} className="bg-gray-100 dark:bg-jkr-dark-900/50 rounded-lg p-3">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-medium text-jkr-dark-900 dark:text-white">{c.vendedorNombre}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {new Date(c.fechaApertura).toLocaleTimeString('es-ES')}
                      </p>
                    </div>
                    <span className="badge-success">ABIERTA</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <p className="text-gray-500 dark:text-gray-400">Efectivo</p>
                      <p className="font-bold">Bs. {efectivoEsperado.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 dark:text-gray-400">QR</p>
                      <p className="font-bold">Bs. {qrEsperado.toFixed(2)}</p>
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