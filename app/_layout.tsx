import '../global.css';
import '../src/ui/interop';

import { Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold, useFonts } from '@expo-google-fonts/nunito';
import { Stack } from 'expo-router';
import { SQLiteProvider, type SQLiteDatabase } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { useCallback } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { SesionProvider, useSesion } from '../src/auth';
import { DialogosProvider } from '../src/components/ui';
import { archivoEspacio, DB_CUENTAS } from '../src/db';
import { prepararCuentas, prepararEspacio } from '../src/db/preparar';
import { colores } from '../src/theme';
import { usePaleta } from '../src/ui/paleta';
import { PreferenciasProvider } from '../src/ui/preferencias';

function Cargando() {
  return (
    <View className="flex-1 items-center justify-center bg-fondo">
      <ActivityIndicator size="large" color={colores.primario} />
    </View>
  );
}

const PRIVADAS = [
  'index', 'calculadoras', 'historial', 'basica', 'cientifica', 'exacta', 'porcentajes', 'impuestos', 'monedas', 'tasas', 'unidades',
  'prestamo', 'ahorro', 'propinas', 'margen', 'laboral', 'fechas', 'ajustes', 'preferencias', 'avisos', 'ayuda', 'reclamos', 'respaldo', 'estadisticas',
] as const;

/** Navegación con rutas protegidas: sin sesión solo se ve el acceso (y los términos y el «Acerca de»). */
function Raiz() {
  const { cargando, usuario } = useSesion();
  const pal = usePaleta();
  const espacio = usuario?.espacio ?? '';
  const rol = usuario?.rol ?? 'personal';
  // onInit estable: si cambiara en cada render, SQLiteProvider cerraría y reabriría la base y
  // volvería a montar la navegación (al guardar el perfil o una preferencia volverías al Inicio).
  const alAbrir = useCallback((db: SQLiteDatabase) => prepararEspacio(db, espacio, rol), [espacio, rol]);
  if (cargando) return <Cargando />;

  const pila = (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: pal.fondo } }}>
      <Stack.Protected guard={!!usuario}>
        {PRIVADAS.map((nombre) => (
          <Stack.Screen key={nombre} name={nombre} />
        ))}
      </Stack.Protected>
      <Stack.Protected guard={!usuario}>
        <Stack.Screen name="login" />
        <Stack.Screen name="registro" />
        <Stack.Screen name="bienvenida" options={{ animation: 'fade' }} />
      </Stack.Protected>
      <Stack.Screen name="terminos" />
      <Stack.Screen name="acerca" />
    </Stack>
  );

  if (!usuario) return pila;
  const archivo = archivoEspacio(usuario.espacio);
  // Cada cuenta tiene su base: al cambiar de cuenta se abre la que corresponde.
  return (
    <SQLiteProvider key={archivo} databaseName={archivo} onInit={alAbrir}>
      {pila}
    </SQLiteProvider>
  );
}

export default function RootLayout() {
  const [fuentesListas, errorFuentes] = useFonts({ Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold });
  // Si las fuentes fallan, se sigue con la del sistema en vez de bloquear la app.
  if (!fuentesListas && !errorFuentes) return null;

  return (
    <SQLiteProvider databaseName={DB_CUENTAS} onInit={prepararCuentas}>
      <PreferenciasProvider>
        <DialogosProvider>
          <SesionProvider>
            <StatusBar style="light" />
            <Raiz />
          </SesionProvider>
        </DialogosProvider>
      </PreferenciasProvider>
    </SQLiteProvider>
  );
}
