import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

/**
 * Estado del formulario de una calculadora. Si se abrió desde el historial («Volver a calcular»),
 * empieza con los datos guardados; si no, con los valores iniciales.
 */
export function useDatos<T extends Record<string, string | boolean>>(inicial: T): [T, <K extends keyof T>(clave: K, valor: T[K]) => void, (d: T) => void] {
  const { datos } = useLocalSearchParams<{ datos?: string }>();
  const [estado, setEstado] = useState<T>(() => {
    if (!datos) return inicial;
    try {
      const leido = JSON.parse(datos) as Partial<T>;
      const limpio = Object.fromEntries(Object.entries(leido).filter(([k, v]) => k in inicial && typeof v === typeof inicial[k]));
      return { ...inicial, ...limpio };
    } catch {
      return inicial;
    }
  });
  const cambiar = <K extends keyof T>(clave: K, valor: T[K]) => setEstado((e) => ({ ...e, [clave]: valor }));
  return [estado, cambiar, setEstado];
}
