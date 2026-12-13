// src/hooks/useCaptcha.js
import { useState, useCallback } from 'react';
import { authService } from '../api/authService';

export function useCaptcha() {
  const [captcha, setCaptcha] = useState({ id: '', image: '' });
  const [captchaTexto, setCaptchaTexto] = useState('');
  const [cargando, setCargando] = useState(false);

  // ✅ Carga manual (para el botón de recargar)
  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      const data = await authService.getCaptcha();
      setCaptcha(data);
      setCaptchaTexto('');
    } catch {
      setCaptcha({ id: '', image: '' });
    } finally {
      setCargando(false);
    }
  }, []);

  // ✅ Carga inicial: usa el inicializador de useState (solo corre una vez)
  useState(() => {
    // Esta función se ejecuta UNA SOLA VEZ al montar el componente.
    // Es el lugar correcto para hacer la carga inicial sin useEffect.
    authService.getCaptcha().then((data) => {
      setCaptcha(data);
    }).catch(() => {
      setCaptcha({ id: '', image: '' });
    });
    return null;
  });

  return { captcha, captchaTexto, setCaptchaTexto, cargando, cargar };
}