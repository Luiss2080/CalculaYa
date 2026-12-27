import type { SQLiteDatabase } from 'expo-sqlite';

import { BOLIVIANO, TASAS_SUGERIDAS, validarCodigo, validarTasa, type Tasa } from '../calc/monedas';
import { ahoraLocal } from '../lib/format';

/** Tipos de cambio de la cuenta, con el boliviano siempre primero. */
export async function listarTasas(db: SQLiteDatabase): Promise<Tasa[]> {
  const filas = await db.getAllAsync<Tasa>('SELECT codigo, nombre, simbolo, bs, actualizado FROM tasas ORDER BY orden, codigo');
  return [BOLIVIANO, ...filas];
}

export async function guardarTasa(db: SQLiteDatabase, t: { codigo: string; nombre: string; simbolo: string; bs: string }, fecha = ahoraLocal()): Promise<void> {
  const codigo = validarCodigo(t.codigo);
  if (codigo === 'BOB') throw new Error('El boliviano siempre vale 1');
  const bs = validarTasa(t.bs).toString();
  const orden = (await db.getFirstAsync<{ m: number | null }>('SELECT MAX(orden) AS m FROM tasas'))?.m ?? 0;
  await db.runAsync(
    'INSERT INTO tasas (codigo, nombre, simbolo, bs, actualizado, orden) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(codigo) DO UPDATE SET nombre = excluded.nombre, simbolo = excluded.simbolo, bs = excluded.bs, actualizado = excluded.actualizado',
    codigo,
    t.nombre.trim() || codigo,
    t.simbolo.trim() || codigo,
    bs,
    fecha,
    orden + 1,
  );
}

export async function borrarTasa(db: SQLiteDatabase, codigo: string): Promise<void> {
  await db.runAsync('DELETE FROM tasas WHERE codigo = ?', codigo);
}

/** Carga las monedas sugeridas sin fecha: se ven como «valor de ejemplo» hasta que las edites. */
export async function sembrarTasas(db: SQLiteDatabase): Promise<void> {
  for (let i = 0; i < TASAS_SUGERIDAS.length; i++) {
    const t = TASAS_SUGERIDAS[i];
    await db.runAsync('INSERT OR IGNORE INTO tasas (codigo, nombre, simbolo, bs, actualizado, orden) VALUES (?, ?, ?, ?, NULL, ?)', t.codigo, t.nombre, t.simbolo, t.bs, i);
  }
}
