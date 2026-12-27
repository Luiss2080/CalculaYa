import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Animated, Platform, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colores } from '../../theme';
import { Text } from '../Texto';
import { useReducirMovimiento } from './movimiento';

export type DatosToast = {
  texto: string;
  icono?: keyof typeof Ionicons.glyphMap;
  /** Botón a la derecha, por ejemplo «Deshacer». */
  accion?: { texto: string; onPress: () => void };
};

type Props = { toast: (DatosToast & { id: number }) | null; onCerrar: () => void };

/** Aviso breve abajo que entra y sale solo; con «Deshacer» dura más. */
export function Toast({ toast, onCerrar }: Props) {
  const { bottom } = useSafeAreaInsets();
  const reducir = useReducirMovimiento();
  const [entrada] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!toast) return;
    const nativo = Platform.OS !== 'web';
    entrada.setValue(reducir ? 1 : 0);
    if (!reducir) Animated.spring(entrada, { toValue: 1, useNativeDriver: nativo, damping: 16, stiffness: 200 }).start();
    const espera = setTimeout(
      () => {
        if (reducir) onCerrar();
        else Animated.timing(entrada, { toValue: 0, duration: 220, useNativeDriver: nativo }).start(() => onCerrar());
      },
      toast.accion ? 5000 : 3000,
    );
    return () => clearTimeout(espera);
  }, [toast, reducir, entrada, onCerrar]);

  if (!toast) return null;
  return (
    <View className="absolute inset-x-0 items-center px-l" style={{ bottom: bottom + 104 }} pointerEvents="box-none">
      <Animated.View
        accessibilityLiveRegion="polite"
        accessibilityRole="alert"
        className="w-full max-w-hoja flex-row items-center gap-m rounded-boton bg-marca-oscuro px-l py-m shadow-barra"
        style={{ opacity: entrada, transform: [{ translateY: entrada.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) }] }}
      >
        <Ionicons name={toast.icono ?? 'checkmark-circle'} size={22} color={colores.claro} />
        <Text className="flex-1 font-negrita text-[14.5px] text-white">{toast.texto}</Text>
        {toast.accion ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              toast.accion?.onPress();
              onCerrar();
            }}
            hitSlop={8}
            className="rounded-pildora bg-white/10 px-m py-[6px]"
          >
            <Text className="font-extra text-[14px] text-marca-claro">{toast.accion.texto}</Text>
          </Pressable>
        ) : null}
      </Animated.View>
    </View>
  );
}
