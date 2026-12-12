// src/context/CartContext.jsx
/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [metodoPago, setMetodoPago] = useState('EFECTIVO'); // 'EFECTIVO' | 'QR'
  const [efectivoRecibido, setEfectivoRecibido] = useState('');

  const agregar = (producto, cantidad = 1) => {
    setItems((prev) => {
      const existe = prev.find((i) => i.id === producto.id);
      if (existe) {
        return prev.map((i) =>
          i.id === producto.id ? { ...i, cantidad: i.cantidad + cantidad } : i
        );
      }
      return [...prev, { ...producto, cantidad }];
    });
  };

  const cambiarCantidad = (id, cantidad) => {
    if (cantidad <= 0) {
      setItems((prev) => prev.filter((i) => i.id !== id));
    } else {
      setItems((prev) => prev.map((i) => (i.id === id ? { ...i, cantidad } : i)));
    }
  };

  const quitar = (id) => setItems((prev) => prev.filter((i) => i.id !== id));

  const vaciar = () => {
    setItems([]);
    setMetodoPago('EFECTIVO');
    setEfectivoRecibido('');
  };

  const total = items.reduce((sum, i) => sum + i.precio * i.cantidad, 0);
  const totalItems = items.reduce((sum, i) => sum + i.cantidad, 0);
  const estaEnCarrito = (id) => items.some((i) => i.id === id);
  const cantidadEnCarrito = (id) => items.find((i) => i.id === id)?.cantidad || 0;

  // Cálculo del cambio (solo aplica si es efectivo)
  const cambio = metodoPago === 'EFECTIVO' && efectivoRecibido !== ''
    ? Number(efectivoRecibido) - total
    : 0;

  return (
    <CartContext.Provider value={{
      items, agregar, cambiarCantidad, quitar, vaciar,
      total, totalItems, estaEnCarrito, cantidadEnCarrito,
      metodoPago, setMetodoPago,
      efectivoRecibido, setEfectivoRecibido,
      cambio,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart debe usarse dentro de CartProvider');
  return ctx;
}