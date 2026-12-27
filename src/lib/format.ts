/** Redondea a centavos (evita 0,1 + 0,2 = 0,30000000000000004). */
export function redondear(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

/** Formatea un monto en bolivianos: 1234.5 -> "Bs 1.234,50". */
export function formatearMonto(valor: number): string {
  const negativo = valor < 0;
  const [entero, decimales] = Math.abs(redondear(valor)).toFixed(2).split('.');
  const miles = entero.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${negativo ? '-' : ''}Bs ${miles},${decimales}`;
}

/** Versión corta para chips y gráficos: sin centavos cuando son cero (1200 -> "Bs 1.200"). */
export function montoCorto(valor: number): string {
  const r = redondear(valor);
  if (!Number.isInteger(r)) return formatearMonto(r);
  const miles = String(Math.abs(r)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${r < 0 ? '-' : ''}Bs ${miles}`;
}

/** Lee un monto escrito por el usuario ("12,50", "12.5", "1.200,00"); NaN si no es un número. */
export function leerMonto(texto: string): number {
  let t = texto.trim().replace(/\s|Bs/gi, '');
  if (!t) return Number.NaN;
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  if (!/^\d+(\.\d+)?$/.test(t)) return Number.NaN;
  return Number(t);
}

/** Monto para escribir en un campo: 12.5 -> "12,50"; 10 -> "10". */
export function montoParaCampo(valor: number): string {
  const r = redondear(valor);
  return Number.isInteger(r) ? String(r) : r.toFixed(2).replace('.', ',');
}

/** Fecha local en formato AAAA-MM-DD (sin desfase de zona horaria). */
export function hoyISO(fecha: Date = new Date()): string {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

/** Hora local HH:MM. */
export function horaActual(fecha: Date = new Date()): string {
  return `${String(fecha.getHours()).padStart(2, '0')}:${String(fecha.getMinutes()).padStart(2, '0')}`;
}

/** Iniciales para avatares: «María Fernanda Rojas» -> «MR». */
export function iniciales(nombre: string): string {
  const partes = nombre.trim().split(/\s+/).filter(Boolean);
  if (!partes.length) return '?';
  const primera = partes[0].charAt(0);
  const ultima = partes.length > 1 ? partes[partes.length - 1].charAt(0) : '';
  return (primera + ultima).toUpperCase();
}

/** Fecha y hora local «AAAA-MM-DD HH:MM:SS» para guardar en la base (sin desfase de zona horaria). */
export function ahoraLocal(fecha: Date = new Date()): string {
  const s = String(fecha.getSeconds()).padStart(2, '0');
  return `${hoyISO(fecha)} ${horaActual(fecha)}:${s}`;
}
