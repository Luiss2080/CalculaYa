/** Tema de la app (Claro, Oscuro o Sistema) y tamaño del texto, elegidos en Preferencias. */
import { colorScheme } from 'nativewind';
import { Platform } from 'react-native';

export type Tema = 'claro' | 'oscuro' | 'sistema';
export const TEMAS: readonly Tema[] = ['claro', 'oscuro', 'sistema'];

export type TamanoTexto = 'normal' | 'grande' | 'muy_grande';
export const TAMANOS_TEXTO: readonly TamanoTexto[] = ['normal', 'grande', 'muy_grande'];
/** Cuánto se agranda la letra en cada opción. */
export const ESCALA_TEXTO: Record<TamanoTexto, number> = { normal: 1, grande: 1.15, muy_grande: 1.3 };

/** Esquema que corresponde al tema, según lo que pida el sistema. */
export function esquemaDe(tema: Tema, sistemaOscuro: boolean): 'light' | 'dark' {
  if (tema === 'sistema') return sistemaOscuro ? 'dark' : 'light';
  return tema === 'oscuro' ? 'dark' : 'light';
}

/**
 * Aplica el tema a NativeWind (clase «dark» y variables). En web el modo «clase» no sigue al
 * sistema por sí solo, así que se escucha prefers-color-scheme. Devuelve cómo dejar de escuchar.
 */
export function aplicarTema(tema: Tema): () => void {
  if (Platform.OS !== 'web') {
    colorScheme.set(tema === 'sistema' ? 'system' : esquemaDe(tema, false));
    return () => undefined;
  }
  const consulta = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  const poner = () => colorScheme.set(esquemaDe(tema, !!consulta?.matches));
  poner();
  if (tema !== 'sistema' || !consulta) return () => undefined;
  consulta.addEventListener('change', poner);
  return () => consulta.removeEventListener('change', poner);
}
