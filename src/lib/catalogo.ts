/** Catálogo de calculadoras: el inicio, el buscador, los favoritos y el historial salen de aquí. */
import type { Ionicons } from '@expo/vector-icons';
import type { Href } from 'expo-router';

import type { Rol } from './roles';

export type ClaveCalc =
  | 'basica'
  | 'cientifica'
  | 'exacta'
  | 'porcentajes'
  | 'impuestos'
  | 'monedas'
  | 'unidades'
  | 'prestamo'
  | 'ahorro'
  | 'propinas'
  | 'margen'
  | 'laboral'
  | 'fechas';

export type Grupo = 'basicas' | 'dinero' | 'negocio' | 'conversores' | 'trabajo';

export type Calculadora = {
  clave: ClaveCalc;
  titulo: string;
  detalle: string;
  icono: keyof typeof Ionicons.glyphMap;
  ruta: Href;
  grupo: Grupo;
  /** Palabras extra para el buscador. */
  palabras: string;
};

export const GRUPOS: { clave: Grupo; titulo: string }[] = [
  { clave: 'basicas', titulo: 'Calcular' },
  { clave: 'dinero', titulo: 'Tu dinero' },
  { clave: 'negocio', titulo: 'Para tu negocio' },
  { clave: 'conversores', titulo: 'Conversores' },
  { clave: 'trabajo', titulo: 'Trabajo y fechas' },
];

export const CALCULADORAS: Calculadora[] = [
  { clave: 'basica', titulo: 'Calculadora', detalle: 'Operaciones con paréntesis y porcentaje', icono: 'calculator', ruta: '/basica', grupo: 'basicas', palabras: 'sumar restar multiplicar dividir expresion' },
  { clave: 'cientifica', titulo: 'Científica', detalle: 'Seno, logaritmo, raíz, factorial', icono: 'flask', ruta: '/cientifica', grupo: 'basicas', palabras: 'sin cos tan log ln raiz potencia pi' },
  { clave: 'exacta', titulo: 'Dos valores exactos', detalle: 'Una operación entre dos números', icono: 'git-compare', ruta: '/exacta', grupo: 'basicas', palabras: 'modulo resto potencia operandos' },
  { clave: 'porcentajes', titulo: 'Porcentajes y descuentos', detalle: 'Cuánto es, qué parte es, rebajas', icono: 'pricetag', ruta: '/porcentajes', grupo: 'dinero', palabras: 'descuento rebaja oferta aumento variacion por ciento' },
  { clave: 'prestamo', titulo: 'Préstamo y cuotas', detalle: 'Cuota fija con tabla de pagos y PDF', icono: 'card', ruta: '/prestamo', grupo: 'dinero', palabras: 'credito banco cuota interes amortizacion frances aleman' },
  { clave: 'ahorro', titulo: 'Ahorro e interés', detalle: 'Interés compuesto y metas', icono: 'trending-up', ruta: '/ahorro', grupo: 'dinero', palabras: 'deposito plazo fijo meta compuesto' },
  { clave: 'propinas', titulo: 'Propina y dividir cuenta', detalle: 'Cuánto pone cada uno', icono: 'people', ruta: '/propinas', grupo: 'dinero', palabras: 'restaurante amigos vaquita repartir' },
  { clave: 'impuestos', titulo: 'IVA e IT', detalle: 'Precio con y sin impuestos', icono: 'receipt', ruta: '/impuestos', grupo: 'negocio', palabras: 'factura iva 13 it 3 impuestos credito fiscal' },
  { clave: 'margen', titulo: 'Margen y precio de venta', detalle: 'Cuánto ganas y a cuánto vender', icono: 'storefront', ruta: '/margen', grupo: 'negocio', palabras: 'ganancia costo utilidad recargo markup equilibrio' },
  { clave: 'monedas', titulo: 'Monedas', detalle: 'Con tu propio tipo de cambio', icono: 'cash', ruta: '/monedas', grupo: 'conversores', palabras: 'dolar euro real cambio divisa' },
  { clave: 'unidades', titulo: 'Unidades', detalle: 'Peso, largo, volumen, arroba, quintal', icono: 'swap-horizontal', ruta: '/unidades', grupo: 'conversores', palabras: 'kilo libra metro litro temperatura arroba quintal' },
  { clave: 'laboral', titulo: 'Aguinaldo y finiquito', detalle: 'Beneficios sociales básicos', icono: 'briefcase', ruta: '/laboral', grupo: 'trabajo', palabras: 'aguinaldo indemnizacion desahucio vacaciones sueldo' },
  { clave: 'fechas', titulo: 'Días entre fechas', detalle: 'Días hábiles, plazos y edad', icono: 'calendar', ruta: '/fechas', grupo: 'trabajo', palabras: 'dias habiles feriados plazo edad antiguedad' },
];

export const calculadora = (clave: string): Calculadora | undefined => CALCULADORAS.find((c) => c.clave === clave);

/** Favoritos con los que empieza cada perfil. */
export const FAVORITOS_INICIALES: Record<Rol, ClaveCalc[]> = {
  personal: ['basica', 'porcentajes', 'monedas', 'prestamo', 'propinas', 'fechas'],
  comercio: ['basica', 'margen', 'impuestos', 'porcentajes', 'unidades', 'prestamo'],
};

const sinTildes = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Busca por nombre, descripción y palabras clave, sin importar tildes ni mayúsculas. */
export function buscarCalculadoras(texto: string, lista: Calculadora[] = CALCULADORAS): Calculadora[] {
  const q = sinTildes(texto.trim());
  if (!q) return lista;
  const partes = q.split(/\s+/);
  return lista.filter((c) => {
    const todo = sinTildes(`${c.titulo} ${c.detalle} ${c.palabras}`);
    return partes.every((p) => todo.includes(p));
  });
}
