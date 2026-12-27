import { Ionicons } from '@expo/vector-icons';
import { Switch, View } from 'react-native';

import { colores } from '../../theme';
import { usePaleta } from '../../ui/paleta';
import { Text } from '../Texto';
import { IconoMarca } from './IconoMarca';

/** Fila de preferencia con ícono, texto y un interruptor. */
export function Interruptor({ icono, texto, detalle, valor, onCambiar }: { icono: keyof typeof Ionicons.glyphMap; texto: string; detalle?: string; valor: boolean; onCambiar: (v: boolean) => void }) {
  const pal = usePaleta();
  return (
    <View className="min-h-[60px] flex-row items-center gap-m py-s">
      <IconoMarca icono={icono} tamano={44} variante="suave" />
      <View className="flex-1">
        <Text className="font-extra text-[15.5px] text-tinta">{texto}</Text>
        {detalle ? <Text className="mt-px text-[13px] text-gris">{detalle}</Text> : null}
      </View>
      <Switch
        accessibilityLabel={texto}
        value={valor}
        onValueChange={onCambiar}
        trackColor={{ true: colores.primario, false: pal.pista }}
        thumbColor={colores.blanco}
        // En web el color del pulgar activo se pide aparte.
        {...({ activeThumbColor: colores.blanco } as object)}
      />
    </View>
  );
}
