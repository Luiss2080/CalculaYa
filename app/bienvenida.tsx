import { router } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { Image, Pressable, ScrollView, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '../src/components/Texto';
import { Aparece, BotonDegradado } from '../src/components/ui';
import { useProgreso } from '../src/components/ui/useProgreso';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { usePreferencias } from '../src/ui/preferencias';

const PASOS = [
  { imagen: imagenes.bienvenida.exacta, titulo: 'Cuentas exactas', texto: 'Decimales sin errores: 0,1 + 0,2 da 0,3. Con paréntesis, porcentajes y una científica completa.' },
  { imagen: imagenes.bienvenida.dinero, titulo: 'Tu dinero, claro', texto: 'Préstamos con tabla de cuotas, ahorro, IVA e IT, margen de venta, aguinaldo y tu propio tipo de cambio.' },
  { imagen: imagenes.bienvenida.historial, titulo: 'Todo queda anotado', texto: 'Historial con notas, favoritos en el inicio y respaldo de tus datos. Funciona sin internet.' },
] as const;

/** Bienvenida de 3 pasos la primera vez: imágenes, puntos de paginación y «Saltar». */
export default function Bienvenida() {
  const { ancho, esTablet } = useDiseno();
  const { top, bottom } = useSafeAreaInsets();
  const { cambiar } = usePreferencias();
  const [paso, setPaso] = useState(0);
  const lista = useRef<ComponentRef<typeof ScrollView>>(null);
  const ultimo = paso === PASOS.length - 1;
  const lado = Math.min(esTablet ? 420 : ancho * 0.78, 460);

  function terminar() {
    cambiar('bienvenida', true);
    router.replace('/login');
  }

  function ir(i: number) {
    lista.current?.scrollTo({ x: i * ancho, animated: true });
    setPaso(i);
  }

  const alDeslizar = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.round(e.nativeEvent.contentOffset.x / ancho);
    if (i !== paso && i >= 0 && i < PASOS.length) setPaso(i);
  };

  return (
    <View className="flex-1 bg-fondo" style={{ paddingTop: top + 8, paddingBottom: bottom + 16 }}>
      <View className="w-full max-w-contenido flex-row items-center justify-between self-center px-xl">
        <Image source={imagenes.logo} style={{ width: 40, height: 40, borderRadius: 12 }} accessibilityIgnoresInvertColors />
        {ultimo ? (
          <View />
        ) : (
          <Pressable accessibilityRole="button" onPress={terminar} hitSlop={10} className="rounded-pildora bg-marca-suave px-l py-s">
            <Text className="font-extra text-[14px] text-acento">Saltar</Text>
          </Pressable>
        )}
      </View>

      <ScrollView ref={lista} horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={alDeslizar} onScroll={alDeslizar} scrollEventThrottle={32} className="flex-1">
        {PASOS.map((p, i) => (
          <View key={p.titulo} className="items-center justify-center px-xxl" style={{ width: ancho }}>
            <Paso activo={i === paso} imagen={p.imagen} titulo={p.titulo} texto={p.texto} lado={lado} />
          </View>
        ))}
      </ScrollView>

      <View className="w-full max-w-hoja gap-l self-center px-xl">
        <View className="flex-row justify-center gap-s" accessibilityLabel={`Paso ${paso + 1} de ${PASOS.length}`}>
          {PASOS.map((_, i) => (
            <Pressable key={i} accessibilityRole="button" accessibilityLabel={`Ir al paso ${i + 1}`} onPress={() => ir(i)} hitSlop={6}>
              <Punto activo={i === paso} />
            </Pressable>
          ))}
        </View>
        <BotonDegradado texto={ultimo ? 'Empezar' : 'Siguiente'} icono={ultimo ? 'checkmark' : 'arrow-forward'} onPress={() => (ultimo ? terminar() : ir(paso + 1))} />
      </View>
    </View>
  );
}

function Paso({ activo, imagen, titulo, texto, lado }: { activo: boolean; imagen: number; titulo: string; texto: string; lado: number }) {
  return (
    <Aparece key={activo ? 'activo' : 'inactivo'} className="items-center gap-l">
      {/* Image en web necesita medidas en style; el lado depende del ancho de la pantalla. */}
      <Image source={imagen} style={{ width: lado, height: lado }} resizeMode="contain" accessibilityIgnoresInvertColors />
      <Text accessibilityRole="header" className="text-center font-extra text-[26px] text-tinta">
        {titulo}
      </Text>
      <Text className="max-w-[420px] text-center text-[16px] leading-[23px] text-gris">{texto}</Text>
    </Aparece>
  );
}

/** Punto de paginación que se estira al estar activo. */
function Punto({ activo }: { activo: boolean }) {
  const p = useProgreso(260, activo);
  const ancho = activo ? 10 + 18 * p : 10;
  return <View className={`h-[10px] rounded-pildora ${activo ? 'bg-marca-secundario' : 'bg-slate-300 dark:bg-slate-600'}`} style={{ width: ancho }} />;
}
