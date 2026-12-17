import { useState } from 'react';
import { MessageCircle, X, Send, Bot, Sparkles } from 'lucide-react';
import { agenteService } from '../api/agenteService';

export default function ChatAgent() {
  const [abierto, setAbierto] = useState(false);
  const [pregunta, setPregunta] = useState('');
  const [mensajes, setMensajes] = useState([
    { rol: 'agente', texto: '¡Hola! Soy el asistente de JKR Electronic. ¿En qué te puedo ayudar? Puedes preguntarme sobre stock, ventas, productos, etc.' }
  ]);
  const [cargando, setCargando] = useState(false);
  const sessionId = 'jkr-session-' + (localStorage.getItem('jkr-usuario') || 'anon');

  const enviar = async () => {
    if (!pregunta.trim() || cargando) return;
    const miPregunta = pregunta;
    setPregunta('');
    setMensajes(prev => [...prev, { rol: 'user', texto: miPregunta }]);
    setCargando(true);
    try {
      const data = await agenteService.consultar(miPregunta, sessionId);
      setMensajes(prev => [...prev, { rol: 'agente', texto: data.respuesta }]);
    } catch {
      setMensajes(prev => [...prev, { rol: 'agente', texto: 'Lo siento, no pude procesar tu consulta. Intenta de nuevo.' }]);
    } finally {
      setCargando(false);
    }
  };

  const sugerencias = [
    '¿Qué productos tienen stock bajo?',
    '¿Cuánto vendí hoy?',
    '¿Qué producto se vende más?',
    'Recomiéndame qué comprar',
  ];

  return (
    <>
      {/* Botón flotante */}
      <button
        onClick={() => setAbierto(!abierto)}
        className="fixed bottom-4 left-4 z-40 w-14 h-14 bg-gradient-to-br from-jkr-primary-600 to-jkr-accent-600 rounded-full shadow-2xl flex items-center justify-center text-white hover:scale-105 transition"
      >
        <MessageCircle className="w-7 h-7" />
      </button>

      {/* Panel del chat */}
      {abierto && (
        <div className="fixed bottom-20 left-4 z-50 w-full sm:w-96 h-[500px] bg-white dark:bg-jkr-dark-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-gray-200 dark:border-jkr-dark-700">
          {/* Header */}
          <div className="bg-gradient-to-r from-jkr-primary-600 to-jkr-accent-600 p-4 flex justify-between items-center">
            <div className="flex items-center gap-2 text-white">
              <Bot className="w-5 h-5" />
              <div>
                <p className="font-bold text-sm">Asistente JKR</p>
                <p className="text-xs opacity-80">Impulsado por IA</p>
              </div>
            </div>
            <button onClick={() => setAbierto(false)} className="p-1 hover:bg-white/20 rounded">
              <X className="w-5 h-5 text-white" />
            </button>
          </div>

          {/* Mensajes */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {mensajes.map((m, i) => (
              <div key={i} className={`flex ${m.rol === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] px-3 py-2 rounded-lg text-sm ${
                  m.rol === 'user'
                    ? 'bg-jkr-primary-600 text-white'
                    : 'bg-gray-100 dark:bg-jkr-dark-700 text-gray-900 dark:text-gray-100'
                }`}>
                  {m.texto.split('\n').map((line, j) => (
                    <p key={j} className={j > 0 ? 'mt-1' : ''}>{line}</p>
                  ))}
                </div>
              </div>
            ))}
            {cargando && (
              <div className="flex justify-start">
                <div className="bg-gray-100 dark:bg-jkr-dark-700 px-3 py-2 rounded-lg">
                  <p className="text-sm text-gray-500 dark:text-gray-400 animate-pulse">Escribiendo...</p>
                </div>
              </div>
            )}
          </div>

          {/* Sugerencias */}
          {mensajes.length === 1 && (
            <div className="px-4 pb-2">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Sugerencias:
              </p>
              <div className="flex flex-wrap gap-1">
                {sugerencias.map(s => (
                  <button key={s} onClick={() => setPregunta(s)}
                    className="text-xs px-2 py-1 bg-gray-100 dark:bg-jkr-dark-700 rounded-full hover:bg-gray-200 dark:hover:bg-jkr-dark-600 text-gray-700 dark:text-gray-300">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div className="p-3 border-t border-gray-200 dark:border-jkr-dark-700 flex gap-2">
            <input
              type="text"
              value={pregunta}
              onChange={(e) => setPregunta(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && enviar()}
              placeholder="Pregúntame algo..."
              className="input-field flex-1 text-sm"
              disabled={cargando}
            />
            <button
              onClick={enviar}
              disabled={cargando || !pregunta.trim()}
              className="p-2.5 bg-jkr-primary-600 hover:bg-jkr-primary-700 text-white rounded-lg disabled:opacity-50"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}