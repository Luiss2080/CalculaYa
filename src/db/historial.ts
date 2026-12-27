import type { SQLiteDatabase } from 'expo-sqlite';

import type { ClaveCalc } from '../lib/catalogo';
import { ahoraLocal } from '../lib/format';

export type Registro = {
  id: number;
  calculadora: ClaveCalc;
  titulo: string;
  expresion: string;
  resultado: string;
  /** Datos del formulario en JSON, para volver a abrir el cálculo. */
  datos: string | null;
  nota: string | null;
  fijado: number;
  creado_en: string;
};

export type NuevoRegistro = { calculadora: ClaveCalc; titulo: string; expresion: string; resultado: string; datos?: object | null; nota?: string | null };

export async function guardarRegistro(db: SQLiteDatabase, r: NuevoRegistro, fecha = ahoraLocal()): Promise<number> {
  const res = await db.runAsync(
    'INSERT INTO historial (calculadora, titulo, expresion, resultado, datos, nota, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?)',
    r.calculadora,
    r.titulo.trim().slice(0, 80),
    r.expresion.slice(0, 500),
    r.resultado.slice(0, 200),
    r.datos ? JSON.stringify(r.datos) : null,
    r.nota?.trim() || null,
    fecha,
  );
  return res.lastInsertRowId;
}

export type Filtro = { calculadora?: ClaveCalc | 'fijados' | null; texto?: string; limite?: number; desde?: number };

/** Historial más nuevo primero; los fijados aparecen arriba solo en la vista «Fijados». */
export function listarHistorial(db: SQLiteDatabase, f: Filtro = {}): Promise<Registro[]> {
  const donde: string[] = [];
  const args: (string | number)[] = [];
  if (f.calculadora === 'fijados') donde.push('fijado = 1');
  else if (f.calculadora) {
    donde.push('calculadora = ?');
    args.push(f.calculadora);
  }
  const q = f.texto?.trim();
  if (q) {
    donde.push("(titulo LIKE ? OR expresion LIKE ? OR resultado LIKE ? OR IFNULL(nota, '') LIKE ?)");
    args.push(...Array(4).fill(`%${q}%`));
  }
  const sql = `SELECT * FROM historial ${donde.length ? 'WHERE ' + donde.join(' AND ') : ''} ORDER BY creado_en DESC, id DESC LIMIT ? OFFSET ?`;
  return db.getAllAsync<Registro>(sql, ...args, f.limite ?? 40, f.desde ?? 0);
}

export async function contarHistorial(db: SQLiteDatabase): Promise<Record<string, number>> {
  const filas = await db.getAllAsync<{ calculadora: string; n: number }>('SELECT calculadora, COUNT(*) AS n FROM historial GROUP BY calculadora');
  const fijados = (await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM historial WHERE fijado = 1'))?.n ?? 0;
  return { ...Object.fromEntries(filas.map((f) => [f.calculadora, f.n])), fijados, total: filas.reduce((s, f) => s + f.n, 0) };
}

export const obtenerRegistro = (db: SQLiteDatabase, id: number) => db.getFirstAsync<Registro>('SELECT * FROM historial WHERE id = ?', id);

export async function guardarNota(db: SQLiteDatabase, id: number, nota: string): Promise<void> {
  await db.runAsync('UPDATE historial SET nota = ? WHERE id = ?', nota.trim().slice(0, 300) || null, id);
}

export async function cambiarFijado(db: SQLiteDatabase, id: number, fijado: boolean): Promise<void> {
  await db.runAsync('UPDATE historial SET fijado = ? WHERE id = ?', fijado ? 1 : 0, id);
}

export async function borrarRegistro(db: SQLiteDatabase, id: number): Promise<Registro | null> {
  const r = await obtenerRegistro(db, id);
  await db.runAsync('DELETE FROM historial WHERE id = ?', id);
  return r;
}

/** Vuelve a poner un registro borrado (deshacer desde el aviso). */
export async function restaurarRegistro(db: SQLiteDatabase, r: Registro): Promise<void> {
  await db.runAsync(
    'INSERT INTO historial (id, calculadora, titulo, expresion, resultado, datos, nota, fijado, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    r.id, r.calculadora, r.titulo, r.expresion, r.resultado, r.datos, r.nota, r.fijado, r.creado_en,
  );
}

/** Borra todo menos lo fijado. Devuelve cuántos borró. */
export async function limpiarHistorial(db: SQLiteDatabase): Promise<number> {
  return (await db.runAsync('DELETE FROM historial WHERE fijado = 0')).changes;
}

/** Cálculos por día en los últimos 7 días (para las estadísticas). */
export async function usoPorDia(db: SQLiteDatabase, desde: string): Promise<{ dia: string; n: number }[]> {
  return db.getAllAsync<{ dia: string; n: number }>('SELECT substr(creado_en, 1, 10) AS dia, COUNT(*) AS n FROM historial WHERE creado_en >= ? GROUP BY dia ORDER BY dia', desde);
}
