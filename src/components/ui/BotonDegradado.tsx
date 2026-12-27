import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, View, type StyleProp, type ViewStyle } from 'react-native';

import { colores } from '../../theme';
import { degradados, radios } from '../../ui/tokens';
import { Text } from '../Texto';
import { FondoDegradado } from './FondoDegradado';
import { Pulsa } from './Pulsa';
import { usePaleta } from '../../ui/paleta';

type Props = {
  texto: string;
  onPress: () => void;
  icono?: keyof typeof Ionicons.glyphMap;
  cargando?: boolean;
  deshabilitado?: boolean;
  className?: string;
  style?: StyleProp<ViewStyle>;
  /** `contorno`: botón secundario blanco con borde; `peligro`: rojo para acciones destructivas. */
  variante?: 'marca' | 'contorno' | 'peligro';
};

const VARIANTE = {
  marca: 'shadow-boton',
  contorno: 'border-[1.5px] border-marca-claro bg-superficie',
  peligro: 'bg-peligro',
} as const;

/** Botón en píldora: principal con el degradado de marca, o secundario con contorno. */
export function BotonDegradado({ texto, onPress, icono, cargando, deshabilitado, className = '', style, variante = 'marca' }: Props) {
  const pal = usePaleta();
  const inactivo = deshabilitado || cargando;
  const tinta = variante === 'contorno' ? pal.acento : colores.blanco;
  return (
    <Pulsa
      onPress={onPress}
      disabled={inactivo}
      accessibilityLabel={texto}
      accessibilityState={{ disabled: !!inactivo, busy: !!cargando }}
      className={`h-[54px] justify-center rounded-pildora px-[18px] ${VARIANTE[variante]} ${inactivo ? 'opacity-[0.55]' : ''} ${className}`}
      style={style}
    >
      {variante === 'marca' ? <FondoDegradado colores={degradados.boton} radio={radios.pildora} direccion="horizontal" /> : null}
      <View className="flex-row items-center justify-center gap-s">
        {cargando ? (
          <ActivityIndicator color={tinta} />
        ) : (
          <>
            {icono ? <Ionicons name={icono} size={20} color={tinta} /> : null}
            <Text className={`font-extra text-[16px] ${variante === 'contorno' ? 'text-acento' : 'text-white'}`} numberOfLines={1}>
              {texto}
            </Text>
          </>
        )}
      </View>
    </Pulsa>
  );
}
