import { View } from 'react-native';

import { Text } from '../Texto';

type Props = { etiqueta: string; valor: string; destacado?: boolean; separador?: boolean; color?: string };

/** Fila «etiqueta · valor» para detalles y resúmenes. */
export function FilaDato({ etiqueta, valor, destacado, separador = true, color }: Props) {
  return (
    <View className={`flex-row justify-between items-center py-m gap-m ${separador ? 'border-b border-b-linea' : ''}`} accessible accessibilityLabel={`${etiqueta}: ${valor}`}>
      <Text className="text-[14px] text-gris shrink">{etiqueta}</Text>
      <Text className={`shrink font-extra text-tinta text-right ${destacado ? 'text-[17px]' : 'text-[14.5px]'}`} style={color ? { color } : null} selectable>
        {valor}
      </Text>
    </View>
  );
}
