import { useSQLiteContext } from 'expo-sqlite';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { guardarPreferencia, leerPreferencias } from '../db/cuentas';
import type { Angulo } from '../calc/funciones';
import { EscalaTexto } from './escala';
import type { Separador } from './numeros';
import { aplicarTema, ESCALA_TEXTO, TAMANOS_TEXTO, TEMAS, type TamanoTexto, type Tema } from './tema';

/** Preferencias del teléfono: se guardan en la base de cuentas y valen para cualquier cuenta. */
export type Preferencias = {
  /** Ya vio la bienvenida de 3 pasos. */
  bienvenida: boolean;
  /** Reduce las animaciones aunque el sistema no lo pida. */
  reducirMovimiento: boolean;
  /** Claro, Oscuro o el que use el sistema. */
  tema: Tema;
  /** Tamaño de la letra en toda la app. */
  tamanoTexto: TamanoTexto;
  /** Separador decimal de los resultados: «1.234,56» o «1,234.56». */
  separador: Separador;
  /** Ángulos de la calculadora científica. */
  angulo: Angulo;
  /** Guardar solas en el historial las cuentas de la calculadora al tocar «=». */
  guardarAlIgual: boolean;
  /** Avisar cuando los tipos de cambio llevan días sin actualizar. */
  avisarTasas: boolean;
  /** Días tras los que un tipo de cambio se considera viejo. */
  diasTasaVieja: 7 | 15 | 30;
  /** Avisar de los feriados nacionales de las próximas dos semanas. */
  avisarFeriados: boolean;
};

export const PREFERENCIAS_INICIALES: Preferencias = {
  bienvenida: false,
  reducirMovimiento: false,
  tema: 'sistema',
  tamanoTexto: 'normal',
  separador: 'coma',
  angulo: 'grados',
  guardarAlIgual: true,
  avisarTasas: true,
  diasTasaVieja: 7,
  avisarFeriados: true,
};

/** Convierte los textos guardados en preferencias con tipo; lo desconocido queda con su valor inicial. */
export function leerTextos(textos: Record<string, string>): Preferencias {
  const si = (c: keyof Preferencias, inicial: boolean) => (c in textos ? textos[c] === '1' : inicial);
  const dias = Number(textos.diasTasaVieja);
  return {
    bienvenida: si('bienvenida', false),
    reducirMovimiento: si('reducirMovimiento', false),
    tema: (TEMAS as readonly string[]).includes(textos.tema) ? (textos.tema as Tema) : 'sistema',
    tamanoTexto: (TAMANOS_TEXTO as readonly string[]).includes(textos.tamanoTexto) ? (textos.tamanoTexto as TamanoTexto) : 'normal',
    separador: textos.separador === 'punto' ? 'punto' : 'coma',
    angulo: textos.angulo === 'radianes' ? 'radianes' : 'grados',
    guardarAlIgual: si('guardarAlIgual', true),
    avisarTasas: si('avisarTasas', true),
    diasTasaVieja: dias === 15 || dias === 30 ? dias : 7,
    avisarFeriados: si('avisarFeriados', true),
  };
}

type Api = Preferencias & { listas: boolean; cambiar: <K extends keyof Preferencias>(clave: K, valor: Preferencias[K]) => void };

const Contexto = createContext<Api>({ ...PREFERENCIAS_INICIALES, listas: false, cambiar: () => undefined });

export function PreferenciasProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const [prefs, setPrefs] = useState<Preferencias>(PREFERENCIAS_INICIALES);
  const [listas, setListas] = useState(false);

  useEffect(() => {
    leerPreferencias(db)
      .then((t) => setPrefs(leerTextos(t)))
      .catch(() => undefined)
      .finally(() => setListas(true));
  }, [db]);

  const cambiar = useCallback<Api['cambiar']>(
    (clave, valor) => {
      setPrefs((p) => ({ ...p, [clave]: valor }));
      void guardarPreferencia(db, clave, typeof valor === 'boolean' ? (valor ? '1' : '0') : String(valor)).catch(() => undefined);
    },
    [db],
  );

  // El tema se aplica apenas se lee (y cada vez que cambia); en «Sistema» sigue al teléfono.
  useEffect(() => aplicarTema(prefs.tema), [prefs.tema]);

  const api = useMemo(() => ({ ...prefs, listas, cambiar }), [prefs, listas, cambiar]);
  return (
    <Contexto.Provider value={api}>
      <EscalaTexto.Provider value={ESCALA_TEXTO[prefs.tamanoTexto]}>{children}</EscalaTexto.Provider>
    </Contexto.Provider>
  );
}

export function usePreferencias(): Api {
  return useContext(Contexto);
}
