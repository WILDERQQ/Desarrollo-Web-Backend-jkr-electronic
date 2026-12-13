// src/hooks/useCaja.js
import { useState, useCallback } from 'react';
import { cajasService } from '../api/cajasService';

export function useCaja() {
  const [caja, setCaja] = useState(null);
  const [cargando, setCargando] = useState(false);

  const cargarMiCaja = useCallback(async () => {
    setCargando(true);
    try {
      const data = await cajasService.miCaja();
      setCaja(data);
    } catch {
      setCaja(null);
    } finally {
      setCargando(false);
    }
  }, []);

  const abrir = async (dto) => {
    const data = await cajasService.abrir(dto);
    setCaja(data);
    return data;
  };

  const cerrar = async (id, dto) => {
    const data = await cajasService.cerrar(id, dto);
    setCaja(null);
    return data;
  };

  return { caja, cargando, cargarMiCaja, abrir, cerrar };
}