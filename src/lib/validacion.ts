/** Validaciones de formularios con mensajes claros. */
import { leerNumero, type Dec } from '../calc/decimal';

export const MENSAJE_VACIO = 'Completa este campo';

export function validarNombre(texto: string, { minimo = 2, maximo = 60 }: { minimo?: number; maximo?: number } = {}): string | null {
  const t = texto.trim();
  if (!t) return MENSAJE_VACIO;
  if (t.length < minimo) return `Usa al menos ${minimo} caracteres`;
  if (t.length > maximo) return `Usa como máximo ${maximo} caracteres`;
  return null;
}

type Reglas = { minimo?: number; maximo?: number; positivo?: boolean; entero?: boolean; opcional?: boolean };

/** Lee un número de un campo con sus reglas; devuelve el valor o el mensaje de error. */
export function validarNumero(texto: string, r: Reglas = {}): { valor: Dec } | { error: string } {
  if (!texto.trim()) return r.opcional ? { valor: leerNumero('0')! } : { error: MENSAJE_VACIO };
  const v = leerNumero(texto);
  if (!v) return { error: 'Escribe un número, por ejemplo 25,50' };
  if (r.positivo && v.lte(0)) return { error: 'Tiene que ser mayor que cero' };
  if (r.minimo !== undefined && v.lt(r.minimo)) return { error: `Tiene que ser al menos ${String(r.minimo).replace('.', ',')}` };
  if (r.maximo !== undefined && v.gt(r.maximo)) return { error: `No puede pasar de ${String(r.maximo).replace('.', ',')}` };
  if (r.entero && !v.isInteger()) return { error: 'Escribe un número entero' };
  return { valor: v };
}

/**
 * Valida varios campos a la vez: devuelve los valores o los errores por campo
 * (para mostrar todos los errores juntos, no de a uno).
 */
export function validarCampos<K extends string>(campos: Record<K, [string, Reglas?]>): { ok: true; valores: Record<K, Dec> } | { ok: false; errores: Partial<Record<K, string>> } {
  const valores = {} as Record<K, Dec>;
  const errores: Partial<Record<K, string>> = {};
  for (const clave of Object.keys(campos) as K[]) {
    const [texto, reglas] = campos[clave];
    const r = validarNumero(texto, reglas);
    if ('error' in r) errores[clave] = r.error;
    else valores[clave] = r.valor;
  }
  return Object.keys(errores).length ? { ok: false, errores } : { ok: true, valores };
}
