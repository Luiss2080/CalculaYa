import { Ionicons } from '@expo/vector-icons';
import { useState, type ReactNode } from 'react';
import { Animated, PanResponder, Platform, Pressable, View } from 'react-native';

import { Text } from '../Texto';

export type AccionDeslizable = { texto: string; icono: keyof typeof Ionicons.glyphMap; color: string; onPress: () => void };

const ANCHO_ACCION = 84;

/**
 * Fila que se desliza a la izquierda para mostrar acciones (como en CrucePass).
 * Las mismas acciones deben estar también en el menú de la fila, para quien no desliza.
 */
export function FilaDeslizable({ children, acciones }: { children: ReactNode; acciones: AccionDeslizable[] }) {
  const [x] = useState(() => new Animated.Value(0));
  const total = acciones.length * ANCHO_ACCION;

  // Los gestos y su estado viven juntos: se crean una vez y no hace falta volver a dibujar.
  const [{ gestos, mover }] = useState(() => {
    const nativo = Platform.OS !== 'web';
    let abierta = false;
    const mover = (a: number) => {
      abierta = a !== 0;
      Animated.spring(x, { toValue: a, useNativeDriver: nativo, damping: 20, stiffness: 220 }).start();
    };
    const gestos = PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
      onPanResponderMove: (_, g) => {
        const base = abierta ? -total : 0;
        x.setValue(Math.min(0, Math.max(-total - 20, base + g.dx)));
      },
      onPanResponderRelease: (_, g) => {
        const base = abierta ? -total : 0;
        mover(base + g.dx < -total / 2 ? -total : 0);
      },
      onPanResponderTerminate: () => mover(abierta ? -total : 0),
    });
    return { gestos, mover };
  });

  return (
    <View className="overflow-hidden">
      <View className="absolute bottom-0 right-0 top-0 flex-row" style={{ width: total }}>
        {acciones.map((a) => (
          <Pressable
            key={a.texto}
            accessibilityRole="button"
            accessibilityLabel={a.texto}
            onPress={() => {
              mover(0);
              a.onPress();
            }}
            className="flex-1 items-center justify-center gap-[2px]"
            style={{ backgroundColor: a.color }}
          >
            <Ionicons name={a.icono} size={20} color="#FFFFFF" />
            <Text className="font-extra text-[11.5px] text-white" numberOfLines={1}>
              {a.texto}
            </Text>
          </Pressable>
        ))}
      </View>
      <Animated.View className="bg-superficie" style={{ transform: [{ translateX: x }] }} {...gestos.panHandlers}>
        {children}
      </Animated.View>
    </View>
  );
}
