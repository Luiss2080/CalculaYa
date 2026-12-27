import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import { hoyISO } from '../calc/fechas';
import { leerAjuste } from '../db/ajustes';
import { avisosLeidos } from '../db/avisos';
import { contarHistorial } from '../db/historial';
import { listarTasas } from '../db/tasas';
import { generarAvisos, type AvisoApp } from '../lib/avisos';
import { usePreferencias } from '../ui/preferencias';

export type AvisoConEstado = AvisoApp & { leido: boolean };

/** Avisos de la app con su estado de leído, según las preferencias del teléfono. */
export function useAvisos() {
  const db = useSQLiteContext();
  const { avisarTasas, diasTasaVieja, avisarFeriados } = usePreferencias();
  const [avisos, setAvisos] = useState<AvisoConEstado[] | null>(null);

  const cargar = useCallback(async () => {
    const [tasas, leidos, conteo, respaldo] = await Promise.all([listarTasas(db), avisosLeidos(db), contarHistorial(db), leerAjuste(db, 'ultimo_respaldo')]);
    const lista = generarAvisos({ hoy: hoyISO(), tasas, ultimoRespaldo: respaldo, totalHistorial: conteo.total ?? 0 }, { avisarTasas, diasTasaVieja, avisarFeriados }).map((a) => ({ ...a, leido: leidos.has(a.clave) }));
    setAvisos(lista);
    return lista;
  }, [db, avisarTasas, diasTasaVieja, avisarFeriados]);

  return { avisos, cargar, sinLeer: (avisos ?? []).filter((a) => !a.leido).length };
}
