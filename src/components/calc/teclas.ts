import type { Tecla } from './Teclado';

/** Teclas de números y operaciones, con el separador decimal elegido. */
export function tecladoBasico(separador: 'coma' | 'punto'): Tecla[][] {
  const dec = separador === 'coma' ? ',' : '.';
  return [
    [
      { texto: 'C', accion: 'limpiar', tipo: 'suave', etiqueta: 'Borrar todo' },
      { texto: '(', valor: '(', tipo: 'op', etiqueta: 'Abrir paréntesis' },
      { texto: ')', valor: ')', tipo: 'op', etiqueta: 'Cerrar paréntesis' },
      { texto: '⌫', accion: 'borrar', tipo: 'op', icono: 'backspace-outline', etiqueta: 'Borrar el último' },
    ],
    [{ texto: '7', valor: '7' }, { texto: '8', valor: '8' }, { texto: '9', valor: '9' }, { texto: '÷', valor: '÷', tipo: 'op', etiqueta: 'Dividir' }],
    [{ texto: '4', valor: '4' }, { texto: '5', valor: '5' }, { texto: '6', valor: '6' }, { texto: '×', valor: '×', tipo: 'op', etiqueta: 'Multiplicar' }],
    [{ texto: '1', valor: '1' }, { texto: '2', valor: '2' }, { texto: '3', valor: '3' }, { texto: '−', valor: '−', tipo: 'op', etiqueta: 'Restar' }],
    [{ texto: '0', valor: '0' }, { texto: dec, valor: dec, etiqueta: 'Coma decimal' }, { texto: '%', valor: '%', tipo: 'op', etiqueta: 'Por ciento' }, { texto: '+', valor: '+', tipo: 'op', etiqueta: 'Sumar' }],
    [
      { texto: 'Ans', valor: 'Ans', tipo: 'fn', etiqueta: 'Resultado anterior' },
      { texto: '=', accion: 'igual', tipo: 'igual', icono: 'checkmark', etiqueta: 'Calcular', doble: true },
    ],
  ];
}

/** Funciones de la científica (van arriba del teclado básico). */
export const TECLAS_CIENTIFICAS: Tecla[][] = [
  [
    { texto: 'sin', valor: 'sin(', tipo: 'fn', etiqueta: 'Seno' },
    { texto: 'cos', valor: 'cos(', tipo: 'fn', etiqueta: 'Coseno' },
    { texto: 'tan', valor: 'tan(', tipo: 'fn', etiqueta: 'Tangente' },
    { texto: 'π', valor: 'π', tipo: 'fn', etiqueta: 'Pi' },
    { texto: 'e', valor: 'e', tipo: 'fn', etiqueta: 'Número e' },
  ],
  [
    { texto: 'asin', valor: 'asin(', tipo: 'fn', etiqueta: 'Arco seno' },
    { texto: 'acos', valor: 'acos(', tipo: 'fn', etiqueta: 'Arco coseno' },
    { texto: 'atan', valor: 'atan(', tipo: 'fn', etiqueta: 'Arco tangente' },
    { texto: 'ln', valor: 'ln(', tipo: 'fn', etiqueta: 'Logaritmo natural' },
    { texto: 'log', valor: 'log(', tipo: 'fn', etiqueta: 'Logaritmo en base 10' },
  ],
  [
    { texto: '√', valor: '√(', tipo: 'fn', etiqueta: 'Raíz cuadrada' },
    { texto: '∛', valor: '∛(', tipo: 'fn', etiqueta: 'Raíz cúbica' },
    { texto: 'x²', valor: '^2', tipo: 'fn', etiqueta: 'Al cuadrado' },
    { texto: 'xʸ', valor: '^', tipo: 'fn', etiqueta: 'Potencia' },
    { texto: 'n!', valor: '!', tipo: 'fn', etiqueta: 'Factorial' },
  ],
  [
    { texto: 'mod', valor: 'mod', tipo: 'fn', etiqueta: 'Módulo' },
    { texto: '|x|', valor: 'abs(', tipo: 'fn', etiqueta: 'Valor absoluto' },
    { texto: 'eˣ', valor: 'exp(', tipo: 'fn', etiqueta: 'e elevado a' },
    { texto: 'x³', valor: '^3', tipo: 'fn', etiqueta: 'Al cubo' },
    { texto: '1/x', valor: '^(−1)', tipo: 'fn', etiqueta: 'Inverso' },
  ],
];
