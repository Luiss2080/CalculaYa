/** Reclamos y sugerencias: se anotan en el teléfono, se comparten y se sigue su estado. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { ahoraLocal } from '../lib/format';

export type EstadoReclamo = 'abierto' | 'en_revision' | 'resuelto';
export type Reclamo = { id: number; tema: string; detalle: string; estado: EstadoReclamo; creado_en: string; actualizado_en: string; nota: string | null };

export function listarReclamos(db: SQLiteDatabase): Promise<Reclamo[]> {
  return db.getAllAsync<Reclamo>("SELECT id, tema, detalle, estado, creado_en, actualizado_en, nota FROM reclamos ORDER BY CASE estado WHEN 'resuelto' THEN 1 ELSE 0 END, creado_en DESC, id DESC");
}

export async function crearReclamo(db: SQLiteDatabase, r: { tema: string; detalle: string }, ahora = ahoraLocal()): Promise<number> {
  const x = await db.runAsync("INSERT INTO reclamos (tema, detalle, estado, creado_en, actualizado_en) VALUES (?, ?, 'abierto', ?, ?)", r.tema.trim(), r.detalle.trim(), ahora, ahora);
  return x.lastInsertRowId;
}

export async function cambiarEstadoReclamo(db: SQLiteDatabase, id: number, estado: EstadoReclamo, nota?: string | null, ahora = ahoraLocal()): Promise<void> {
  await db.runAsync('UPDATE reclamos SET estado = ?, nota = COALESCE(?, nota), actualizado_en = ? WHERE id = ?', estado, nota?.trim() || null, ahora, id);
}

export async function borrarReclamo(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM reclamos WHERE id = ?', id);
}

/** Borra todos tus datos de cálculo (historial, favoritos, avisos leídos y reclamos). Los tipos de cambio se quedan. */
export async function vaciarDatos(db: SQLiteDatabase): Promise<void> {
  await db.withTransactionAsync(async () => {
    for (const tabla of ['historial', 'favoritos', 'avisos_leidos', 'reclamos']) await db.runAsync(`DELETE FROM ${tabla}`);
  });
}
