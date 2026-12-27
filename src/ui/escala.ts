/**
 * Tamaño de texto ajustable. Las clases de Tailwind (text-[15px], text-sm…) ya traen el tamaño,
 * así que el componente Text lee el tamaño de la clase y, si la escala no es 1, lo pasa agrandado
 * en `style` (que manda sobre la clase en el teléfono y en la web).
 */
import { createContext, useContext } from 'react';
import { StyleSheet, type StyleProp, type TextStyle } from 'react-native';

/** Escala del texto de la app (1 = normal). */
export const EscalaTexto = createContext(1);
export const useEscalaTexto = () => useContext(EscalaTexto);

/** Tamaños de Tailwind con nombre: [letra, alto de línea] en px. */
const CON_NOMBRE: Record<string, readonly [number, number]> = {
  xs: [12, 16],
  sm: [14, 20],
  base: [16, 24],
  lg: [18, 28],
  xl: [20, 28],
  '2xl': [24, 32],
  '3xl': [30, 36],
  '4xl': [36, 40],
};
/** Tamaño por defecto de React Native cuando no hay clase ni estilo. */
export const TAMANO_BASE = 14;

/** Lee el tamaño de letra y el alto de línea (en px) que pide una lista de clases. */
export function medidasDeClase(className?: string): { tamano: number | null; linea: number | null } {
  let tamano: number | null = null;
  let linea: number | null = null;
  for (const c of (className ?? '').split(/\s+/)) {
    if (c.includes(':')) continue; // variantes (dark:, web:…) no cambian el tamaño
    const px = /^text-\[(\d+(?:\.\d+)?)px\]$/.exec(c);
    if (px) tamano = Number(px[1]);
    else if (c.startsWith('text-') && CON_NOMBRE[c.slice(5)]) [tamano, linea] = CON_NOMBRE[c.slice(5)];
    const lh = /^leading-\[(\d+(?:\.\d+)?)px\]$/.exec(c);
    if (lh) linea = Number(lh[1]);
  }
  return { tamano, linea };
}

const redondo = (n: number) => Math.round(n * 2) / 2;

/** Estilo extra para agrandar el texto; null si no hace falta. */
export function estiloEscalado(className: string | undefined, style: StyleProp<TextStyle>, escala: number): TextStyle | null {
  if (escala === 1) return null;
  const propio = (StyleSheet.flatten(style) ?? {}) as TextStyle;
  const clase = medidasDeClase(className);
  const tamano = typeof propio.fontSize === 'number' ? propio.fontSize : (clase.tamano ?? TAMANO_BASE);
  const linea = typeof propio.lineHeight === 'number' ? propio.lineHeight : clase.linea;
  return { fontSize: redondo(tamano * escala), ...(linea ? { lineHeight: redondo(linea * escala) } : null) };
}
