import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import { alternarFavorito, listarFavoritos } from '../../db/favoritos';
import type { ClaveCalc } from '../../lib/catalogo';
import { useDialogos } from '../ui';

/** Estado de favorito de una calculadora, con su botón de estrella. */
export function useFavorito(clave: ClaveCalc) {
  const db = useSQLiteContext();
  const { toast } = useDialogos();
  const [favorito, setFavorito] = useState(false);

  useFocusEffect(
    useCallback(() => {
      listarFavoritos(db)
        .then((l) => setFavorito(l.includes(clave)))
        .catch(() => undefined);
    }, [db, clave]),
  );

  const alternar = useCallback(async () => {
    const ahora = await alternarFavorito(db, clave);
    setFavorito(ahora);
    toast({ texto: ahora ? 'Agregada a tus favoritos del inicio' : 'Quitada de favoritos', icono: ahora ? 'star' : 'star-outline' });
  }, [db, clave, toast]);

  return { favorito, alternar };
}
