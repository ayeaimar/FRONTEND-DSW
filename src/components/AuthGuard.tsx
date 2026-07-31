'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [autorizado, setAutorizado] = useState(false);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    // Verificamos el token solo en el entorno del navegador
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');

      if (!token) {
        router.replace('/login');
      } else {
        setAutorizado(true);
      }
      setCargando(false);
    }
  }, [router]);

  // Mientras evalúa la sesión, muestra la pantalla de carga limpia
  if (cargando || !autorizado) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center text-white font-sans">
        <div className="flex items-center gap-3 bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-xl">
          <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-sm font-medium text-gray-200">Verificando sesión...</span>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}