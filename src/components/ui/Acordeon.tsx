import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Animated, Platform, Pressable, View } from 'react-native';

import { Text } from '../Texto';
import { useReducirMovimiento } from './movimiento';
import { usePaleta } from '../../ui/paleta';

/** Pregunta que se abre y cierra con la flecha girando y la respuesta apareciendo. */
export function Acordeon({ pregunta, respuesta, abierto, onAlternar }: { pregunta: string; respuesta: string; abierto: boolean; onAlternar: () => void }) {
  const pal = usePaleta();
  const reducir = useReducirMovimiento();
  const [giro] = useState(() => new Animated.Value(abierto ? 1 : 0));
  useEffect(() => {
    if (reducir) giro.setValue(abierto ? 1 : 0);
    else Animated.timing(giro, { toValue: abierto ? 1 : 0, duration: 220, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [abierto, reducir, giro]);
  return (
    <View className="py-s">
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: abierto }} onPress={onAlternar} className="min-h-[48px] flex-row items-center gap-m">
        <Text className="flex-1 font-extra text-[15px] text-tinta">{pregunta}</Text>
        <Animated.View style={{ transform: [{ rotate: giro.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] }) }] }}>
          <Ionicons name="chevron-down" size={20} color={pal.acento} />
        </Animated.View>
      </Pressable>
      {abierto ? (
        <Animated.View style={{ opacity: giro }}>
          <Text className="pb-s text-[14.5px] leading-[21px] text-gris">{respuesta}</Text>
        </Animated.View>
      ) : null}
    </View>
  );
}
