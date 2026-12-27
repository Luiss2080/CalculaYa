/** Conversor de unidades con factores exactos, incluidas las medidas de mercado de Bolivia (arroba, quintal, libra). */
import { dec, ErrorCalculo, type Dec, type Valor } from './decimal';

export type Unidad = { clave: string; nombre: string; simbolo: string; factor: string };
export type Categoria = { clave: string; nombre: string; icono: string; unidades: Unidad[] };

const u = (clave: string, nombre: string, simbolo: string, factor: string): Unidad => ({ clave, nombre, simbolo, factor });

/** Cada factor dice cuántas unidades base (la primera) hay en una unidad. */
export const CATEGORIAS: Categoria[] = [
  {
    clave: 'longitud', nombre: 'Longitud', icono: 'resize-outline',
    unidades: [u('m', 'Metro', 'm', '1'), u('km', 'Kilómetro', 'km', '1000'), u('cm', 'Centímetro', 'cm', '0.01'), u('mm', 'Milímetro', 'mm', '0.001'), u('pulg', 'Pulgada', 'in', '0.0254'), u('pie', 'Pie', 'ft', '0.3048'), u('yarda', 'Yarda', 'yd', '0.9144'), u('milla', 'Milla', 'mi', '1609.344'), u('vara', 'Vara', 'vara', '0.8359')],
  },
  {
    clave: 'peso', nombre: 'Peso', icono: 'barbell-outline',
    unidades: [u('kg', 'Kilogramo', 'kg', '1'), u('g', 'Gramo', 'g', '0.001'), u('t', 'Tonelada', 't', '1000'), u('lb', 'Libra', 'lb', '0.45359237'), u('oz', 'Onza', 'oz', '0.028349523125'), u('arroba', 'Arroba', '@', '11.5'), u('quintal', 'Quintal', 'qq', '46')],
  },
  {
    clave: 'volumen', nombre: 'Volumen', icono: 'beaker-outline',
    unidades: [u('l', 'Litro', 'L', '1'), u('ml', 'Mililitro', 'ml', '0.001'), u('m3', 'Metro cúbico', 'm³', '1000'), u('gal', 'Galón (EE. UU.)', 'gal', '3.785411784'), u('taza', 'Taza', 'taza', '0.25'), u('cda', 'Cucharada', 'cda', '0.015')],
  },
  {
    clave: 'area', nombre: 'Superficie', icono: 'grid-outline',
    unidades: [u('m2', 'Metro cuadrado', 'm²', '1'), u('ha', 'Hectárea', 'ha', '10000'), u('km2', 'Kilómetro cuadrado', 'km²', '1000000'), u('cm2', 'Centímetro cuadrado', 'cm²', '0.0001'), u('pie2', 'Pie cuadrado', 'ft²', '0.09290304'), u('acre', 'Acre', 'ac', '4046.8564224')],
  },
  {
    clave: 'velocidad', nombre: 'Velocidad', icono: 'speedometer-outline',
    unidades: [u('kmh', 'Kilómetro por hora', 'km/h', '1'), u('ms', 'Metro por segundo', 'm/s', '3.6'), u('mph', 'Milla por hora', 'mph', '1.609344'), u('nudo', 'Nudo', 'kn', '1.852')],
  },
  {
    clave: 'tiempo', nombre: 'Tiempo', icono: 'time-outline',
    unidades: [u('s', 'Segundo', 's', '1'), u('min', 'Minuto', 'min', '60'), u('h', 'Hora', 'h', '3600'), u('dia', 'Día', 'd', '86400'), u('semana', 'Semana', 'sem', '604800'), u('mes', 'Mes (30 días)', 'mes', '2592000'), u('ano', 'Año (365 días)', 'año', '31536000')],
  },
  {
    clave: 'datos', nombre: 'Datos', icono: 'server-outline',
    unidades: [u('mb', 'Megabyte', 'MB', '1'), u('kb', 'Kilobyte', 'KB', '0.001'), u('gb', 'Gigabyte', 'GB', '1000'), u('tb', 'Terabyte', 'TB', '1000000'), u('mib', 'Mebibyte', 'MiB', '1.048576'), u('gib', 'Gibibyte', 'GiB', '1073.741824')],
  },
  {
    clave: 'temperatura', nombre: 'Temperatura', icono: 'thermometer-outline',
    unidades: [u('c', 'Grado Celsius', '°C', '1'), u('f', 'Grado Fahrenheit', '°F', '1'), u('k', 'Kelvin', 'K', '1')],
  },
];

export const categoria = (clave: string): Categoria => CATEGORIAS.find((c) => c.clave === clave) ?? CATEGORIAS[0];

function aCelsius(v: Dec, de: string): Dec {
  if (de === 'f') return v.minus(32).times(5).div(9);
  if (de === 'k') return v.minus('273.15');
  return v;
}

function desdeCelsius(c: Dec, a: string): Dec {
  if (a === 'f') return c.times(9).div(5).plus(32);
  if (a === 'k') return c.plus('273.15');
  return c;
}

/** Convierte un valor entre dos unidades de la misma categoría. */
export function convertirUnidad(valor: Valor, cat: string, de: string, a: string): Dec {
  const v = dec(valor);
  const c = categoria(cat);
  if (c.clave === 'temperatura') {
    const celsius = aCelsius(v, de);
    if (celsius.lt('-273.15')) throw new ErrorCalculo('No hay temperaturas por debajo del cero absoluto');
    return desdeCelsius(celsius, a);
  }
  const ud = c.unidades.find((x) => x.clave === de);
  const ua = c.unidades.find((x) => x.clave === a);
  if (!ud || !ua) throw new ErrorCalculo('Unidad desconocida');
  if (v.isNegative() && c.clave !== 'tiempo') throw new ErrorCalculo('El valor no puede ser negativo');
  return v.times(ud.factor).div(ua.factor);
}
