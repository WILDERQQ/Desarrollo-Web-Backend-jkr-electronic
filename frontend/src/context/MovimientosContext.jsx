// src/context/MovimientosContext.jsx
/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState } from 'react';

const MovimientosContext = createContext();

const movimientosIniciales = [
  { id: 1, tipo: 'ENTRADA', producto: 'Arduino Uno R3', codigo: 'ARD-001', cantidad: 10, precio: 50, motivo: 'Compra a proveedor', usuario: 'Admin JKR', fecha: '2026-11-15T10:30:00' },
  { id: 2, tipo: 'SALIDA', producto: 'Sensor HC-SR04', codigo: 'SEN-002', cantidad: 2, precio: 15, motivo: 'Venta', usuario: 'María (Ventas)', fecha: '2026-11-15T14:15:00' },
  { id: 3, tipo: 'SALIDA', producto: 'Resistencias 220 Ohm', codigo: 'COM-003', cantidad: 5, precio: 5, motivo: 'Venta', usuario: 'Carlos (Socio)', fecha: '2026-11-14T09:00:00' },
  { id: 4, tipo: 'SALIDA', producto: 'Servomotor SG90', codigo: 'MOT-006', cantidad: 1, precio: 10, motivo: 'Merma', usuario: 'Admin JKR', fecha: '2026-11-13T16:45:00' },
];

export function MovimientosProvider({ children }) {
  const [movimientos, setMovimientos] = useState(movimientosIniciales);

  const agregarMovimiento = (mov) => {
    const nuevo = {
      id: Date.now(),
      fecha: new Date().toISOString(),
      ...mov,
    };
    setMovimientos((prev) => [nuevo, ...prev]);
  };

  const registrarVenta = (items, usuario) => {
    const fecha = new Date().toISOString();
    const nuevos = items.map((item) => ({
      id: `${Date.now()}-${item.id}`,
      tipo: 'SALIDA',
      producto: item.nombre,
      codigo: item.codigo,
      cantidad: item.cantidad,
      precio: item.precio,
      motivo: 'Venta',
      usuario,
      fecha,
      grupoVenta: `V-${Date.now()}`,
    }));
    setMovimientos((prev) => [...nuevos, ...prev]);
    return nuevos;
  };

  const registrarSalidaMultiple = (items, usuario, datosGlobales = {}) => {
    const { motivo = 'Salida', ubicacion = 'Tienda', nota = '' } = datosGlobales;
    const fecha = new Date().toISOString();
    const nuevos = items.map((item) => ({
      id: `${Date.now()}-${item.id}`,
      tipo: 'SALIDA',
      producto: item.nombre,
      codigo: item.codigo,
      cantidad: item.cantidad,
      precio: item.precio || 0,
      motivo,
      ubicacion,
      nota,
      usuario,
      fecha,
    }));
    setMovimientos((prev) => [...nuevos, ...prev]);
    return nuevos;
  };

  return (
    <MovimientosContext.Provider value={{
      movimientos,
      agregarMovimiento,
      registrarVenta,
      registrarSalidaMultiple,
    }}>
      {children}
    </MovimientosContext.Provider>
  );
}

export function useMovimientos() {
  const ctx = useContext(MovimientosContext);
  if (!ctx) throw new Error('useMovimientos debe usarse dentro de MovimientosProvider');
  return ctx;
}