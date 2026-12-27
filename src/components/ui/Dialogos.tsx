import { Ionicons } from '@expo/vector-icons';
import { usePathname } from 'expo-router';
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';

import { DialogoApp } from './DialogoApp';
import { HojaApp, type OpcionHojaDatos } from './HojaApp';
import { Toast, type DatosToast } from './Toast';

type Icono = keyof typeof Ionicons.glyphMap;
type Tipo = 'info' | 'exito' | 'error' | 'aviso';

const ICONOS: Record<Tipo, Icono> = {
  info: 'information-circle-outline',
  exito: 'checkmark-circle-outline',
  error: 'alert-circle-outline',
  aviso: 'warning-outline',
};

type Aviso = {
  titulo: string;
  mensaje?: string;
  tipo?: Tipo;
  icono?: Icono;
  textoAceptar?: string;
};
type Confirmacion = Aviso & { textoCancelar?: string; peligro?: boolean };

type Api = {
  /** Muestra un diálogo con un botón; la promesa se cumple al cerrarlo. */
  avisar: (a: Aviso) => Promise<void>;
  /** Pregunta y devuelve true si el usuario acepta. */
  confirmar: (c: Confirmacion) => Promise<boolean>;
  /** Abre una hoja inferior con opciones. */
  opciones: (titulo: string, opciones: OpcionHojaDatos[], subtitulo?: string) => void;
  /** Aviso breve abajo (con «Deshacer» opcional) que se va solo. */
  toast: (t: DatosToast) => void;
};

const Contexto = createContext<Api | null>(null);

type Estado = (Confirmacion & { conCancelar: boolean }) | null;

/** Proveedor de los diálogos y hojas de la app; va una vez en app/_layout.tsx. */
export function DialogosProvider({ children }: { children: ReactNode }) {
  const [dialogo, setDialogo] = useState<Estado>(null);
  const [hoja, setHoja] = useState<{
    titulo: string;
    subtitulo?: string;
    opciones: OpcionHojaDatos[];
  } | null>(null);
  const [toast, setToast] = useState<(DatosToast & { id: number }) | null>(null);
  const cerrarToast = useCallback(() => setToast(null), []);
  const resolver = useRef<((v: boolean) => void) | null>(null);
  // Si se cambia de pantalla (botón atrás) con una hoja abierta, la hoja se cierra.
  const ruta = usePathname();
  const [rutaHoja, setRutaHoja] = useState(ruta);
  if (rutaHoja !== ruta) {
    setRutaHoja(ruta);
    if (hoja) setHoja(null);
  }

  const abrir = useCallback((d: Confirmacion, conCancelar: boolean) => {
    resolver.current?.(false);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
      setDialogo({ ...d, conCancelar });
    });
  }, []);

  const cerrar = (valor: boolean) => {
    const r = resolver.current;
    resolver.current = null;
    setDialogo(null);
    r?.(valor);
  };

  const api = useMemo<Api>(
    () => ({
      avisar: (a) => abrir(a, false).then(() => undefined),
      confirmar: (c) => abrir(c, true),
      opciones: (titulo, opciones, subtitulo) => setHoja({ titulo, opciones, subtitulo }),
      toast: (t) => setToast({ ...t, id: Date.now() }),
    }),
    [abrir],
  );

  return (
    <Contexto.Provider value={api}>
      {children}
      <DialogoApp
        visible={!!dialogo}
        titulo={dialogo?.titulo ?? ''}
        mensaje={dialogo?.mensaje}
        icono={dialogo?.icono ?? ICONOS[dialogo?.tipo ?? 'info']}
        textoAceptar={dialogo?.textoAceptar ?? 'Aceptar'}
        onAceptar={() => cerrar(true)}
        textoCancelar={dialogo?.conCancelar ? (dialogo.textoCancelar ?? 'Cancelar') : undefined}
        onCancelar={dialogo?.conCancelar ? () => cerrar(false) : undefined}
        peligro={dialogo?.peligro}
      />
      <Toast toast={toast} onCerrar={cerrarToast} />
      <HojaApp visible={!!hoja} titulo={hoja?.titulo ?? ''} subtitulo={hoja?.subtitulo} opciones={hoja?.opciones ?? []} onCerrar={() => setHoja(null)} />
    </Contexto.Provider>
  );
}

/** Acceso a avisar, confirmar y opciones desde cualquier pantalla. */
export function useDialogos(): Api {
  const api = useContext(Contexto);
  if (!api) throw new Error('useDialogos necesita DialogosProvider en app/_layout.tsx');
  return api;
}
