// src/context/CajaContext.jsx
/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState } from 'react';

const CajaContext = createContext();

const CAJAS_INICIALES = [
  {
    id: 1,
    vendedor_id: 2,
    vendedor_nombre: 'María (Ventas)',
    estado: 'CERRADA',
    fecha_apertura: '2026-11-16T08:30:00',
    fecha_cierre: '2026-11-16T18:45:00',
    saldo_inicial_efectivo: 500,
    saldo_inicial_qr: 0,
    ventas_efectivo: 850,
    ventas_qr: 320,
    efectivo_contado: 1350,
    qr_contado: 320,
    diferencia_efectivo: 0,
    diferencia_qr: 0,
    movimientos: [
      { id: 1, tipo: 'INGRESO', monto: 100, motivo: 'Refuerzo de cambio', admin: 'Admin JKR', fecha: '2026-11-16T12:00:00' },
    ],
    ventas: [], // 👈 NUEVO
    nota_apertura: 'Turno normal',
    nota_cierre: 'Todo cuadra',
  },
];

export function CajaProvider({ children }) {
  const [cajas, setCajas] = useState(CAJAS_INICIALES);

  const obtenerCajaAbierta = (vendedorId) => {
    return cajas.find((c) => c.vendedor_id === vendedorId && c.estado === 'ABIERTA') || null;
  };

  const abrirCaja = ({ vendedorId, vendedorNombre, saldoInicialEfectivo, saldoInicialQr, nota }) => {
    const yaAbierta = obtenerCajaAbierta(vendedorId);
    if (yaAbierta) {
      throw new Error('Ya tienes una caja abierta. Debes cerrarla primero.');
    }

    const nuevaCaja = {
      id: Date.now(),
      vendedor_id: vendedorId,
      vendedor_nombre: vendedorNombre,
      estado: 'ABIERTA',
      fecha_apertura: new Date().toISOString(),
      fecha_cierre: null,
      saldo_inicial_efectivo: Number(saldoInicialEfectivo),
      saldo_inicial_qr: Number(saldoInicialQr),
      ventas_efectivo: 0,
      ventas_qr: 0,
      efectivo_contado: null,
      qr_contado: null,
      diferencia_efectivo: null,
      diferencia_qr: null,
      movimientos: [],
      ventas: [], // 👈 NUEVO
      nota_apertura: nota || '',
      nota_cierre: '',
    };

    setCajas((prev) => [nuevaCaja, ...prev]);
    return nuevaCaja;
  };

  // 👇 AHORA recibe los items vendidos completos
  const registrarVentaEnCaja = (vendedorId, metodoPago, monto, itemsVendidos = []) => {
    setCajas((prev) =>
      prev.map((c) => {
        if (c.vendedor_id === vendedorId && c.estado === 'ABIERTA') {
          const nuevaVenta = {
            id: `V-${Date.now()}`,
            fecha: new Date().toISOString(),
            metodoPago,
            total: monto,
            items: itemsVendidos.map((i) => ({
              id: i.id,
              nombre: i.nombre,
              codigo: i.codigo,
              cantidad: i.cantidad,
              precio: i.precio,
              subtotal: i.precio * i.cantidad,
            })),
          };
          return {
            ...c,
            ventas_efectivo: metodoPago === 'EFECTIVO' ? c.ventas_efectivo + monto : c.ventas_efectivo,
            ventas_qr: metodoPago === 'QR' ? c.ventas_qr + monto : c.ventas_qr,
            ventas: [...(c.ventas || []), nuevaVenta], // 👈 Guardamos las ventas
          };
        }
        return c;
      })
    );
  };

  const registrarMovimientoCaja = (cajaId, { tipo, monto, motivo, nota, adminNombre }) => {
    setCajas((prev) =>
      prev.map((c) => {
        if (c.id === cajaId && c.estado === 'ABIERTA') {
          const nuevoMovimiento = {
            id: Date.now(),
            tipo,
            monto: Number(monto),
            motivo,
            nota: nota || '',
            admin: adminNombre,
            fecha: new Date().toISOString(),
          };
          return { ...c, movimientos: [...c.movimientos, nuevoMovimiento] };
        }
        return c;
      })
    );
  };

  const cerrarCaja = (cajaId, { efectivoContado, qrContado, nota }) => {
    setCajas((prev) =>
      prev.map((c) => {
        if (c.id === cajaId && c.estado === 'ABIERTA') {
          const ingresos = c.movimientos
            .filter((m) => m.tipo === 'INGRESO')
            .reduce((sum, m) => sum + m.monto, 0);
          const retiros = c.movimientos
            .filter((m) => m.tipo === 'RETIRO')
            .reduce((sum, m) => sum + m.monto, 0);

          const efectivoEsperado = c.saldo_inicial_efectivo + c.ventas_efectivo + ingresos - retiros;
          const qrEsperado = c.saldo_inicial_qr + c.ventas_qr;

          const diferenciaEfectivo = Number(efectivoContado) - efectivoEsperado;
          const diferenciaQr = Number(qrContado) - qrEsperado;

          return {
            ...c,
            estado: 'CERRADA',
            fecha_cierre: new Date().toISOString(),
            efectivo_contado: Number(efectivoContado),
            qr_contado: Number(qrContado),
            diferencia_efectivo: diferenciaEfectivo,
            diferencia_qr: diferenciaQr,
            nota_cierre: nota || '',
          };
        }
        return c;
      })
    );
  };

  const calcularTotales = (caja) => {
    if (!caja) return null;
    const ingresos = caja.movimientos
      .filter((m) => m.tipo === 'INGRESO')
      .reduce((sum, m) => sum + m.monto, 0);
    const retiros = caja.movimientos
      .filter((m) => m.tipo === 'RETIRO')
      .reduce((sum, m) => sum + m.monto, 0);

    const efectivoEsperado = caja.saldo_inicial_efectivo + caja.ventas_efectivo + ingresos - retiros;
    const qrEsperado = caja.saldo_inicial_qr + caja.ventas_qr;

    return {
      efectivoEsperado,
      qrEsperado,
      ingresos,
      retiros,
      totalEsperado: efectivoEsperado + qrEsperado,
      ventasTotales: caja.ventas_efectivo + caja.ventas_qr,
    };
  };

  return (
    <CajaContext.Provider value={{
      cajas,
      obtenerCajaAbierta,
      abrirCaja,
      cerrarCaja,
      registrarMovimientoCaja,
      registrarVentaEnCaja,
      calcularTotales,
    }}>
      {children}
    </CajaContext.Provider>
  );
}

export function useCaja() {
  const ctx = useContext(CajaContext);
  if (!ctx) throw new Error('useCaja debe usarse dentro de CajaProvider');
  return ctx;
}