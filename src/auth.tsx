import { useSQLiteContext, type SQLiteDatabase } from 'expo-sqlite';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { actualizarPerfil as guardarPerfil, cambiarClaveUsuario, crearUsuario, guardarSesion, leerSesion, MENSAJE_USUARIO_EXISTE, obtenerUsuario, verificarCredenciales, type Usuario } from './db/cuentas';
import { esRol, NOMBRE_ROL, validarClave, validarUsuario, type Rol } from './lib/roles';
import { validarNombre } from './lib/validacion';

export type Resultado = { ok: true } | { ok: false; error: string; campo?: 'usuario' | 'clave' | 'nombre' | 'actual' | 'nueva' };

type Sesion = {
  /** Cargando la sesión recordada al abrir la app. */
  cargando: boolean;
  usuario: Usuario | null;
  /** Base de cuentas (usuarios); las pantallas usan useSQLiteContext para los datos de la cuenta. */
  cuentas: SQLiteDatabase;
  entrar: (usuario: string, clave: string, recordar: boolean) => Promise<Resultado>;
  /** Crea una cuenta nueva con su propia base de datos y entra. */
  registrar: (datos: { nombre: string; usuario: string; clave: string; rol: Rol }) => Promise<Resultado>;
  salir: () => Promise<void>;
  cambiarClave: (actual: string, nueva: string) => Promise<Resultado>;
  /** Cambia el nombre visible y el avatar («tono:icono») del usuario actual. */
  actualizarPerfil: (nombre: string, avatar: string | null) => Promise<Resultado>;
  /** «Uso personal» o «Comerciante». */
  nombreRol: string;
};

const Contexto = createContext<Sesion | null>(null);

export function useSesion(): Sesion {
  const valor = useContext(Contexto);
  if (!valor) throw new Error('useSesion debe usarse dentro de SesionProvider');
  return valor;
}

/**
 * Acceso local: las cuentas viven solo en este teléfono (SQLite, contraseña con hash y sal).
 * Cada cuenta tiene su propia base de datos con su historial, favoritos y tipos de cambio.
 */
export function SesionProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const [cargando, setCargando] = useState(true);
  const [usuario, setUsuario] = useState<Usuario | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const id = await leerSesion(db);
        const guardado = id != null ? await obtenerUsuario(db, id) : null;
        if (guardado?.activo) setUsuario(guardado);
      } catch (e) {
        console.error(e);
      } finally {
        setCargando(false);
      }
    })();
  }, [db]);

  const entrar = useCallback<Sesion['entrar']>(
    async (nombre, clave, recordar) => {
      if (!nombre.trim()) return { ok: false, error: 'Completa este campo', campo: 'usuario' };
      if (!clave) return { ok: false, error: 'Completa este campo', campo: 'clave' };
      try {
        const r = await verificarCredenciales(db, nombre, clave);
        if (!r.ok) return r;
        await guardarSesion(db, recordar ? r.usuario.id : null);
        setUsuario(r.usuario);
        return { ok: true };
      } catch (e) {
        console.error(e);
        return { ok: false, error: 'No se pudo ingresar. Intenta de nuevo' };
      }
    },
    [db],
  );

  const registrar = useCallback<Sesion['registrar']>(
    async ({ nombre, usuario: nombreUsuario, clave, rol }) => {
      const errorNombre = validarNombre(nombre, { minimo: 3 });
      if (errorNombre) return { ok: false, error: errorNombre, campo: 'nombre' };
      const errorUsuario = validarUsuario(nombreUsuario);
      if (errorUsuario) return { ok: false, error: errorUsuario, campo: 'usuario' };
      const errorClave = validarClave(clave);
      if (errorClave) return { ok: false, error: errorClave, campo: 'clave' };
      try {
        const espacio = `u${Date.now().toString(36)}`;
        const id = await crearUsuario(db, { usuario: nombreUsuario.trim().toLowerCase(), nombre, rol: esRol(rol) ? rol : 'personal', espacio, clave });
        await guardarSesion(db, id);
        setUsuario(await obtenerUsuario(db, id));
        return { ok: true };
      } catch (e) {
        if (e instanceof Error && e.message === MENSAJE_USUARIO_EXISTE) return { ok: false, error: e.message, campo: 'usuario' };
        console.error(e);
        return { ok: false, error: 'No se pudo guardar. Intenta de nuevo' };
      }
    },
    [db],
  );

  const salir = useCallback(async () => {
    await guardarSesion(db, null);
    setUsuario(null);
  }, [db]);

  const cambiarClave = useCallback<Sesion['cambiarClave']>(
    async (actual, nueva) => {
      if (!usuario) return { ok: false, error: 'No hay sesión' };
      if (!actual) return { ok: false, error: 'Escribe tu contraseña actual', campo: 'actual' };
      const errorClave = validarClave(nueva);
      if (errorClave) return { ok: false, error: errorClave, campo: 'nueva' };
      try {
        const r = await verificarCredenciales(db, usuario.usuario, actual);
        if (!r.ok) return { ok: false, error: 'La contraseña actual no es correcta', campo: 'actual' };
        await cambiarClaveUsuario(db, usuario.id, nueva);
        return { ok: true };
      } catch (e) {
        console.error(e);
        return { ok: false, error: 'No se pudo guardar. Intenta de nuevo' };
      }
    },
    [db, usuario],
  );

  const actualizarPerfil = useCallback<Sesion['actualizarPerfil']>(
    async (nombre, avatar) => {
      if (!usuario) return { ok: false, error: 'No hay sesión' };
      const error = validarNombre(nombre, { minimo: 2, maximo: 40 });
      if (error) return { ok: false, error, campo: 'nombre' };
      try {
        await guardarPerfil(db, usuario.id, { nombre, avatar });
        setUsuario(await obtenerUsuario(db, usuario.id));
        return { ok: true };
      } catch (e) {
        console.error(e);
        return { ok: false, error: 'No se pudo guardar. Intenta de nuevo' };
      }
    },
    [db, usuario],
  );

  const valor = useMemo<Sesion>(
    () => ({
      cargando,
      usuario,
      cuentas: db,
      entrar,
      registrar,
      salir,
      cambiarClave,
      actualizarPerfil,
      nombreRol: usuario ? (NOMBRE_ROL[usuario.rol] ?? '') : '',
    }),
    [cargando, usuario, db, entrar, registrar, salir, cambiarClave, actualizarPerfil],
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}
