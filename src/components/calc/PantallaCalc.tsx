import { router, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform } from 'react-native';

import { calculadora, type ClaveCalc } from '../../lib/catalogo';
import { BotonRedondo, EncabezadoApp, Pantalla } from '../ui';
import { useFavorito } from './useFavorito';

type Props = { clave: ClaveCalc; children: ReactNode; pie?: ReactNode; subtitulo?: string };

/** Marco de cada calculadora: cabecera con volver, estrella de favorito e historial filtrado. */
export function PantallaCalc({ clave, children, pie, subtitulo }: Props) {
  const c = calculadora(clave)!;
  const { favorito, alternar } = useFavorito(clave);
  const volver = () => (router.canGoBack() ? router.back() : router.replace('/'));
  return (
    <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla
        pie={pie}
        encabezado={
          <EncabezadoApp
            titulo={c.titulo}
            subtitulo={subtitulo ?? c.detalle}
            onAtras={volver}
            acciones={
              <>
                <BotonRedondo icono={favorito ? 'star' : 'star-outline'} etiqueta={favorito ? 'Quitar de favoritos' : 'Agregar a favoritos'} onPress={() => void alternar()} />
                <BotonRedondo icono="time-outline" etiqueta="Historial de esta calculadora" onPress={() => router.push({ pathname: '/historial', params: { calc: clave } } as Href)} />
              </>
            }
          />
        }
      >
        {children}
      </Pantalla>
    </KeyboardAvoidingView>
  );
}
