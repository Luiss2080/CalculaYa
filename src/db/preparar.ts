import type { SQLiteDatabase } from 'expo-sqlite';

import { FAVORITOS_INICIALES } from '../lib/catalogo';
import { CUENTAS_DEMO, HISTORIAL_DEMO } from '../lib/demo';
import { ahoraLocal } from '../lib/format';
import type { Rol } from '../lib/roles';
import { guardarAjuste, leerAjuste } from './ajustes';
import { buscarUsuario, crearUsuario } from './cuentas';
import { ponerFavoritos } from './favoritos';
import { guardarRegistro } from './historial';
import { migrarBaseDeDatos, migrarCuentas } from './index';
import { sembrarTasas } from './tasas';
import { MODO_DEMO } from '../modoDemo';

/** Prepara la base de cuentas al abrir la app: migra y, en modo demostración, crea las cuentas de demostración. */
export async function prepararCuentas(db: SQLiteDatabase): Promise<void> {
  await migrarCuentas(db);
  if (MODO_DEMO) {
    for (const c of CUENTAS_DEMO) {
      if (!(await buscarUsuario(db, c.usuario))) await crearUsuario(db, c);
    }
  }
}

/** Fecha y hora local de hace «dias» días a la hora dada. */
function haceDias(dias: number, hora: string, ahora = new Date()): string {
  const f = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() - dias);
  return `${ahoraLocal(f).slice(0, 10)} ${hora}:00`;
}

/**
 * Prepara la base de una cuenta la primera vez: monedas sugeridas, favoritos según el perfil y,
 * en las cuentas de demostración, un historial de ejemplo. Se hace una sola vez (ajuste «iniciado»).
 */
export async function prepararEspacio(db: SQLiteDatabase, espacio: string, rol: Rol): Promise<void> {
  await migrarBaseDeDatos(db);
  if (await leerAjuste(db, 'iniciado')) return;
  await db.withTransactionAsync(async () => {
    if (await leerAjuste(db, 'iniciado')) return;
    await sembrarTasas(db);
    if (espacio !== 'vacia') await ponerFavoritos(db, FAVORITOS_INICIALES[rol]);
    for (const [dias, hora, r] of HISTORIAL_DEMO[espacio] ?? []) {
      const id = await guardarRegistro(db, r, haceDias(dias, hora));
      if (r.fijado) await db.runAsync('UPDATE historial SET fijado = 1 WHERE id = ?', id);
    }
    // En la demostración el dólar está al día y el euro lleva días sin tocar (para ver el aviso).
    if (HISTORIAL_DEMO[espacio]) {
      await db.runAsync('UPDATE tasas SET actualizado = ? WHERE codigo = ?', haceDias(1, '09:00'), 'USD');
      await db.runAsync('UPDATE tasas SET actualizado = ? WHERE codigo = ?', haceDias(20, '09:00'), 'EUR');
    }
    await guardarAjuste(db, 'iniciado', ahoraLocal());
  });
}
