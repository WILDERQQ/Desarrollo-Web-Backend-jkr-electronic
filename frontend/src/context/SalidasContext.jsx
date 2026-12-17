import { createContext, useContext, useState } from 'react';

const SalidasContext = createContext();

export function SalidasProvider({ children }) {
  const [items, setItems] = useState([]);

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
  const vaciar = () => setItems([]);
  const totalItems = items.reduce((sum, i) => sum + i.cantidad, 0);

  // NUEVAS FUNCIONES (igual que en CartContext)
  const estaEnSalida = (id) => items.some((i) => i.id === id);
  const cantidadEnSalida = (id) => items.find((i) => i.id === id)?.cantidad || 0;

  return (
    <SalidasContext.Provider value={{
      items, agregar, cambiarCantidad, quitar, vaciar, totalItems,
      estaEnSalida, cantidadEnSalida  // 👈 EXPORTADAS
    }}>
      {children}
    </SalidasContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSalidas() {
  const ctx = useContext(SalidasContext);
  if (!ctx) throw new Error('useSalidas debe usarse dentro de SalidasProvider');
  return ctx;
}