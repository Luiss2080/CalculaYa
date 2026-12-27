import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, View, type TextInputProps } from 'react-native';

import { colores } from '../../theme';
import { Text, TextInput } from '../Texto';
import { usePaleta } from '../../ui/paleta';

type Props = Omit<TextInputProps, 'style'> & {
  etiqueta: string;
  icono: keyof typeof Ionicons.glyphMap;
  error?: string | null | false;
  /** Muestra el ojo para ver u ocultar el texto (contraseñas). */
  secreto?: boolean;
  /** Texto de ayuda debajo, cuando no hay error. */
  ayuda?: string;
  /** Texto fijo a la derecha, por ejemplo «Bs». */
  sufijo?: string;
};

/** Campo en píldora con etiqueta, ícono en círculo y error visible (equivale a `Campo`). */
export function Campo({ etiqueta, icono, error, secreto, ayuda, sufijo, ...resto }: Props) {
  const pal = usePaleta();
  const [visible, setVisible] = useState(false);
  const [enfocado, setEnfocado] = useState(false);
  const borde = error ? pal.peligro : enfocado ? colores.primario : pal.linea;
  const varias = !!resto.multiline;

  return (
    <View className="gap-[6px]">
      <Text className="text-[13px] font-negrita text-tinta ml-[4px]">{etiqueta}</Text>
      <View
        className={`flex-row border-[1.5px] pl-[6px] pr-[14px] ${varias ? 'min-h-[110px] items-start rounded-boton py-[8px]' : 'h-[54px] items-center rounded-pildora'} ${enfocado ? 'bg-superficie' : 'bg-fondo'}`}
        // El color del borde cambia con el foco y el error.
        style={{ borderColor: borde }}
      >
        <View className="w-[40px] h-[40px] rounded-[20px] bg-marca-suave items-center justify-center">
          <Ionicons name={icono} size={18} color={pal.acento} />
        </View>
        <TextInput
          accessibilityLabel={etiqueta}
          placeholderTextColor={pal.gris}
          secureTextEntry={secreto && !visible}
          autoCorrect={false}
          {...resto}
          autoCapitalize={secreto ? 'none' : resto.autoCapitalize}
          onFocus={(e) => {
            setEnfocado(true);
            resto.onFocus?.(e);
          }}
          onBlur={(e) => {
            setEnfocado(false);
            resto.onBlur?.(e);
          }}
          className={`ml-[10px] min-w-0 flex-1 text-[15px] text-tinta ${varias ? 'min-h-[90px] pb-0 pt-[10px]' : 'py-0'}`}
          style={varias && { textAlignVertical: 'top' }}
        />
        {sufijo ? <Text className="text-[14px] font-extra text-gris ml-[6px]">{sufijo}</Text> : null}
        {secreto ? (
          <Pressable accessibilityRole="button" accessibilityLabel={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'} onPress={() => setVisible((v) => !v)} hitSlop={10} className="p-[4px]">
            <Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={20} color={pal.gris} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <View className="flex-row items-center gap-[4px] ml-[12px]" accessibilityLiveRegion="polite">
          <Ionicons name="alert-circle" size={14} color={pal.peligro} />
          <Text className="text-peligro dark:text-peligro-claro text-[12.5px] font-negrita flex-1">{error}</Text>
        </View>
      ) : ayuda ? (
        <Text className="text-gris text-[12.5px] ml-[12px]">{ayuda}</Text>
      ) : null}
    </View>
  );
}
