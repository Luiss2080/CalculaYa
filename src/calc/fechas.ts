/** Fechas en formato local «AAAA-MM-DD» (nunca toISOString, que usa la hora de Greenwich). */
import { ErrorCalculo } from './decimal';

const dos = (n: number) => String(n).padStart(2, '0');

/** Fecha local de hoy en «AAAA-MM-DD». */
export function hoyISO(ahora: Date = new Date()): string {
  return `${ahora.getFullYear()}-${dos(ahora.getMonth() + 1)}-${dos(ahora.getDate())}`;
}

/** Lee «AAAA-MM-DD» como un día (en UTC solo para contar días sin el efecto de los husos). */
export function leerFecha(iso: string): Date {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) throw new ErrorCalculo('Escribe la fecha como AAAA-MM-DD');
  const [a, mes, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const f = new Date(Date.UTC(a, mes - 1, d));
  if (f.getUTCMonth() !== mes - 1 || f.getUTCDate() !== d) throw new ErrorCalculo('Esa fecha no existe');
  return f;
}

export const aISO = (f: Date) => `${f.getUTCFullYear()}-${dos(f.getUTCMonth() + 1)}-${dos(f.getUTCDate())}`;
const DIA = 86_400_000;

/** Días de «desde» a «hasta» (negativo si «hasta» es anterior). */
export const diasEntre = (desde: string, hasta: string): number => Math.round((leerFecha(hasta).getTime() - leerFecha(desde).getTime()) / DIA);

export function sumarDias(iso: string, dias: number): string {
  return aISO(new Date(leerFecha(iso).getTime() + dias * DIA));
}

/** Domingo de Pascua (algoritmo de Meeus para el calendario gregoriano). */
export function pascua(ano: number): string {
  const a = ano % 19;
  const b = Math.floor(ano / 100);
  const c = ano % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31);
  const dia = ((h + l - 7 * m + 114) % 31) + 1;
  return `${ano}-${dos(mes)}-${dos(dia)}`;
}

/** Feriados nacionales de Bolivia de un año (fijos y móviles). No incluye los departamentales. */
export function feriadosBolivia(ano: number): { fecha: string; nombre: string }[] {
  const p = pascua(ano);
  const lista = [
    { fecha: `${ano}-01-01`, nombre: 'Año Nuevo' },
    { fecha: `${ano}-01-22`, nombre: 'Día del Estado Plurinacional' },
    { fecha: sumarDias(p, -48), nombre: 'Lunes de Carnaval' },
    { fecha: sumarDias(p, -47), nombre: 'Martes de Carnaval' },
    { fecha: sumarDias(p, -2), nombre: 'Viernes Santo' },
    { fecha: `${ano}-05-01`, nombre: 'Día del Trabajo' },
    { fecha: sumarDias(p, 60), nombre: 'Corpus Christi' },
    { fecha: `${ano}-06-21`, nombre: 'Año Nuevo Andino Amazónico' },
    { fecha: `${ano}-08-06`, nombre: 'Día de la Patria' },
    { fecha: `${ano}-11-02`, nombre: 'Día de Todos los Difuntos' },
    { fecha: `${ano}-12-25`, nombre: 'Navidad' },
  ];
  return lista.sort((x, y) => x.fecha.localeCompare(y.fecha));
}

/**
 * Días hábiles entre dos fechas, contando la de inicio y sin contar la final
 * (lunes a viernes, y si se pide, sin feriados nacionales).
 */
export function diasHabiles(desde: string, hasta: string, sinFeriados = true): number {
  let a = leerFecha(desde).getTime();
  let b = leerFecha(hasta).getTime();
  const signo = b < a ? -1 : 1;
  if (signo < 0) [a, b] = [b, a];
  const feriados = new Set<string>();
  let total = 0;
  for (let t = a; t < b; t += DIA) {
    const f = new Date(t);
    const ano = f.getUTCFullYear();
    if (sinFeriados && !feriados.has(`a${ano}`)) {
      feriadosBolivia(ano).forEach((x) => feriados.add(x.fecha));
      feriados.add(`a${ano}`);
    }
    const dia = f.getUTCDay();
    if (dia !== 0 && dia !== 6 && !feriados.has(aISO(f))) total++;
  }
  return total * signo;
}

export type Tiempo = { anos: number; meses: number; dias: number };

/** Tiempo transcurrido en años, meses y días (edad o antigüedad). */
export function tiempoEntre(desde: string, hasta: string): Tiempo {
  const a = leerFecha(desde);
  const b = leerFecha(hasta);
  if (b < a) throw new ErrorCalculo('La fecha final es anterior a la inicial');
  let anos = b.getUTCFullYear() - a.getUTCFullYear();
  let meses = b.getUTCMonth() - a.getUTCMonth();
  let dias = b.getUTCDate() - a.getUTCDate();
  if (dias < 0) {
    meses--;
    dias += new Date(Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), 0)).getUTCDate();
  }
  if (meses < 0) {
    anos--;
    meses += 12;
  }
  return { anos, meses, dias };
}

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;
export const textoTiempo = (t: Tiempo) => [plural(t.anos, 'año', 'años'), plural(t.meses, 'mes', 'meses'), plural(t.dias, 'día', 'días')].join(', ');

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
/** «26 dic 2026». */
export function fechaCorta(iso: string): string {
  const f = leerFecha(iso.slice(0, 10));
  return `${f.getUTCDate()} ${MESES[f.getUTCMonth()]} ${f.getUTCFullYear()}`;
}
export const diaSemana = (iso: string) => DIAS[leerFecha(iso).getUTCDay()];

/** Lee una fecha escrita como «DD/MM/AAAA» (o «D-M-AAAA», o «AAAA-MM-DD»); null si no es válida. */
export function leerFechaTexto(texto: string): string | null {
  const t = texto.trim();
  let iso: string | null = null;
  const dma = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(t);
  if (dma) iso = `${dma[3]}-${dos(Number(dma[2]))}-${dos(Number(dma[1]))}`;
  else if (/^\d{4}-\d{2}-\d{2}$/.test(t)) iso = t;
  if (!iso) return null;
  try {
    leerFecha(iso);
    return iso;
  } catch {
    return null;
  }
}

/** «2026-12-26» → «26/12/2026», para escribir en un campo. */
export const fechaParaCampo = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;

/** Próximo aniversario de una fecha (cumpleaños o ingreso) a partir de «hoy»; null si es 29 de febrero y el año no es bisiesto. */
export function proximoAniversario(desde: string, hoy: string): string | null {
  for (const ano of [Number(hoy.slice(0, 4)), Number(hoy.slice(0, 4)) + 1]) {
    const f = `${ano}${desde.slice(4, 10)}`;
    if (f > hoy && leerFechaTexto(f)) return f;
  }
  return null;
}

/** Suma días hábiles (lunes a viernes, y sin feriados si se pide) a una fecha; acepta negativos. */
export function sumarHabiles(desde: string, dias: number, sinFeriados = true): string {
  let fin = desde;
  let contados = 0;
  const paso = dias >= 0 ? 1 : -1;
  while (contados < Math.abs(dias)) {
    fin = sumarDias(fin, paso);
    if (diasHabiles(fin, sumarDias(fin, 1), sinFeriados) === 1) contados++;
  }
  return fin;
}
