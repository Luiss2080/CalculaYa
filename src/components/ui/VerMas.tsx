import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator } from 'react-native';

import { colores } from '../../theme';
import { Text } from '../Texto';
import { Pulsa } from './Pulsa';

type Props = {
  /** Cuántos quedan por mostrar. */
  restan: number;
  /** Cuántos trae cada tanda. */
  tanda: number;
  /** Palabra en singular y plural: ['cliente', 'clientes']. */
  nombre: readonly [string, string];
  onPress: () => void;
  cargando?: boolean;
};

/** Botón «Ver más» de las listas largas que se dibujan por tandas. */
export function VerMas({ restan, tanda, nombre, onPress, cargando }: Props) {
  if (restan <= 0) return null;
  return (
    <Pulsa
      onPress={onPress}
      disabled={cargando}
      accessibilityLabel={`Ver ${Math.min(tanda, restan)} ${nombre[1]} más`}
      className="mt-m min-h-[48px] flex-row items-center justify-center gap-s self-center rounded-pildora border-[1.5px] border-marca bg-superficie px-xl"
    >
      {cargando ? <ActivityIndicator size="small" color={colores.primario} /> : <Ionicons name="chevron-down" size={18} color={colores.primario} />}
      <Text className="font-extra text-[14px] text-acento">
        Ver más ({restan} {restan === 1 ? nombre[0] : nombre[1]})
      </Text>
    </Pulsa>
  );
}
