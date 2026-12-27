import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, View } from 'react-native';

import { colores } from '../../theme';
import { espacios } from '../../ui/tokens';
import { Text } from '../Texto';
import { BotonDegradado } from './BotonDegradado';
import { Hoja } from './Hoja';
import { IconoMarca } from './IconoMarca';

type Props = {
  visible: boolean;
  titulo: string;
  mensaje?: string;
  icono?: keyof typeof Ionicons.glyphMap;
  textoAceptar?: string;
  onAceptar: () => void;
  /** Si se indica, aparece un botón secundario «Cancelar». */
  textoCancelar?: string;
  onCancelar?: () => void;
  /** Acción destructiva: botón rojo e ícono de alerta. */
  peligro?: boolean;
};

/** Diálogo centrado con el estilo de la app, en lugar de Alert.alert (equivale a `DialogoApp`). */
export function DialogoApp({ visible, titulo, mensaje, icono = 'information-circle-outline', textoAceptar = 'Aceptar', onAceptar, textoCancelar, onCancelar, peligro }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancelar ?? onAceptar}>
      <View className="flex-1 justify-center bg-[rgba(15,23,42,0.55)] p-xxl">
        <Hoja className="w-full max-w-[440px] self-center" relleno={espacios.xxl} curva>
          {peligro ? (
            <View className="h-14 w-14 items-center justify-center rounded-campo bg-peligro-suave">
              <Ionicons name={icono} size={28} color={colores.peligro} />
            </View>
          ) : (
            <IconoMarca icono={icono} tamano={56} />
          )}
          <Text accessibilityRole="header" className="mt-l font-extra text-[21px] text-tinta">
            {titulo}
          </Text>
          {mensaje ? <Text className="mt-s text-[15px] leading-[21px] text-gris">{mensaje}</Text> : null}
          <View className="mt-xl flex-row items-center justify-end gap-m">
            {textoCancelar && onCancelar ? (
              <Pressable accessibilityRole="button" onPress={onCancelar} className="p-m">
                <Text className="font-extra text-[15px] text-acento">{textoCancelar}</Text>
              </Pressable>
            ) : null}
            <BotonDegradado texto={textoAceptar} onPress={onAceptar} variante={peligro ? 'peligro' : 'marca'} style={{ minWidth: 140 }} />
          </View>
        </Hoja>
      </View>
    </Modal>
  );
}
