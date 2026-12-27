/** Avisos de la app (notificaciones dentro de la app): se calculan con tus datos, sin servidor. */
import type { Tasa } from '../calc/monedas';
import { diasEntre, feriadosBolivia, fechaCorta, diaSemana } from '../calc/fechas';
import type { Href } from 'expo-router';

export type TipoAviso = 'tasa' | 'feriado' | 'aguinaldo' | 'respaldo';

export type AvisoApp = {
  /** Cambia si cambia la situación: así un aviso leído vuelve si se repite. */
  clave: string;
  tipo: TipoAviso;
  titulo: string;
  detalle: string;
  ruta: Href;
  /** Más alto = más urgente (para ordenar). */
  peso: number;
};

export type DatosAvisos = {
  hoy: string;
  tasas: Tasa[];
  /** Fecha del último respaldo (AAAA-MM-DD) o null si nunca. */
  ultimoRespaldo: string | null;
  totalHistorial: number;
};

export type OpcionesAvisos = { avisarTasas: boolean; diasTasaVieja: number; avisarFeriados: boolean };

export function generarAvisos(d: DatosAvisos, o: OpcionesAvisos): AvisoApp[] {
  const avisos: AvisoApp[] = [];
  if (o.avisarTasas) {
    for (const t of d.tasas) {
      if (t.codigo === 'BOB') continue;
      if (!t.actualizado) {
        avisos.push({ clave: `tasa:${t.codigo}:ejemplo`, tipo: 'tasa', titulo: `Pon tu tipo de cambio del ${t.nombre.toLowerCase()}`, detalle: 'Ahora tiene un valor de ejemplo. Escribe la cotización que tú usas.', ruta: '/tasas', peso: 200 });
        continue;
      }
      const dias = diasEntre(t.actualizado.slice(0, 10), d.hoy);
      if (dias >= o.diasTasaVieja) {
        avisos.push({ clave: `tasa:${t.codigo}:${t.actualizado}`, tipo: 'tasa', titulo: `El ${t.nombre.toLowerCase()} lleva ${dias} días sin actualizar`, detalle: `Lo pusiste en Bs ${t.bs.replace('.', ',')} el ${fechaCorta(t.actualizado)}.`, ruta: '/tasas', peso: 250 + dias });
      }
    }
  }
  if (o.avisarFeriados) {
    const ano = Number(d.hoy.slice(0, 4));
    for (const f of [...feriadosBolivia(ano), ...feriadosBolivia(ano + 1)]) {
      const faltan = diasEntre(d.hoy, f.fecha);
      if (faltan < 0 || faltan > 14) continue;
      const cuando = faltan === 0 ? 'Hoy' : faltan === 1 ? 'Mañana' : `En ${faltan} días`;
      avisos.push({ clave: `feriado:${f.fecha}`, tipo: 'feriado', titulo: `${cuando}: ${f.nombre}`, detalle: `Feriado nacional el ${diaSemana(f.fecha)} ${fechaCorta(f.fecha)}. Cuenta tus días hábiles.`, ruta: '/fechas', peso: 150 - faltan });
    }
  }
  const mes = d.hoy.slice(5, 7);
  const dia = Number(d.hoy.slice(8, 10));
  if ((mes === '11' && dia >= 15) || (mes === '12' && dia <= 20)) {
    avisos.push({ clave: `aguinaldo:${d.hoy.slice(0, 4)}`, tipo: 'aguinaldo', titulo: 'Temporada de aguinaldo', detalle: 'Se paga hasta el 20 de diciembre. Calcula cuánto te toca o cuánto pagar.', ruta: '/laboral', peso: 120 });
  }
  if (d.totalHistorial >= 5) {
    const dias = d.ultimoRespaldo ? diasEntre(d.ultimoRespaldo, d.hoy) : null;
    if (dias === null || dias >= 30) {
      avisos.push({
        clave: `respaldo:${d.ultimoRespaldo ?? 'nunca'}:${Math.floor((dias ?? 0) / 30)}`,
        tipo: 'respaldo',
        titulo: dias === null ? 'Todavía no respaldaste tus datos' : `Tu último respaldo es de hace ${dias} días`,
        detalle: `Tienes ${d.totalHistorial} cálculos guardados. Guarda un archivo por si cambias de teléfono.`,
        ruta: '/respaldo',
        peso: 100,
      });
    }
  }
  return avisos.sort((a, b) => b.peso - a.peso);
}
