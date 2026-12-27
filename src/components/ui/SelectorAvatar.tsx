import { Ionicons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';

import { usePaleta } from '../../ui/paleta';
import { Text } from '../Texto';
import { ICONOS_AVATAR, leerAvatar, TONOS } from './Avatar';

/** Elegir color e ícono del avatar; la clave es «tono:icono» (icono vacío = iniciales). */
export function SelectorAvatar({ clave, onCambiar }: { clave: string | null; onCambiar: (clave: string) => void }) {
  const pal = usePaleta();
  const elegido = leerAvatar(clave);
  return (
    <>
      <View className="gap-s">
        <Text className="font-extra text-[14px] text-tinta">Color</Text>
        <View className="flex-row flex-wrap gap-s">
          {TONOS.map(([fondo, tinta], i) => {
            const activo = elegido?.tono === i;
            return (
              <Pressable
                key={i}
                accessibilityRole="radio"
                accessibilityState={{ selected: activo }}
                accessibilityLabel={`Color ${i + 1}`}
                onPress={() => onCambiar(`${i}:${elegido?.icono ?? ''}`)}
                className={`h-11 w-11 items-center justify-center rounded-pildora border-[3px] ${activo ? 'border-marca-secundario' : 'border-transparent'}`}
                style={{ backgroundColor: fondo }}
              >
                <View className="h-4 w-4 rounded-pildora" style={{ backgroundColor: tinta }} />
              </Pressable>
            );
          })}
        </View>
      </View>
      <View className="gap-s">
        <Text className="font-extra text-[14px] text-tinta">Ícono</Text>
        <View className="flex-row flex-wrap gap-s">
          <Pressable
            accessibilityRole="radio"
            accessibilityState={{ selected: !elegido?.icono }}
            accessibilityLabel="Iniciales"
            onPress={() => onCambiar(`${elegido?.tono ?? 0}:`)}
            className={`h-11 min-w-[44px] items-center justify-center rounded-pildora border-[1.5px] px-m ${!elegido?.icono ? 'border-marca-secundario bg-marca-suave' : 'border-linea bg-superficie'}`}
          >
            <Text className="font-extra text-[13px] text-acento">Iniciales</Text>
          </Pressable>
          {ICONOS_AVATAR.map((ic) => {
            const activo = elegido?.icono === ic;
            return (
              <Pressable
                key={ic}
                accessibilityRole="radio"
                accessibilityState={{ selected: activo }}
                accessibilityLabel={`Ícono ${ic}`}
                onPress={() => onCambiar(`${elegido?.tono ?? 0}:${ic}`)}
                className={`h-11 w-11 items-center justify-center rounded-pildora border-[1.5px] ${activo ? 'border-marca-secundario bg-marca-suave' : 'border-linea bg-superficie'}`}
              >
                <Ionicons name={ic} size={20} color={pal.acento} />
              </Pressable>
            );
          })}
        </View>
      </View>
    </>
  );
}
