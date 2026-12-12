// src/components/ImagenProducto.jsx
import { useState } from 'react';
import { Package } from 'lucide-react';

export default function ImagenProducto({ src, alt, size = 'md', className = '' }) {
  const [error, setError] = useState(false);

  const sizes = {
    sm: 'w-12 h-12',
    md: 'w-20 h-20',
    lg: 'w-24 h-24 sm:w-20 sm:h-20',
    xl: 'w-32 h-32 sm:w-24 sm:h-24',
  };

  // Si no hay imagen o falló la carga, muestra placeholder
  if (!src || error) {
    return (
      <div className={`${sizes[size]} ${className} rounded-lg bg-gray-100 dark:bg-jkr-dark-700 flex items-center justify-center flex-shrink-0`}>
        <Package className="w-1/2 h-1/2 text-gray-400 dark:text-gray-500" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt || 'Producto'}
      onError={() => setError(true)}
      className={`${sizes[size]} ${className} rounded-lg object-cover border border-gray-200 dark:border-jkr-dark-700 flex-shrink-0 bg-white`}
      loading="lazy"
    />
  );
}