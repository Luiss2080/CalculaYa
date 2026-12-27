import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { Pressable, View, type ImageSourcePropType } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colores } from '../../theme';
import { imagenes } from '../../ui/imagenes';
import { degradados, espacios } from '../../ui/tokens';
import { Text } from '../Texto';
import { FondoDegradado } from './FondoDegradado';
import { ImagenFondo } from './ImagenFondo';

/** La sombra del texto sobre la foto no tiene clase en NativeWind. */
const SOMBRA_TEXTO = { textShadowColor: 'rgba(0,0,0,0.35)', textShadowRadius: 6 } as const;

type BotonRedondoProps = {
  icono: keyof typeof Ionicons.glyphMap;
  etiqueta: string;
  onPress: () => void;
  /** Número para el globito rojo. */
  contador?: number;
};

/** Botón circular oscuro translúcido para la cabecera. */
export function BotonRedondo({ icono, etiqueta, onPress, contador }: BotonRedondoProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={contador ? `${etiqueta}, ${contador} sin leer` : etiqueta}
      onPress={onPress}
      hitSlop={6}
      className="h-[46px] w-[46px] items-center justify-center rounded-pildora border border-white/25 bg-[rgba(15,23,42,0.55)] active:opacity-80"
    >
      <Ionicons name={icono} size={22} color={colores.blanco} />
      {contador ? (
        <View className="absolute -right-[2px] -top-[2px] h-[18px] min-w-[18px] items-center justify-center rounded-pildora border-2 border-white bg-peligro px-xs">
          <Text className="font-extra text-[10px] text-white">{contador > 9 ? '9+' : contador}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

type Props = {
  titulo: string;
  subtitulo?: string;
  /** Imagen de fondo; por defecto la cabecera del inicio. */
  imagen?: ImageSourcePropType;
  /** Elemento a la izquierda del título, por ejemplo el avatar. */
  izquierda?: ReactNode;
  /** Botones redondos a la derecha. */
  acciones?: ReactNode;
  onAtras?: () => void;
  /** Contenido extra debajo del título. */
  children?: ReactNode;
  /** Espacio que deja abajo para que la hoja se monte encima. */
  solape?: number;
  /** Alto mínimo del área de la imagen (sin contar la barra de estado). */
  altoMinimo?: number;
};

/** Cabecera de marca: ilustración con velo degradado, título blanco y botones redondos. */
export function EncabezadoApp({ titulo, subtitulo, imagen = imagenes.cabeceraInicio, izquierda, acciones, onAtras, children, solape = 30, altoMinimo = 120 }: Props) {
  const { top } = useSafeAreaInsets();
  return (
    <View
      className="overflow-hidden bg-marca-secundario px-xl"
      // Depende del área segura y del solape de cada pantalla.
      style={{ paddingTop: top + espacios.m, paddingBottom: solape + espacios.l, minHeight: top + altoMinimo + solape }}
    >
      <FondoDegradado colores={degradados.boton} />
      <ImagenFondo source={imagen} />
      <FondoDegradado colores={degradados.velo} direccion="vertical" />
      <View className="w-full max-w-contenido flex-row items-center self-center">
        {onAtras ? <BotonRedondo icono="chevron-back" etiqueta="Volver" onPress={onAtras} /> : null}
        {izquierda}
        <View className="mx-m flex-1">
          {subtitulo && izquierda ? (
            <Text className="mt-[2px] font-negrita text-[14px] text-white/90" style={SOMBRA_TEXTO} numberOfLines={1}>
              {subtitulo}
            </Text>
          ) : null}
          <Text accessibilityRole="header" className={`font-extra text-white ${izquierda ? 'text-[28px]' : 'text-[22px]'}`} style={SOMBRA_TEXTO} numberOfLines={1}>
            {titulo}
          </Text>
          {subtitulo && !izquierda ? (
            <Text className="mt-[2px] font-negrita text-[14px] text-white/90" style={SOMBRA_TEXTO} numberOfLines={1}>
              {subtitulo}
            </Text>
          ) : null}
        </View>
        {acciones ? <View className="flex-row gap-s">{acciones}</View> : null}
      </View>
      <View className="w-full max-w-contenido self-center">{children}</View>
    </View>
  );
}
