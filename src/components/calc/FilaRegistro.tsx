import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import type { Registro } from '../../db/historial';
import { calculadora } from '../../lib/catalogo';
import { usePaleta } from '../../ui/paleta';
import { Text } from '../Texto';
import { Pulsa } from '../ui';

/** Fila del historial: ícono de la calculadora, nombre, operación, resultado, hora y nota. */
export function FilaRegistro({ r, onPress, onMenu }: { r: Registro; onPress: () => void; onMenu?: () => void }) {
  const pal = usePaleta();
  const c = calculadora(r.calculadora);
  return (
    <Pulsa onPress={onPress} onLongPress={onMenu} accessibilityLabel={`${r.titulo}. ${r.expresion}. Resultado ${r.resultado}${r.nota ? `. Nota: ${r.nota}` : ''}`} className="flex-row items-center gap-m px-l py-m">
      <View className="h-11 w-11 items-center justify-center rounded-icono bg-marca-suave">
        <Ionicons name={c?.icono ?? 'calculator'} size={21} color={pal.acento} />
      </View>
      <View className="flex-1 gap-[2px]">
        <View className="flex-row items-center gap-xs">
          {r.fijado ? <Ionicons name="pin" size={13} color={pal.aviso} /> : null}
          <Text className="flex-1 font-extra text-[14.5px] text-tinta" numberOfLines={1}>
            {r.titulo}
          </Text>
          <Text className="text-[12px] text-gris">{r.creado_en.slice(11, 16)}</Text>
        </View>
        <Text className="text-[13px] text-gris" numberOfLines={1}>
          {r.expresion}
        </Text>
        <Text className="font-extra text-[15px] text-acento" numberOfLines={1}>
          {r.resultado}
        </Text>
        {r.nota ? (
          <View className="flex-row items-center gap-xs">
            <Ionicons name="create-outline" size={13} color={pal.gris} />
            <Text className="flex-1 text-[12.5px] italic text-gris" numberOfLines={1}>
              {r.nota}
            </Text>
          </View>
        ) : null}
      </View>
    </Pulsa>
  );
}
