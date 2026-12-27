import { View } from 'react-native';

import { usePaleta } from '../../ui/paleta';
import { Text, TextInput } from '../Texto';
import { Hoja } from '../ui';

type Props = {
  expr: string;
  onCambiar: (t: string) => void;
  previa: string | null;
  resultado: string | null;
  error: string | null;
  /** Texto pequeño arriba (por ejemplo «Grados»). */
  modo?: string;
};

/** Pantalla de la calculadora: la expresión (editable con el teclado del teléfono) y el resultado. */
export function Visor({ expr, onCambiar, previa, resultado, error, modo }: Props) {
  const pal = usePaleta();
  return (
    <Hoja className="gap-xs" relleno={18}>
      <View className="flex-row items-center justify-between">
        <Text className="font-extra text-[12px] tracking-[0.4px] text-gris">{modo ?? 'DECIMAL EXACTO'}</Text>
        {resultado !== null ? <Text className="font-negrita text-[12px] text-acento">Resultado</Text> : null}
      </View>
      <TextInput
        value={expr}
        onChangeText={onCambiar}
        placeholder="0"
        placeholderTextColor={pal.gris}
        accessibilityLabel="Operación"
        className={`text-right font-negrita ${resultado !== null ? 'text-[18px] text-gris' : 'text-[28px] text-tinta'}`}
        autoCorrect={false}
        autoCapitalize="none"
        multiline
      />
      <Text
        accessibilityLiveRegion="polite"
        className={`text-right font-extra ${error ? 'text-[15px] text-peligro dark:text-peligro-claro' : resultado !== null ? 'text-[38px] text-acento' : 'text-[20px] text-gris'}`}
        numberOfLines={2}
        adjustsFontSizeToFit
        selectable
      >
        {error ?? (resultado !== null ? `= ${resultado}` : previa !== null ? `= ${previa}` : ' ')}
      </Text>
    </Hoja>
  );
}
