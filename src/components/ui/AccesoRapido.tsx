import { Ionicons } from '@expo/vector-icons';

import { Text } from '../Texto';
import { IconoMarca } from './IconoMarca';
import { Pulsa } from './Pulsa';

type Props = {
  icono: keyof typeof Ionicons.glyphMap;
  titulo: string;
  detalle?: string;
  onPress: () => void;
};

/** Tarjeta cuadrada con ícono de marca, título y detalle corto (equivale a `AccesoRapido`). */
export function AccesoRapido({ icono, titulo, detalle, onPress }: Props) {
  return (
    <Pulsa
      onPress={onPress}
      accessibilityLabel={detalle ? `${titulo}, ${detalle}` : titulo}
      className="min-h-[120px] flex-1 items-center justify-center rounded-tarjeta bg-superficie px-xs py-m shadow-tarjeta"
    >
      <IconoMarca icono={icono} tamano={52} />
      <Text className="mt-s text-center font-extra text-[15px] text-tinta" numberOfLines={1}>
        {titulo}
      </Text>
      {detalle ? (
        <Text className="text-center text-[12.5px] text-gris" numberOfLines={1}>
          {detalle}
        </Text>
      ) : null}
    </Pulsa>
  );
}
