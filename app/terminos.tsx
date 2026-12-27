import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Acordeon, Aparece, EncabezadoApp, Hoja, Pantalla, TituloSeccion } from '../src/components/ui';
import { espacios } from '../src/ui/tokens';

const SECCIONES = [
  {
    titulo: 'Términos de uso',
    texto:
      'CalculaYa es una herramienta de cálculo para el día a día. Los resultados de préstamos, impuestos (IVA e IT) y beneficios sociales (aguinaldo, finiquito) son referenciales: no reemplazan a tu banco, a tu contador ni al Ministerio de Trabajo. La app se entrega tal cual, con licencia MIT, sin garantías.',
  },
  {
    titulo: 'Privacidad',
    texto:
      'Todo se guarda solo en este teléfono, en una base de datos local. CalculaYa no tiene servidor, no manda tus datos a ningún lado y no usa publicidad ni seguimiento. Lo que copias o compartes sale solo cuando tú lo envías.',
  },
  {
    titulo: 'Tipos de cambio',
    texto: 'La app no descarga cotizaciones de internet. Las monedas empiezan con valores de ejemplo y tú escribes la cotización que uses (banco, casa de cambio). La fecha de cada cambio queda guardada para que sepas si está vieja.',
  },
  {
    titulo: 'Precisión',
    texto: 'Las cuentas se hacen con decimales exactos y 34 dígitos internos; se muestran hasta 15 cifras. Las potencias con exponente decimal y algunas funciones usan aproximaciones, como cualquier calculadora científica.',
  },
  {
    titulo: 'Contraseñas',
    texto: 'Las contraseñas se guardan cifradas con sal en el teléfono. Nadie puede verlas: solo cambiarlas desde tu cuenta.',
  },
  {
    titulo: 'Tus datos',
    texto: 'Puedes guardar un respaldo en un archivo, restaurarlo en otro teléfono o borrar todo tu historial desde Cuenta → Respaldo de datos.',
  },
];

/** Términos de uso y privacidad (también se ven sin iniciar sesión). */
export default function Terminos() {
  const [abierta, setAbierta] = useState<number | null>(0);
  const encabezado = <EncabezadoApp titulo="Términos y privacidad" subtitulo="Léelos con calma" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))} />;
  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja relleno={espacios.l}>
          <TituloSeccion titulo="Lo importante" subtitulo="Toca cada tema para leerlo" />
          {SECCIONES.map((s, i) => (
            <View key={s.titulo}>
              {i > 0 ? <View className="h-px bg-linea" /> : null}
              <Acordeon pregunta={s.titulo} respuesta={s.texto} abierto={abierta === i} onAlternar={() => setAbierta(abierta === i ? null : i)} />
            </View>
          ))}
        </Hoja>
      </Aparece>
      <Text className="text-center text-[12.5px] text-gris">Última actualización: diciembre de 2026.</Text>
    </Pantalla>
  );
}
