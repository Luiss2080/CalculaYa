import { Children, type ReactNode } from 'react';
import { View } from 'react-native';

import { useDiseno } from '../../ui/diseno';

/** En tablet pone los hijos lado a lado (formularios en 2 columnas); en celular, uno debajo del otro. */
export function Columnas({ children }: { children: ReactNode }) {
  const { esTablet } = useDiseno();
  if (!esTablet) return <View className="gap-l">{children}</View>;
  return (
    <View className="flex-row items-start gap-l">
      {Children.toArray(children).map((h, i) => (
        <View key={i} className="flex-1">
          {h}
        </View>
      ))}
    </View>
  );
}
