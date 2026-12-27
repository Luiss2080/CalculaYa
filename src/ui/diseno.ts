import { useWindowDimensions } from 'react-native';

/** Desde este ancho la app se arma como tablet: contenido centrado y grillas. */
export const ANCHO_TABLET = 768;
/** Ancho máximo del contenido en pantallas grandes. */
export const ANCHO_CONTENIDO = 960;
/** Ancho máximo de hojas inferiores y diálogos. */
export const ANCHO_HOJA = 560;

export type Diseno = {
  ancho: number;
  alto: number;
  esTablet: boolean;
  /** Columnas para listas de tarjetas: 1 en celular, 2 en tablet, 3 en pantallas muy anchas. */
  columnas: 1 | 2 | 3;
  /** Ancho útil del contenido (sin márgenes laterales). */
  anchoUtil: number;
};

/** Medidas de la ventana al momento (cambian al girar el teléfono o redimensionar el navegador). */
export function useDiseno(): Diseno {
  const { width, height } = useWindowDimensions();
  const esTablet = width >= ANCHO_TABLET;
  const columnas = width >= 1200 ? 3 : esTablet ? 2 : 1;
  const anchoUtil = Math.min(width, ANCHO_CONTENIDO) - 32;
  return { ancho: width, alto: height, esTablet, columnas, anchoUtil };
}

/** Ancho de cada celda de una grilla con `columnas` y un espacio `hueco` entre celdas. */
export function anchoCelda(anchoUtil: number, columnas: number, hueco = 16): number {
  return Math.floor((anchoUtil - hueco * (columnas - 1)) / columnas);
}
