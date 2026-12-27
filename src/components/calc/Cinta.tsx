import { View } from 'react-native';

import { Text } from '../Texto';
import { Hoja, Pulsa, TituloSeccion } from '../ui';
import type { Linea } from './useExpresion';

/** Cuentas de esta sesión: tocar una la vuelve a poner en el visor. */
export function Cinta({ lineas, onElegir }: { lineas: Linea[]; onElegir: (l: Linea) => void }) {
  if (!lineas.length) return null;
  return (
    <Hoja className="gap-s">
      <TituloSeccion titulo="En esta sesión" subtitulo="Toca una cuenta para volver a usarla" />
      {lineas.slice(0, 8).map((l, i) => (
        <Pulsa key={i} accessibilityLabel={`${l.expresion} igual a ${l.resultado}`} onPress={() => onElegir(l)} className="min-h-[44px] flex-row items-center justify-between gap-m border-b border-linea py-s">
          <Text className="flex-1 text-[14px] text-gris" numberOfLines={1}>
            {l.expresion}
          </Text>
          <Text className="font-extra text-[16px] text-tinta" numberOfLines={1}>
            = {l.resultado}
          </Text>
        </Pulsa>
      ))}
      <View />
    </Hoja>
  );
}
