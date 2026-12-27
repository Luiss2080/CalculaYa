// Cada elemento es una migración. Para cambiar el esquema, agrega uno nuevo al final;
// nunca edites uno ya publicado.
export const MIGRACIONES: string[] = [
  `CREATE TABLE IF NOT EXISTS historial (id INTEGER PRIMARY KEY AUTOINCREMENT, calculadora TEXT NOT NULL, titulo TEXT NOT NULL, expresion TEXT NOT NULL, resultado TEXT NOT NULL, datos TEXT, nota TEXT, fijado INTEGER NOT NULL DEFAULT 0, creado_en TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS favoritos (calculadora TEXT PRIMARY KEY, orden INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS tasas (codigo TEXT PRIMARY KEY, nombre TEXT NOT NULL, simbolo TEXT NOT NULL, bs TEXT NOT NULL, actualizado TEXT, orden INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS ajustes (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS avisos_leidos (clave TEXT PRIMARY KEY, leido_en TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS reclamos (id INTEGER PRIMARY KEY AUTOINCREMENT, tema TEXT NOT NULL, detalle TEXT NOT NULL, estado TEXT NOT NULL DEFAULT 'abierto', creado_en TEXT NOT NULL, actualizado_en TEXT NOT NULL, nota TEXT);
CREATE INDEX IF NOT EXISTS idx_historial_fecha ON historial (creado_en);
CREATE INDEX IF NOT EXISTS idx_historial_calc ON historial (calculadora, creado_en);`,
];

/** Tablas de datos de una cuenta, en orden de inserción (respaldo y restauración). */
export const TABLAS = ['historial', 'favoritos', 'tasas', 'ajustes', 'avisos_leidos', 'reclamos'] as const;

/** Base de cuentas: usuarios con su perfil y la sesión recordada. */
export const MIGRACIONES_CUENTAS: string[] = [
  `CREATE TABLE IF NOT EXISTS usuarios (id INTEGER PRIMARY KEY AUTOINCREMENT, usuario TEXT NOT NULL UNIQUE COLLATE NOCASE, nombre TEXT NOT NULL, rol TEXT NOT NULL, espacio TEXT NOT NULL, sal TEXT NOT NULL, clave_hash TEXT NOT NULL, activo INTEGER NOT NULL DEFAULT 1, creado_en TEXT NOT NULL, avatar TEXT);
CREATE TABLE IF NOT EXISTS sesion (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);`,
];
