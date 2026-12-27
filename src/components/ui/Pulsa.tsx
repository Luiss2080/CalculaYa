import { cssInterop } from 'nativewind';
import { useState, type ReactNode } from 'react';
import { Animated, Platform, Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import { useReducirMovimiento } from './movimiento';

/** Pressable animable: la escala se aplica a todo el botón (fondo, borde y contenido). */
const PressableAnimado = Animated.createAnimatedComponent(Pressable);
cssInterop(PressableAnimado, { className: 'style' });

type Props = Omit<PressableProps, 'style' | 'children'> & {
  children: ReactNode;
  className?: string;
  style?: StyleProp<ViewStyle>;
};

/** Botón que se achica un 4 % al presionarlo; respeta «reducir movimiento». */
export function Pulsa({ children, style, className, onPressIn, onPressOut, ...resto }: Props) {
  const reducir = useReducirMovimiento();
  const [escala] = useState(() => new Animated.Value(1));
  const animar = (valor: number) => Animated.spring(escala, { toValue: valor, useNativeDriver: Platform.OS !== 'web', speed: 40, bounciness: 6 }).start();

  return (
    <PressableAnimado
      accessibilityRole="button"
      {...resto}
      className={className}
      style={[style, { transform: [{ scale: escala }] }]}
      onPressIn={(e) => {
        if (!reducir) animar(0.96);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        if (!reducir) animar(1);
        onPressOut?.(e);
      }}
    >
      {children}
    </PressableAnimado>
  );
}
