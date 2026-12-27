/** Separa una expresión («2×(3+4)%», «sin(30)+√2») en piezas para el evaluador. */
import { ErrorCalculo } from './decimal';

export type Token =
  | { tipo: 'num'; valor: string }
  | { tipo: 'op'; valor: '+' | '-' | '*' | '/' | '^' | 'mod' }
  | { tipo: 'post'; valor: '!' | '%' }
  | { tipo: 'abre' }
  | { tipo: 'cierra' }
  | { tipo: 'const'; valor: 'pi' | 'e' | 'ans' }
  | { tipo: 'fn'; valor: Funcion };

export const FUNCIONES = ['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'ln', 'log', 'sqrt', 'cbrt', 'abs', 'exp'] as const;
export type Funcion = (typeof FUNCIONES)[number];

const SINONIMOS: Record<string, Funcion> = { '√': 'sqrt', '∛': 'cbrt', sen: 'sin', asen: 'asin' };
const OPERADORES: Record<string, Token> = {
  '+': { tipo: 'op', valor: '+' },
  '-': { tipo: 'op', valor: '-' },
  '−': { tipo: 'op', valor: '-' },
  '*': { tipo: 'op', valor: '*' },
  '×': { tipo: 'op', valor: '*' },
  '·': { tipo: 'op', valor: '*' },
  '/': { tipo: 'op', valor: '/' },
  '÷': { tipo: 'op', valor: '/' },
  '^': { tipo: 'op', valor: '^' },
  '!': { tipo: 'post', valor: '!' },
  '%': { tipo: 'post', valor: '%' },
  '(': { tipo: 'abre' },
  ')': { tipo: 'cierra' },
  π: { tipo: 'const', valor: 'pi' },
};

export function separar(texto: string): Token[] {
  const t = texto.replace(/\s+/g, '');
  const salida: Token[] = [];
  let i = 0;
  while (i < t.length) {
    const c = t[i];
    // Número: dígitos con coma o punto decimal y exponente opcional (1.5E-3).
    const num = /^(\d+[.,]?\d*|[.,]\d+)(E[-+]?\d+)?/i.exec(t.slice(i));
    if (num && /[\d.,]/.test(c)) {
      salida.push({ tipo: 'num', valor: num[0].replace(',', '.') });
      i += num[0].length;
      continue;
    }
    if (OPERADORES[c]) {
      salida.push(OPERADORES[c]);
      i++;
      continue;
    }
    if (SINONIMOS[c]) {
      salida.push({ tipo: 'fn', valor: SINONIMOS[c] });
      i++;
      continue;
    }
    const palabra = /^[a-zA-Z]+/.exec(t.slice(i))?.[0].toLowerCase();
    if (palabra) {
      // La palabra más larga conocida al inicio (asin antes que sin; «mod» es operador).
      const conocida = ['mod', 'ans', 'pi', ...FUNCIONES, ...Object.keys(SINONIMOS)].filter((p) => palabra.startsWith(p)).sort((a, b) => b.length - a.length)[0];
      if (conocida === 'mod') salida.push({ tipo: 'op', valor: 'mod' });
      else if (conocida === 'pi' || conocida === 'ans') salida.push({ tipo: 'const', valor: conocida });
      else if (conocida) salida.push({ tipo: 'fn', valor: SINONIMOS[conocida] ?? (conocida as Funcion) });
      else if (palabra.startsWith('e')) {
        salida.push({ tipo: 'const', valor: 'e' });
        i += 1;
        continue;
      } else throw new ErrorCalculo(`No conozco «${palabra}»`);
      i += conocida.length;
      continue;
    }
    throw new ErrorCalculo(`Carácter no válido: «${c}»`);
  }
  return salida;
}
