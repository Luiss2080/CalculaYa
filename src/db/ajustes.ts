import type { SQLiteDatabase } from 'expo-sqlite';

export async function leerAjuste(db: SQLiteDatabase, clave: string): Promise<string | null> {
  const fila = await db.getFirstAsync<{ valor: string }>('SELECT valor FROM ajustes WHERE clave = ?', clave);
  return fila?.valor ?? null;
}

export async function guardarAjuste(db: SQLiteDatabase, clave: string, valor: string): Promise<void> {
  await db.runAsync('INSERT INTO ajustes (clave, valor) VALUES (?, ?) ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor', clave, valor);
}

export async function borrarAjuste(db: SQLiteDatabase, clave: string): Promise<void> {
  await db.runAsync('DELETE FROM ajustes WHERE clave = ?', clave);
}
