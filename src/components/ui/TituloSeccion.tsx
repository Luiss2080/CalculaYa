import { Pressable, View } from 'react-native';

import { Text } from '../Texto';

type Props = {
  titulo: string;
  subtitulo?: string;
  /** Texto del enlace a la derecha, por ejemplo «Ver todo». */
  accion?: string;
  onAccion?: () => void;
};

/** Título de sección con la barra vertical de color (equivale a `TituloSeccion`). */
export function TituloSeccion({ titulo, subtitulo, accion, onAccion }: Props) {
  return (
    <View className="flex-row items-center gap-s">
      <View className="min-h-[20px] w-1 self-stretch rounded-sm bg-marca" />
      <View className="flex-1">
        <Text accessibilityRole="header" className="font-extra text-[18px] text-tinta">
          {titulo}
        </Text>
        {subtitulo ? <Text className="text-[13px] text-gris">{subtitulo}</Text> : null}
      </View>
      {accion && onAccion ? (
        <Pressable accessibilityRole="button" accessibilityLabel={accion} onPress={onAccion} hitSlop={10} className="min-h-[32px] justify-center">
          <Text className="font-extra text-[14px] text-acento">{accion}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
