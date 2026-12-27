import type { SQLiteDatabase } from 'expo-sqlite';

import { calculadora, type ClaveCalc } from '../lib/catalogo';

export async function listarFavoritos(db: SQLiteDatabase): Promise<ClaveCalc[]> {
  const filas = await db.getAllAsync<{ calculadora: string }>('SELECT calculadora FROM favoritos ORDER BY orden, calculadora');
  return filas.map((f) => f.calculadora).filter((c): c is ClaveCalc => !!calculadora(c));
}

/** Agrega o quita una calculadora de favoritos; devuelve si quedó como favorita. */
export async function alternarFavorito(db: SQLiteDatabase, clave: ClaveCalc): Promise<boolean> {
  const existe = await db.getFirstAsync('SELECT 1 FROM favoritos WHERE calculadora = ?', clave);
  if (existe) {
    await db.runAsync('DELETE FROM favoritos WHERE calculadora = ?', clave);
    return false;
  }
  const max = (await db.getFirstAsync<{ m: number | null }>('SELECT MAX(orden) AS m FROM favoritos'))?.m ?? -1;
  await db.runAsync('INSERT INTO favoritos (calculadora, orden) VALUES (?, ?)', clave, max + 1);
  return true;
}

/** Mueve un favorito una posición antes (-1) o después (+1). */
export async function moverFavorito(db: SQLiteDatabase, clave: ClaveCalc, paso: -1 | 1): Promise<void> {
  const lista = await listarFavoritos(db);
  const i = lista.indexOf(clave);
  const j = i + paso;
  if (i < 0 || j < 0 || j >= lista.length) return;
  [lista[i], lista[j]] = [lista[j], lista[i]];
  await db.withTransactionAsync(async () => {
    for (let k = 0; k < lista.length; k++) await db.runAsync('UPDATE favoritos SET orden = ? WHERE calculadora = ?', k, lista[k]);
  });
}

export async function ponerFavoritos(db: SQLiteDatabase, claves: ClaveCalc[]): Promise<void> {
  for (let k = 0; k < claves.length; k++) await db.runAsync('INSERT OR IGNORE INTO favoritos (calculadora, orden) VALUES (?, ?)', claves[k], k);
}
