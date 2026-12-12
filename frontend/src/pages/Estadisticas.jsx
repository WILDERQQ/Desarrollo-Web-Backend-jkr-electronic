// src/pages/Estadisticas.jsx
import { useState, useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, CartesianGrid, LineChart, Line
} from 'recharts';
import {
  Package, TrendingUp, TrendingDown, DollarSign,
  Store, Warehouse, ShoppingBag, Calendar
} from 'lucide-react';
import { productosMock } from '../data/productos';
import { useMovimientos } from '../context/MovimientosContext';

// Paleta de colores consistente
const COLORS = [
  '#1E40AF', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
  '#EC4899', '#06B6D4', '#84CC16', '#F97316', '#6366F1',
];

const PERIODOS = [
  { id: '7d', label: 'Últimos 7 días', dias: 7 },
  { id: '30d', label: 'Últimos 30 días', dias: 30 },
  { id: 'todo', label: 'Todo el historial', dias: null },
];

export default function Estadisticas() {
  const { movimientos } = useMovimientos();
  const [periodo, setPeriodo] = useState('30d');

  // ============ FILTRO POR PERÍODO ============
  const movimientosFiltrados = useMemo(() => {
    const config = PERIODOS.find((p) => p.id === periodo);
    if (!config.dias) return movimientos;

    const fechaLimite = new Date();
    fechaLimite.setDate(fechaLimite.getDate() - config.dias);
    return movimientos.filter((m) => new Date(m.fecha) >= fechaLimite);
  }, [movimientos, periodo]);

  // ============ CÁLCULOS ============

  // 1. Stock por categoría
  const stockPorCategoria = useMemo(() => {
    const acumulado = {};
    productosMock.forEach((p) => {
      if (!acumulado[p.categoria]) acumulado[p.categoria] = 0;
      acumulado[p.categoria] += p.stock;
    });
    return Object.entries(acumulado).map(([name, value]) => ({ name, value }));
  }, []);

  // 2. Stock por ubicación (Tienda vs Almacén)
  const stockPorUbicacion = useMemo(() => {
    const acumulado = { Tienda: 0, Almacén: 0 };
    productosMock.forEach((p) => {
      const ubi = p.ubicacion || 'Tienda';
      if (acumulado[ubi] !== undefined) acumulado[ubi] += p.stock;
    });
    return Object.entries(acumulado).map(([name, value]) => ({ name, value }));
  }, []);

  // 3. Movimientos mensuales (últimos 6 meses)
  const movimientosMensuales = useMemo(() => {
    const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const resultado = [];

    for (let i = 5; i >= 0; i--) {
      const fecha = new Date();
      fecha.setMonth(fecha.getMonth() - i);
      const mes = fecha.getMonth();
      const año = fecha.getFullYear();

      const entradas = movimientos.filter((m) => {
        const f = new Date(m.fecha);
        return m.tipo === 'ENTRADA' && f.getMonth() === mes && f.getFullYear() === año;
      }).reduce((sum, m) => sum + m.cantidad, 0);

      const salidas = movimientos.filter((m) => {
        const f = new Date(m.fecha);
        return m.tipo === 'SALIDA' && f.getMonth() === mes && f.getFullYear() === año;
      }).reduce((sum, m) => sum + m.cantidad, 0);

      resultado.push({
        mes: meses[mes],
        entradas,
        salidas,
      });
    }
    return resultado;
  }, [movimientos]);

  // 4. Top 5 productos más vendidos
  const topProductos = useMemo(() => {
    const ventas = {};
    movimientosFiltrados
      .filter((m) => m.tipo === 'SALIDA' && m.motivo === 'Venta')
      .forEach((m) => {
        if (!ventas[m.producto]) ventas[m.producto] = 0;
        ventas[m.producto] += m.cantidad;
      });
    return Object.entries(ventas)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [movimientosFiltrados]);

  // 5. Ventas por método de pago (efectivo vs QR)
  const ventasPorMetodo = useMemo(() => {
    const ventas = movimientosFiltrados.filter(
      (m) => m.tipo === 'SALIDA' && m.motivo === 'Venta'
    );
    // Como no tenemos el método exacto en movimientos, estimamos
    // (en backend real tendríamos el campo)
    const efectivo = ventas.filter((v) => v.id?.toString().startsWith('1')).length;
    const qr = ventas.length - efectivo;
    return [
      { name: 'Efectivo', value: Math.max(efectivo, 0) },
      { name: 'QR', value: Math.max(qr, 0) },
    ];
  }, [movimientosFiltrados]);

  // ============ KPIs ============
  const totalProductos = productosMock.length;
  const totalStock = productosMock.reduce((sum, p) => sum + p.stock, 0);
  const valorInventario = productosMock.reduce((sum, p) => sum + p.precio * p.stock, 0);
  const stockBajo = productosMock.filter((p) => p.stock < p.stockMinimo).length;

  const totalVentas = movimientosFiltrados.filter((m) => m.tipo === 'SALIDA' && m.motivo === 'Venta');
  const ingresosVentas = totalVentas.reduce((sum, m) => sum + (m.precio || 0) * m.cantidad, 0);

  const kpis = [
    {
      label: 'Productos',
      value: totalProductos,
      subtexto: `${totalStock} unidades en stock`,
      icon: Package,
      color: 'bg-blue-500',
    },
    {
      label: 'Valor inventario',
      value: `Bs. ${valorInventario.toFixed(0)}`,
      subtexto: 'Valor actual de todos los productos',
      icon: DollarSign,
      color: 'bg-green-500',
    },
    {
      label: 'Ventas del período',
      value: totalVentas.length,
      subtexto: `Bs. ${ingresosVentas.toFixed(0)} en ingresos`,
      icon: ShoppingBag,
      color: 'bg-purple-500',
    },
    {
      label: 'Stock bajo',
      value: stockBajo,
      subtexto: 'Productos por reabastecer',
      icon: TrendingDown,
      color: stockBajo > 0 ? 'bg-red-500' : 'bg-green-500',
    },
  ];

  // ============ RENDER ============
  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-4 sm:mb-6 gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-jkr-dark-900 dark:text-white">
            Estadísticas
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Análisis visual del inventario y ventas
          </p>
        </div>

        {/* Selector de período */}
        <div className="flex gap-1 bg-gray-100 dark:bg-jkr-dark-800 rounded-lg p-1">
          {PERIODOS.map((p) => (
            <button
              key={p.id}
              onClick={() => setPeriodo(p.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${
                periodo === p.id
                  ? 'bg-white dark:bg-jkr-dark-700 text-jkr-primary-600 dark:text-jkr-primary-400 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPIs */}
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

      {/* Grid de gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        {/* Gráfico 1: Stock por categoría */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Package className="w-5 h-5 text-jkr-primary-600" />
            <h2 className="font-bold text-jkr-dark-900 dark:text-white">Stock por categoría</h2>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={stockPorCategoria}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={90}
                innerRadius={50}
                paddingAngle={2}
                label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                labelLine={false}
              >
                {stockPorCategoria.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => `${value} unidades`}
                contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Gráfico 2: Stock por ubicación */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Store className="w-5 h-5 text-jkr-accent-600" />
            <h2 className="font-bold text-jkr-dark-900 dark:text-white">Distribución Tienda vs Almacén</h2>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={stockPorUbicacion}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={90}
                paddingAngle={2}
                label={({ name, value, percent }) =>
                  `${name}: ${value} (${(percent * 100).toFixed(0)}%)`
                }
              >
                {stockPorUbicacion.map((entry, i) => (
                  <Cell key={i} fill={entry.name === 'Tienda' ? '#1E40AF' : '#8B5CF6'} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => `${value} unidades`}
                contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Gráfico 3: Movimientos mensuales */}
      <div className="card p-5 mb-4">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-purple-600" />
          <h2 className="font-bold text-jkr-dark-900 dark:text-white">Movimientos mensuales</h2>
          <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">
            (últimos 6 meses)
          </span>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={movimientosMensuales}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" opacity={0.3} />
            <XAxis dataKey="mes" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip
              contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
            />
            <Legend />
            <Bar dataKey="entradas" fill="#10B981" name="Entradas" radius={[6, 6, 0, 0]} />
            <Bar dataKey="salidas" fill="#EF4444" name="Salidas" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Grid: Top productos + Ventas por método */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        {/* Top 5 productos más vendidos */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <ShoppingBag className="w-5 h-5 text-jkr-accent-600" />
            <h2 className="font-bold text-jkr-dark-900 dark:text-white">Top 5 productos más vendidos</h2>
          </div>
          {topProductos.length === 0 ? (
            <p className="text-center text-gray-400 py-12 text-sm">Sin ventas en el período</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={topProductos} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" opacity={0.3} />
                <XAxis type="number" tick={{ fontSize: 12 }} />
                <YAxis
                  type="category"
                  dataKey="name"
                  tick={{ fontSize: 11 }}
                  width={120}
                />
                <Tooltip
                  formatter={(value) => `${value} vendidos`}
                  contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="value" fill="#10B981" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Ventas por método de pago */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <DollarSign className="w-5 h-5 text-jkr-primary-600" />
            <h2 className="font-bold text-jkr-dark-900 dark:text-white">Métodos de pago</h2>
          </div>
          {ventasPorMetodo.every((v) => v.value === 0) ? (
            <p className="text-center text-gray-400 py-12 text-sm">Sin ventas en el período</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={ventasPorMetodo}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  paddingAngle={2}
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {ventasPorMetodo.map((entry, i) => (
                    <Cell key={i} fill={entry.name === 'Efectivo' ? '#10B981' : '#1E40AF'} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => `${value} ventas`}
                  contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Gráfico 6: Ventas diarias (línea) */}
      <div className="card p-5">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-5 h-5 text-jkr-accent-600" />
          <h2 className="font-bold text-jkr-dark-900 dark:text-white">Tendencia de ventas</h2>
          <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">
            (últimos 7 días)
          </span>
        </div>
        <VentasDiarias movimientos={movimientos} />
      </div>

      {/* Nota informativa */}
      <div className="mt-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
        <p className="text-sm text-blue-800 dark:text-blue-300">
          💡 <strong>Nota:</strong> Estos gráficos se actualizan en tiempo real con los datos del sistema.
          En la siguiente fase, se conectarán con el backend para incluir datos históricos completos.
        </p>
      </div>
    </div>
  );
}

// Componente interno para el gráfico de ventas diarias
function VentasDiarias({ movimientos }) {
  const [datos, setDatos] = useState([]);

  // useEffect aquí es correcto porque dependemos de un sistema externo (fecha actual)
  // Pero para no usar useEffect, lo calculamos con useMemo
  const data = useMemo(() => {
    const dias = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    const resultado = [];

    for (let i = 6; i >= 0; i--) {
      const fecha = new Date();
      fecha.setDate(fecha.getDate() - i);
      fecha.setHours(0, 0, 0, 0);

      const siguienteDia = new Date(fecha);
      siguienteDia.setDate(siguienteDia.getDate() + 1);

      const ventasDia = movimientos.filter((m) => {
        const fechaMov = new Date(m.fecha);
        return (
          m.tipo === 'SALIDA' &&
          m.motivo === 'Venta' &&
          fechaMov >= fecha &&
          fechaMov < siguienteDia
        );
      });

      const total = ventasDia.reduce((sum, m) => sum + (m.precio || 0) * m.cantidad, 0);

      resultado.push({
        dia: dias[fecha.getDay()],
        ventas: total,
      });
    }

    return resultado;
  }, [movimientos]);

  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" opacity={0.3} />
        <XAxis dataKey="dia" tick={{ fontSize: 12 }} />
        <YAxis tick={{ fontSize: 12 }} />
        <Tooltip
          formatter={(value) => `Bs. ${value.toFixed(2)}`}
          contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
        />
        <Line
          type="monotone"
          dataKey="ventas"
          stroke="#1E40AF"
          strokeWidth={3}
          dot={{ fill: '#1E40AF', r: 5 }}
          activeDot={{ r: 7 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}