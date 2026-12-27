/** HTML de los PDF (tabla de amortización y proyección de ahorro). Sin dependencias de la app: se prueba en Jest. */
import { conMiles } from '../calc/decimal';
import type { FilaAhorro } from '../calc/ahorro';
import type { Plan } from '../calc/prestamo';

export const escapar = (t: string) => t.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const ESTILO = `
  body { font-family: -apple-system, 'Segoe UI', Roboto, sans-serif; color: #0f172a; margin: 0; padding: 28px; }
  .banda { background: linear-gradient(90deg, #0f766e, #14b8a6 60%, #2563eb); color: #fff; border-radius: 18px; padding: 18px 22px; }
  .banda h1 { margin: 0; font-size: 22px; } .banda p { margin: 4px 0 0; opacity: .92; font-size: 13px; }
  h2 { font-size: 15px; border-left: 4px solid #14b8a6; padding-left: 8px; margin: 22px 0 8px; }
  .datos { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
  .dato { background: #f1f5f9; border-radius: 14px; padding: 10px 12px; } .dato b { display: block; font-size: 16px; } .dato span { color: #64748b; font-size: 12px; }
  table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
  th { text-align: right; color: #64748b; font-weight: 600; border-bottom: 1px solid #e2e8f0; padding: 6px 4px; } th:first-child, td:first-child { text-align: left; }
  td { border-bottom: 1px solid #f1f5f9; padding: 6px 4px; text-align: right; } tr:nth-child(even) td { background: #f8fafc; }
  .total td { font-weight: 800; background: #ccfbf1 !important; }
  .pie { margin-top: 26px; color: #64748b; font-size: 11px; text-align: center; }
`;

function pagina(titulo: string, cuerpo: string, generado: string): string {
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>${escapar(titulo)}</title><style>${ESTILO}</style></head><body>${cuerpo}<p class="pie">Generado con CalculaYa el ${escapar(generado)}. Cálculo referencial: confirma las condiciones con tu entidad financiera.</p></body></html>`;
}

const bs = (v: Parameters<typeof conMiles>[0]) => `Bs ${conMiles(v)}`;

export type DatosPdfPrestamo = { titulo: string; monto: string; tasa: string; plazo: string; sistema: string; frecuencia: string; tea: string };

export function htmlPrestamo(d: DatosPdfPrestamo, plan: Plan, generado: string): string {
  const filas = plan.filas.map((f) => `<tr><td>${f.numero}</td><td>${bs(f.cuota)}</td><td>${bs(f.interes)}</td><td>${bs(f.capital)}</td><td>${bs(f.saldo)}</td></tr>`).join('');
  const cuerpo = `
    <div class="banda"><h1>${escapar(d.titulo)}</h1><p>Tabla de amortización · sistema ${escapar(d.sistema)} · pagos ${escapar(d.frecuencia)}</p></div>
    <h2>Resumen</h2>
    <div class="datos">
      <div class="dato"><span>Monto</span><b>${escapar(d.monto)}</b></div>
      <div class="dato"><span>Tasa nominal anual</span><b>${escapar(d.tasa)}</b></div>
      <div class="dato"><span>Plazo</span><b>${escapar(d.plazo)}</b></div>
      <div class="dato"><span>Primera cuota</span><b>${bs(plan.cuotaInicial)}</b></div>
      <div class="dato"><span>Total de intereses</span><b>${bs(plan.totalInteres)}</b></div>
      <div class="dato"><span>Tasa efectiva anual</span><b>${escapar(d.tea)}</b></div>
    </div>
    <h2>Cuotas</h2>
    <table><tr><th>N.º</th><th>Cuota</th><th>Interés</th><th>Capital</th><th>Saldo</th></tr>${filas}
    <tr class="total"><td>Total</td><td>${bs(plan.totalPagado)}</td><td>${bs(plan.totalInteres)}</td><td>${bs(plan.totalPagado.minus(plan.totalInteres))}</td><td></td></tr></table>`;
  return pagina(`Préstamo ${d.titulo}`, cuerpo, generado);
}

export function htmlAhorro(titulo: string, resumen: { etiqueta: string; valor: string }[], filas: FilaAhorro[], generado: string): string {
  const datos = resumen.map((r) => `<div class="dato"><span>${escapar(r.etiqueta)}</span><b>${escapar(r.valor)}</b></div>`).join('');
  const tabla = filas.map((f) => `<tr><td>Año ${f.ano}</td><td>${bs(f.aportado)}</td><td>${bs(f.interes)}</td><td>${bs(f.saldo)}</td></tr>`).join('');
  const cuerpo = `
    <div class="banda"><h1>${escapar(titulo)}</h1><p>Proyección de ahorro con interés compuesto</p></div>
    <h2>Resumen</h2><div class="datos">${datos}</div>
    <h2>Año por año</h2>
    <table><tr><th>Año</th><th>Aportado</th><th>Intereses ganados</th><th>Saldo</th></tr>${tabla}</table>`;
  return pagina(titulo, cuerpo, generado);
}
