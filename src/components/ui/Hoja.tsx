import { useState, type ReactNode } from 'react';
import { Image, View, type StyleProp, type ViewStyle } from 'react-native';

import { imagenes } from '../../ui/imagenes';
import { espacios } from '../../ui/tokens';

type Props = {
  children: ReactNode;
  className?: string;
  style?: StyleProp<ViewStyle>;
  /** Relleno interno; por defecto 16. */
  relleno?: number;
  /** Curva decorativa en la esquina inferior derecha (como la ola verde de CrucePass). */
  curva?: boolean;
};

/** Tarjeta blanca de esquinas 24 con sombra suave (equivale a `Hoja` de CrucePass). */
export function Hoja({ children, className = '', style, relleno = espacios.l, curva }: Props) {
  const [medida, setMedida] = useState({ ancho: 0, alto: 0 });
  return (
    <View
      className={`rounded-tarjeta bg-superficie shadow-tarjeta ${className}`}
      // El relleno es un número que elige cada pantalla.
      style={[{ padding: relleno }, style]}
      onLayout={curva ? (e) => setMedida({ ancho: Math.round(e.nativeEvent.layout.width), alto: Math.round(e.nativeEvent.layout.height) }) : undefined}
    >
      {curva && medida.ancho > 0 ? (
        <View className="absolute inset-0 overflow-hidden rounded-tarjeta" pointerEvents="none">
          <Image
            source={imagenes.curva}
            resizeMode="stretch"
            accessibilityIgnoresInvertColors
            // Medidas calculadas con el tamaño real de la tarjeta.
            style={{ position: 'absolute', right: 0, bottom: 0, width: medida.ancho, height: Math.round(Math.min(medida.alto * 0.4, 84)), opacity: 0.55 }}
          />
        </View>
      ) : null}
      {children}
    </View>
  );
}
