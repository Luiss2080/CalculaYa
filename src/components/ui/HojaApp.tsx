import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Image, Modal, Platform, Pressable, ScrollView, View, type ImageSourcePropType } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { espacios } from '../../ui/tokens';
import { Text } from '../Texto';
import { IconoMarca } from './IconoMarca';
import { useReducirMovimiento } from './movimiento';
import { Pulsa } from './Pulsa';
import { usePaleta } from '../../ui/paleta';

export type OpcionHojaDatos = {
  icono: keyof typeof Ionicons.glyphMap;
  texto: string;
  detalle?: string;
  onPress?: () => void;
  /** Acción destructiva (se pinta en rojo). */
  peligro?: boolean;
  /** Imagen de catálogo en lugar del ícono (por ejemplo, la categoría del producto). */
  imagen?: ImageSourcePropType;
  /** Elemento a la derecha en lugar de la flecha (monto, insignia). */
  derecha?: ReactNode;
  /** Opción marcada como elegida. */
  elegida?: boolean;
  /** Elemento a la izquierda en lugar del ícono (por ejemplo el avatar del cliente). */
  inicio?: ReactNode;
};

/** Fila de lista con ícono de marca, texto, detalle y flecha (equivale a `OpcionHoja`). */
export function OpcionHoja({ icono, texto, detalle, onPress, peligro, imagen, derecha, elegida, inicio }: OpcionHojaDatos) {
  const pal = usePaleta();
  const contenido = (
    <>
      {inicio ? (
        inicio
      ) : peligro ? (
        <View className="h-11 w-11 items-center justify-center rounded-[13px] bg-peligro-suave">
          <Ionicons name={icono} size={22} color={pal.peligro} />
        </View>
      ) : imagen ? (
        <View className="h-11 w-11 items-center justify-center overflow-hidden rounded-icono bg-marca-suave">
          {/* Image en web necesita medidas en style. */}
          <Image source={imagen} style={{ width: 40, height: 40 }} accessibilityIgnoresInvertColors />
        </View>
      ) : (
        <IconoMarca icono={icono} tamano={44} />
      )}
      <View className="flex-1">
        <Text className={`font-extra text-[15.5px] ${peligro ? 'text-peligro dark:text-peligro-claro' : 'text-tinta'}`} numberOfLines={2}>
          {texto}
        </Text>
        {detalle ? (
          <Text className="mt-px text-[13px] text-gris" numberOfLines={2}>
            {detalle}
          </Text>
        ) : null}
      </View>
      {derecha ?? (elegida ? <Ionicons name="checkmark-circle" size={22} color={pal.acento} /> : onPress ? <Ionicons name="chevron-forward" size={20} color={pal.gris} /> : null)}
    </>
  );
  const clase = 'min-h-[60px] flex-row items-center gap-m py-s';
  if (!onPress) {
    return (
      <View className={clase} accessible accessibilityLabel={detalle ? `${texto}. ${detalle}` : texto}>
        {contenido}
      </View>
    );
  }
  return (
    <Pulsa onPress={onPress} accessibilityLabel={detalle ? `${texto}. ${detalle}` : texto} accessibilityState={{ selected: !!elegida }} className={clase}>
      {contenido}
    </Pulsa>
  );
}

/** Separador fino entre filas dentro de una hoja. */
export function Separador() {
  return <View className="ml-14 h-px bg-linea" />;
}

type Props = {
  visible: boolean;
  titulo: string;
  subtitulo?: string;
  opciones?: OpcionHojaDatos[];
  onCerrar: () => void;
  /** Contenido libre (por ejemplo un formulario) en lugar de opciones. */
  children?: ReactNode;
};

/** Hoja inferior con resorte, opciones o contenido (equivale a `HojaApp`). Tocar fuera o «Cancelar» la cierra. */
export function HojaApp({ visible, titulo, subtitulo, opciones = [], onCerrar, children }: Props) {
  const { bottom } = useSafeAreaInsets();
  const reducir = useReducirMovimiento();
  const [subida] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!visible) return;
    if (reducir) {
      subida.setValue(1);
      return;
    }
    subida.setValue(0);
    const a = Animated.spring(subida, { toValue: 1, useNativeDriver: Platform.OS !== 'web', damping: 18, stiffness: 180, mass: 0.9 });
    a.start();
    return () => a.stop();
  }, [visible, reducir, subida]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCerrar}>
      <View className="flex-1 items-center justify-end bg-[rgba(15,23,42,0.45)]">
        <Pressable className="absolute inset-0" onPress={onCerrar} accessibilityLabel="Cerrar" accessibilityRole="button" />
        <Animated.View
          className="max-h-[88%] w-full max-w-hoja rounded-t-tarjeta bg-superficie px-xl pt-m"
          // Valor animado y área segura: van en style.
          style={{ paddingBottom: bottom + espacios.l, transform: [{ translateY: subida.interpolate({ inputRange: [0, 1], outputRange: [420, 0] }) }] }}
        >
          <View className="h-[5px] w-11 self-center rounded-[3px] bg-linea" />
          <Text accessibilityRole="header" className="mt-l font-extra text-[19px] text-tinta">
            {titulo}
          </Text>
          {subtitulo ? <Text className="mt-[2px] text-[13.5px] text-gris">{subtitulo}</Text> : null}
          <ScrollView className="grow-0" keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {opciones.map((o, i) => (
              <OpcionHoja
                key={o.texto + i}
                {...o}
                onPress={
                  o.onPress
                    ? () => {
                        onCerrar();
                        o.onPress?.();
                      }
                    : undefined
                }
              />
            ))}
            {children}
          </ScrollView>
          <Pressable accessibilityRole="button" onPress={onCerrar} className="mt-s items-center py-[14px]">
            <Text className="font-extra text-[15px] text-acento">Cancelar</Text>
          </Pressable>
        </Animated.View>
      </View>
    </Modal>
  );
}
