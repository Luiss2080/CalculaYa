import type { ReactElement, ReactNode } from 'react';
import { ScrollView, View, type RefreshControlProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { espacios } from '../../ui/tokens';
import { BarraInferior, ALTO_TOTAL_BARRA } from './BarraInferior';

type Props = {
  /** La cabecera (normalmente un EncabezadoApp). */
  encabezado: ReactNode;
  children: ReactNode;
  /** Cuánto sube el contenido sobre la cabecera; igual al `solape` del EncabezadoApp. */
  solape?: number;
  refreshControl?: ReactElement<RefreshControlProps>;
  /** Zona fija abajo (por ejemplo el botón Guardar). */
  pie?: ReactNode;
  /** Si se indica, muestra la barra inferior con esa sección activa. */
  barra?: string;
};

/**
 * Marco común: fondo claro, cabecera de marca y contenido que se monta encima con scroll.
 * En tablet el contenido, el pie y la barra quedan centrados con un ancho máximo de 960 px.
 */
export function Pantalla({ encabezado, children, solape = 30, refreshControl, pie, barra }: Props) {
  const { bottom } = useSafeAreaInsets();
  const abajo = Math.max(bottom, 10);
  const reservado = barra ? ALTO_TOTAL_BARRA + abajo + espacios.l : pie ? espacios.l : espacios.xxl + bottom;
  return (
    <View className="flex-1 bg-fondo">
      {encabezado}
      {/* El margen va en una vista envolvente: en web, el ScrollView aplicaba su marginTop
          también al contenido, que quedaba recortado arriba. z-index: las capas absolutas de
          la cabecera se pintaban encima del contenido que la solapa. */}
      <View className="z-[1] flex-1" style={{ marginTop: -solape }}>
        <ScrollView
          className="z-[1] flex-1"
          contentContainerClassName="w-full max-w-contenido self-center gap-l px-l"
          contentContainerStyle={{ paddingBottom: reservado }}
          refreshControl={refreshControl}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      </View>
      {pie ? (
        <View className="z-[2] rounded-t-tarjeta bg-superficie px-xl pt-m shadow-pie" style={{ paddingBottom: bottom + espacios.m }}>
          <View className="w-full max-w-contenido self-center">{pie}</View>
        </View>
      ) : null}
      {barra ? (
        <View className="absolute inset-x-0 bottom-0 z-[3] items-center" style={{ paddingBottom: abajo }} pointerEvents="box-none">
          <View className="w-full max-w-[640px]">
            <BarraInferior activa={barra} />
          </View>
        </View>
      ) : null}
    </View>
  );
}
