import { Ionicons } from '@expo/vector-icons';
import { ScrollView, View } from 'react-native';

import { colores } from '../../theme';
import { Text } from '../Texto';
import { Pulsa } from './Pulsa';
import { usePaleta } from '../../ui/paleta';

export type OpcionChip<T> = {
  valor: T;
  texto: string;
  icono?: keyof typeof Ionicons.glyphMap;
  contador?: number;
};

type Props<T> = {
  opciones: OpcionChip<T>[];
  /** Opción elegida; null si ninguna. */
  valor: T | null;
  onCambiar: (valor: T) => void;
  /** Texto para lectores de pantalla, por ejemplo «Filtrar clientes». */
  etiqueta?: string;
  /** En una sola fila que se desliza de costado (muchas opciones, por ejemplo categorías). */
  deslizable?: boolean;
};

/** Fila de chips en píldora que pasa a la línea siguiente si no caben (filtros, opciones). */
export function Chips<T extends string | number>({ opciones, valor, onCambiar, etiqueta, deslizable }: Props<T>) {
  const pal = usePaleta();
  const chips = opciones.map((o) => {
    const activo = o.valor === valor;
    return (
      <Pulsa
        key={String(o.valor)}
        accessibilityRole="radio"
        accessibilityState={{ selected: activo }}
        accessibilityLabel={o.texto}
        onPress={() => onCambiar(o.valor)}
        className={`min-h-[40px] flex-row items-center gap-[6px] rounded-pildora border-[1.5px] px-[14px] ${activo ? 'border-marca-secundario bg-marca-secundario' : 'border-linea bg-superficie'}`}
      >
        {o.icono ? <Ionicons name={o.icono} size={16} color={activo ? colores.blanco : pal.acento} /> : null}
        <Text className={`font-negrita text-[14px] ${activo ? 'text-white' : 'text-tinta'}`}>{o.texto}</Text>
        {o.contador != null ? (
          <View className={`h-[22px] min-w-[22px] items-center justify-center rounded-pildora px-[6px] ${activo ? 'bg-white' : 'bg-marca-suave'}`}>
            <Text className={`font-extra text-[12px] ${activo ? 'text-marca-secundario' : 'text-acento'}`}>{o.contador}</Text>
          </View>
        ) : null}
      </Pulsa>
    );
  });
  if (deslizable) {
    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="flex-row gap-s pr-s" accessibilityRole="radiogroup" accessibilityLabel={etiqueta}>
        {chips}
      </ScrollView>
    );
  }
  return (
    <View className="flex-row flex-wrap gap-s" accessibilityRole="radiogroup" accessibilityLabel={etiqueta}>
      {chips}
    </View>
  );
}
