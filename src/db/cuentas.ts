import type { SQLiteDatabase } from 'expo-sqlite';

import { ahoraLocal } from '../lib/format';
import { generarSal, hashClave } from '../lib/hash';
import { esRol, type Rol } from '../lib/roles';

export type Usuario = { id: number; usuario: string; nombre: string; rol: Rol; espacio: string; activo: number; avatar?: string | null };
type FilaUsuario = Usuario & { sal: string; clave_hash: string };

const COLUMNAS = 'id, usuario, nombre, rol, espacio, activo, avatar';

export const MENSAJE_USUARIO_EXISTE = 'Ese usuario ya existe. Elige otro';

export function buscarUsuario(db: SQLiteDatabase, usuario: string): Promise<FilaUsuario | null> {
  return db.getFirstAsync<FilaUsuario>(`SELECT ${COLUMNAS}, sal, clave_hash FROM usuarios WHERE usuario = ? COLLATE NOCASE`, usuario.trim());
}

export function obtenerUsuario(db: SQLiteDatabase, id: number): Promise<Usuario | null> {
  return db.getFirstAsync<Usuario>(`SELECT ${COLUMNAS} FROM usuarios WHERE id = ?`, id);
}

export async function contarUsuarios(db: SQLiteDatabase): Promise<number> {
  return (await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM usuarios'))?.n ?? 0;
}

export async function crearUsuario(
  db: SQLiteDatabase,
  datos: { usuario: string; nombre: string; rol: Rol; espacio: string; clave: string },
  hash?: { sal: string; clave_hash: string },
): Promise<number> {
  if (!esRol(datos.rol)) throw new Error('Rol no válido');
  if (await buscarUsuario(db, datos.usuario)) throw new Error(MENSAJE_USUARIO_EXISTE);
  const sal = hash?.sal ?? generarSal();
  const r = await db.runAsync(
    'INSERT INTO usuarios (usuario, nombre, rol, espacio, sal, clave_hash, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?)',
    datos.usuario.trim(),
    datos.nombre.trim(),
    datos.rol,
    datos.espacio,
    sal,
    hash?.clave_hash ?? hashClave(datos.clave, sal),
    ahoraLocal(),
  );
  return r.lastInsertRowId;
}

/** Devuelve el usuario si la contraseña coincide y la cuenta está activa; si no, el motivo. */
export async function verificarCredenciales(db: SQLiteDatabase, usuario: string, clave: string): Promise<{ ok: true; usuario: Usuario } | { ok: false; error: string }> {
  const fila = await buscarUsuario(db, usuario);
  if (!fila || hashClave(clave, fila.sal) !== fila.clave_hash) return { ok: false, error: 'Usuario o contraseña incorrectos' };
  if (!fila.activo) return { ok: false, error: 'Esta cuenta está desactivada' };
  const { sal: _sal, clave_hash: _hash, ...datos } = fila;
  return { ok: true, usuario: datos };
}

export async function cambiarClaveUsuario(db: SQLiteDatabase, id: number, nueva: string): Promise<void> {
  const sal = generarSal();
  await db.runAsync('UPDATE usuarios SET sal = ?, clave_hash = ? WHERE id = ?', sal, hashClave(nueva, sal), id);
}

export async function leerSesion(db: SQLiteDatabase): Promise<number | null> {
  const fila = await db.getFirstAsync<{ valor: string }>("SELECT valor FROM sesion WHERE clave = 'usuario_id'");
  return fila ? Number(fila.valor) : null;
}

export async function guardarSesion(db: SQLiteDatabase, id: number | null): Promise<void> {
  if (id == null) await db.runAsync("DELETE FROM sesion WHERE clave = 'usuario_id'");
  else await db.runAsync("INSERT INTO sesion (clave, valor) VALUES ('usuario_id', ?) ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor", String(id));
}

/** Cambia el nombre visible y el avatar (clave «color:icono») del perfil. */
export async function actualizarPerfil(db: SQLiteDatabase, id: number, datos: { nombre: string; avatar: string | null }): Promise<void> {
  await db.runAsync('UPDATE usuarios SET nombre = ?, avatar = ? WHERE id = ?', datos.nombre.trim(), datos.avatar, id);
}

/** Preferencias de este teléfono (no dependen de la cuenta). */
export async function leerPreferencias(db: SQLiteDatabase): Promise<Record<string, string>> {
  const filas = await db.getAllAsync<{ clave: string; valor: string }>("SELECT clave, valor FROM sesion WHERE clave LIKE 'pref:%'");
  return Object.fromEntries(filas.map((f) => [f.clave.slice(5), f.valor]));
}

export async function guardarPreferencia(db: SQLiteDatabase, clave: string, valor: string): Promise<void> {
  await db.runAsync('INSERT INTO sesion (clave, valor) VALUES (?, ?) ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor', `pref:${clave}`, valor);
}
