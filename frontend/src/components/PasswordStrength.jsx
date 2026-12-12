export default function PasswordStrength({ password }) {
  const calcularFuerza = (pwd) => {
    if (!pwd) return { nivel: 0, texto: '', color: '' };
    let puntos = 0;
    if (pwd.length >= 6) puntos++;
    if (pwd.length >= 10) puntos++;
    if (/[A-Z]/.test(pwd)) puntos++;
    if (/[0-9]/.test(pwd)) puntos++;
    if (/[^A-Za-z0-9]/.test(pwd)) puntos++;

    if (puntos <= 2) return { nivel: 1, texto: 'Débil', color: 'bg-red-500' };
    if (puntos <= 3) return { nivel: 2, texto: 'Intermedia', color: 'bg-yellow-500' };
    return { nivel: 3, texto: 'Fuerte', color: 'bg-green-500' };
  };

  const { nivel, texto, color } = calcularFuerza(password);

  return (
    <div className="mt-2">
      <div className="flex gap-1 h-2">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className={`flex-1 rounded ${i <= nivel ? color : 'bg-gray-200'}`}
          />
        ))}
      </div>
      {password && (
        <p className="text-xs mt-1 font-medium">
          Seguridad: <span className="font-bold">{texto}</span>
        </p>
      )}
    </div>
  );
}