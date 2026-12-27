import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Animated, Platform, View } from 'react-native';

import { Hoja } from './Hoja';
import { useReducirMovimiento } from './movimiento';

/** Brillo que cruza el esqueleto de izquierda a derecha (shimmer). */
function Brillo({ ancho }: { ancho: number }) {
  const reducir = useReducirMovimiento();
  const [x] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reducir || !ancho) return;
    const a = Animated.loop(Animated.timing(x, { toValue: 1, duration: 1200, useNativeDriver: Platform.OS !== 'web' }));
    a.start();
    return () => a.stop();
  }, [x, reducir, ancho]);
  if (reducir || !ancho) return null;
  return (
    <Animated.View pointerEvents="none" className="absolute bottom-0 top-0 w-[45%]" style={{ transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [-ancho * 0.5, ancho] }) }] }}>
      {/* LinearGradient es de terceros: va con style. */}
      <LinearGradient colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.75)', 'rgba(255,255,255,0)']} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={{ flex: 1 }} />
    </Animated.View>
  );
}

/** Bloque gris del esqueleto. */
export function Bloque({ className = '' }: { className?: string }) {
  return <View className={`rounded-[7px] bg-fondo ${className}`} />;
}

/** Esqueleto de una lista mientras carga, con brillo (sin bloquear el botón volver). */
export function Cargando({ filas = 4 }: { filas?: number }) {
  const [ancho, setAncho] = useState(0);
  return (
    <Hoja>
      <View className="gap-m overflow-hidden" accessibilityLabel="Cargando" accessibilityRole="progressbar" onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
        {Array.from({ length: filas }, (_, i) => (
          <View key={i} className="flex-row items-center gap-m">
            <Bloque className="h-11 w-11 rounded-icono" />
            <View className="flex-1 gap-[6px]">
              <Bloque className="h-[13px] w-[60%]" />
              <Bloque className="h-[10px] w-[35%]" />
            </View>
          </View>
        ))}
        <Brillo ancho={ancho} />
      </View>
    </Hoja>
  );
}
