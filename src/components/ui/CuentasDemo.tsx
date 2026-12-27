import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { colores } from '../../theme';
import { Text } from '../Texto';
import { Pulsa } from './Pulsa';
import { usePaleta } from '../../ui/paleta';
import { MODO_DEMO } from '../../modoDemo';

export type CuentaDemo = {
  /** Texto corto del chip, por ejemplo «Rodrigo». */
  etiqueta: string;
  /** Rol o detalle debajo, por ejemplo «Contratista». */
  detalle: string;
  icono: keyof typeof Ionicons.glyphMap;
  usuario: string;
  clave: string;
};

type Props = {
  cuentas: CuentaDemo[];
  /** Rellena el formulario; el usuario luego pulsa «Iniciar sesión». */
  onElegir: (cuenta: CuentaDemo) => void;
  /** Usuario de la cuenta elegida, para marcarla. */
  elegida?: string | null;
};

/**
 * Fila «Acceso rápido de prueba»: al tocar una cuenta se rellenan usuario y contraseña (no entra solo).
 * Solo se muestra en modo demostración (MODO_DEMO): en la app publicada no aparece.
 */
export function CuentasDemo({ cuentas, onElegir, elegida }: Props) {
  const pal = usePaleta();
  if (!MODO_DEMO) return null;
  return (
    <View className="gap-s">
      <View className="flex-row items-center gap-[6px]">
        <Ionicons name="flash" size={14} color={pal.acento} />
        <Text className="text-[12.5px] font-extra text-gris tracking-[0.3px]">Acceso rápido de prueba</Text>
      </View>
      {/* Fila que pasa a la línea siguiente si no caben (un ScrollView horizontal cortaba chips en web). */}
      <View className="flex-row flex-wrap gap-s">
        {cuentas.map((c) => {
          const activa = c.usuario === elegida;
          return (
            <Pulsa
              key={c.usuario}
              accessibilityLabel={`Rellenar con la cuenta de ${c.etiqueta}, ${c.detalle}`}
              accessibilityState={{ selected: activa }}
              onPress={() => onElegir(c)}
              className={`flex-row items-center gap-s py-[7px] pl-[7px] pr-[14px] rounded-pildora border-[1.5px] ${activa ? 'border-marca bg-marca-suave' : 'border-linea bg-superficie'}`}
            >
              <View className={`w-[30px] h-[30px] rounded-[15px] items-center justify-center ${activa ? 'bg-marca-secundario' : 'bg-marca-suave'}`}>
                <Ionicons name={c.icono} size={16} color={activa ? colores.blanco : pal.acento} />
              </View>
              <View>
                <Text className={`text-[13.5px] font-extra ${activa ? 'text-acento' : 'text-tinta'}`}>{c.etiqueta}</Text>
                <Text className={`text-[11.5px] mt-[1px] ${activa ? 'text-acento' : 'text-gris'}`} numberOfLines={1}>
                  {c.detalle}
                </Text>
              </View>
            </Pulsa>
          );
        })}
      </View>
    </View>
  );
}
