import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Image, View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, EncabezadoApp, FilaDato, Hoja, OpcionHoja, Pantalla, TituloSeccion } from '../src/components/ui';
import { usePaleta } from '../src/ui/paleta';
import { ESLOGAN, NOMBRE } from '../src/theme';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

const NOVEDADES = [
  'Calculadora con paréntesis, porcentaje y resultado anterior',
  'Científica con 34 dígitos internos',
  'Las 6 operaciones exactas de la primera versión',
  'Préstamos, ahorro, IVA e IT, margen y aguinaldo',
  'Monedas con tu propio tipo de cambio y unidades de mercado',
  'Historial con notas, favoritos y respaldo',
];

/** Acerca de: versión, qué trae la app, términos y licencia. */
export default function Acerca() {
  const pal = usePaleta();
  const version = Constants.expoConfig?.version ?? '';
  const encabezado = <EncabezadoApp titulo="Acerca de" subtitulo="Versión y qué trae la app" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))} />;
  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja relleno={espacios.xl} curva className="items-center gap-s">
          {/* Image en web necesita medidas en style. */}
          <Image source={imagenes.logo} style={{ width: 84, height: 84, borderRadius: 22 }} accessibilityIgnoresInvertColors />
          <Text className="font-extra text-[22px] text-tinta">{NOMBRE}</Text>
          <Text className="text-[14px] text-gris">{ESLOGAN}</Text>
        </Hoja>
      </Aparece>
      <Aparece indice={1}>
        <Hoja relleno={espacios.l} className="gap-xs">
          <FilaDato etiqueta="Versión" valor={version} />
          <FilaDato etiqueta="Funciona sin internet" valor="Sí" />
          <FilaDato etiqueta="Precisión interna" valor="34 dígitos" />
          <FilaDato etiqueta="Licencia" valor="MIT" separador={false} />
        </Hoja>
      </Aparece>
      <Aparece indice={2}>
        <Hoja relleno={espacios.l} className="gap-s">
          <TituloSeccion titulo="Qué trae" subtitulo="Todo funciona sin internet y con decimales exactos" />
          {NOVEDADES.map((n) => (
            <View key={n} className="flex-row items-center gap-s">
              <Ionicons name="checkmark-circle" size={18} color={pal.exito} />
              <Text className="flex-1 text-[14px] text-tinta">{n}</Text>
            </View>
          ))}
        </Hoja>
      </Aparece>
      <Aparece indice={3}>
        <Hoja relleno={espacios.m}>
          <OpcionHoja icono="document-text" texto="Términos y privacidad" detalle="Cómo se usan y guardan tus datos" onPress={() => router.push('/terminos')} />
        </Hoja>
      </Aparece>
      <Text className="text-center text-[12.5px] text-gris">Hecho en Bolivia. Los cálculos de impuestos y beneficios son referenciales.</Text>
    </Pantalla>
  );
}
