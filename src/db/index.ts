import type { SQLiteDatabase } from 'expo-sqlite';

import { MIGRACIONES, MIGRACIONES_CUENTAS } from './schema';

/** Base con los usuarios y la sesión recordada. */
export const DB_CUENTAS = 'calculaya-cuentas.db';

/** Archivo de datos de cada cuenta: historial, favoritos y tipos de cambio son de cada persona. */
export function archivoEspacio(espacio: string): string {
  const limpio = espacio.replace(/[^a-z0-9-]/gi, '').toLowerCase() || 'principal';
  return `calculaya-${limpio}.db`;
}

/** Errores de una sentencia que ya se aplicó (otra pestaña o un reintento): se saltan. */
const YA_APLICADA = /duplicate column name|already exists/i;

/** Parte una migración en sentencias sueltas (no hay `;` dentro de los textos de las migraciones). */
export function sentencias(migracion: string): string[] {
  return migracion
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Una cola por archivo: dos aperturas a la vez (recarga en caliente, doble montaje) no migran en paralelo. */
const colas = new Map<string, Promise<void>>();

async function aplicar(db: SQLiteDatabase, lista: string[]): Promise<void> {
  // WAL puede no estar disponible con el almacenamiento del navegador; el error se ignora.
  await db.execAsync('PRAGMA journal_mode = WAL;').catch(() => undefined);
  await db.execAsync('PRAGMA foreign_keys = ON;');
  const version = async () => (await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version'))?.user_version ?? 0;

  for (let i = await version(); i < lista.length; i++) {
    await db.withTransactionAsync(async () => {
      // Se vuelve a leer dentro de la transacción: si otra conexión ya la aplicó, no se repite.
      if ((await version()) > i) return;
      for (const s of sentencias(lista[i])) {
        try {
          await db.execAsync(s + ';');
        } catch (e) {
          if (!YA_APLICADA.test(String((e as { message?: string })?.message ?? e))) throw e;
        }
      }
      await db.execAsync(`PRAGMA user_version = ${i + 1}`);
    });
  }
}

/** Migra en orden y sin solaparse; cada paso es idempotente (se puede repetir sin romper nada). */
export function migrar(db: SQLiteDatabase, lista: string[]): Promise<void> {
  const clave = (db as { databasePath?: string }).databasePath ?? String(lista.length);
  const anterior = colas.get(clave) ?? Promise.resolve();
  const siguiente = anterior.catch(() => undefined).then(() => aplicar(db, lista));
  colas.set(clave, siguiente);
  return siguiente;
}

/** Crea o actualiza la base de datos de una cuenta según el número de versión guardado. */
export function migrarBaseDeDatos(db: SQLiteDatabase): Promise<void> {
  return migrar(db, MIGRACIONES);
}

/** Crea o actualiza la base de cuentas. */
export function migrarCuentas(db: SQLiteDatabase): Promise<void> {
  return migrar(db, MIGRACIONES_CUENTAS);
}
