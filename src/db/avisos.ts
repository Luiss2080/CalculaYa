import type { SQLiteDatabase } from 'expo-sqlite';

import { ahoraLocal } from '../lib/format';

export async function avisosLeidos(db: SQLiteDatabase): Promise<Set<string>> {
  const filas = await db.getAllAsync<{ clave: string }>('SELECT clave FROM avisos_leidos');
  return new Set(filas.map((f) => f.clave));
}

export async function marcarAvisosLeidos(db: SQLiteDatabase, claves: string[]): Promise<void> {
  for (const c of claves) await db.runAsync('INSERT OR IGNORE INTO avisos_leidos (clave, leido_en) VALUES (?, ?)', c, ahoraLocal());
}

export async function marcarAvisoNoLeido(db: SQLiteDatabase, clave: string): Promise<void> {
  await db.runAsync('DELETE FROM avisos_leidos WHERE clave = ?', clave);
}
