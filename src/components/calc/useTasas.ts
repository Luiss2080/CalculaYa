import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import type { Tasa } from '../../calc/monedas';
import { listarTasas } from '../../db/tasas';

/** Tipos de cambio de la cuenta, recargados al volver a la pantalla. */
export function useTasas() {
  const db = useSQLiteContext();
  const [tasas, setTasas] = useState<Tasa[] | null>(null);
  const cargar = useCallback(async () => {
    const l = await listarTasas(db);
    setTasas(l);
    return l;
  }, [db]);
  useFocusEffect(
    useCallback(() => {
      void cargar().catch(() => setTasas([]));
    }, [cargar]),
  );
  return { tasas, cargar };
}
