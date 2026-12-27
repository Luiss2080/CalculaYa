import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { View } from 'react-native';

import type { Calculadora } from '../../lib/catalogo';
import { usePaleta } from '../../ui/paleta';
import { Text } from '../Texto';
import { IconoMarca, Pulsa } from '../ui';

type Props = { calc: Calculadora; favorito?: boolean; onFavorito?: () => void; compacta?: boolean };

/** Tarjeta de una calculadora: ícono con degradado, nombre y detalle; la estrella la marca como favorita. */
export function TarjetaCalc({ calc, favorito, onFavorito, compacta }: Props) {
  const pal = usePaleta();
  if (compacta) {
    return (
      <Pulsa accessibilityLabel={calc.titulo} onPress={() => router.push(calc.ruta)} className="min-h-[112px] flex-1 items-center justify-center gap-s rounded-tarjeta bg-superficie p-m shadow-tarjeta">
        <IconoMarca icono={calc.icono} tamano={46} />
        <Text className="text-center font-extra text-[13.5px] text-tinta" numberOfLines={2}>
          {calc.titulo}
        </Text>
      </Pulsa>
    );
  }
  return (
    <View className="flex-row items-center rounded-tarjeta bg-superficie shadow-tarjeta">
      <Pulsa accessibilityLabel={`${calc.titulo}. ${calc.detalle}`} onPress={() => router.push(calc.ruta)} className="flex-1 flex-row items-center gap-m p-l">
        <IconoMarca icono={calc.icono} tamano={48} />
        <View className="flex-1">
          <Text className="font-extra text-[15.5px] text-tinta" numberOfLines={1}>
            {calc.titulo}
          </Text>
          <Text className="mt-[2px] text-[13px] text-gris" numberOfLines={2}>
            {calc.detalle}
          </Text>
        </View>
      </Pulsa>
      {onFavorito ? (
        <Pulsa accessibilityLabel={favorito ? `Quitar ${calc.titulo} de favoritos` : `Agregar ${calc.titulo} a favoritos`} accessibilityState={{ selected: favorito }} onPress={onFavorito} className="mr-s h-11 w-11 items-center justify-center rounded-pildora">
          <Ionicons name={favorito ? 'star' : 'star-outline'} size={22} color={favorito ? pal.aviso : pal.gris} />
        </Pulsa>
      ) : null}
    </View>
  );
}
