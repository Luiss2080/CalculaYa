import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSesion } from '../src/auth';
import { Redes } from '../src/components/Redes';
import { Text } from '../src/components/Texto';
import { Aparece, BotonDegradado, Campo, CuentasDemo, Hoja, ImagenAncha, TituloSeccion, useDialogos, type CuentaDemo } from '../src/components/ui';
import { CUENTAS_DEMO } from '../src/lib/demo';
import { ESLOGAN, colores } from '../src/theme';
import { imagenes, proporciones } from '../src/ui/imagenes';
import { usePreferencias } from '../src/ui/preferencias';
import { espacios } from '../src/ui/tokens';
import { usePaleta } from '../src/ui/paleta';
import { mensajeEspera, registrarFallo, segundosDeEspera, SIN_INTENTOS, type Intentos } from '../src/lib/intentos';

const CUENTAS: CuentaDemo[] = CUENTAS_DEMO.map((c) => ({
  etiqueta: c.etiqueta,
  detalle: c.detalle,
  icono: c.icono,
  usuario: c.usuario,
  clave: c.clave,
}));

export default function Login() {
  const pal = usePaleta();
  const { top } = useSafeAreaInsets();
  const { entrar } = useSesion();
  const { avisar } = useDialogos();
  const prefs = usePreferencias();
  const [usuario, setUsuario] = useState('');
  const [clave, setClave] = useState('');
  const [recordar, setRecordar] = useState(true);
  const [elegida, setElegida] = useState<string | null>(null);
  const [errores, setErrores] = useState<{
    usuario?: string;
    clave?: string;
    general?: string;
  }>({});
  const [enviando, setEnviando] = useState(false);
  // Tras 5 fallos seguidos se espera 30 segundos (frena a quien prueba contraseñas en el mostrador).
  const [intentos, setIntentos] = useState<Intentos>(SIN_INTENTOS);

  function elegirCuenta(c: CuentaDemo) {
    setUsuario(c.usuario);
    setClave(c.clave);
    setElegida(c.usuario);
    setErrores({});
  }

  async function enviar() {
    const nuevos: typeof errores = {};
    if (!usuario.trim()) nuevos.usuario = 'Completa este campo';
    if (!clave) nuevos.clave = 'Completa este campo';
    setErrores(nuevos);
    if (Object.keys(nuevos).length) return;
    const espera = segundosDeEspera(intentos, Date.now());
    if (espera) return setErrores({ general: mensajeEspera(espera) });
    setEnviando(true);
    const r = await entrar(usuario, clave, recordar);
    setEnviando(false);
    if (r.ok) return setIntentos(SIN_INTENTOS);
    const siguiente = registrarFallo(intentos, Date.now());
    setIntentos(siguiente);
    const bloqueo = segundosDeEspera(siguiente, Date.now());
    if (bloqueo) setErrores({ general: mensajeEspera(bloqueo) });
    else setErrores(r.campo === 'usuario' || r.campo === 'clave' ? { [r.campo]: r.error } : { general: r.error });
  }

  function olvide() {
    void avisar({
      titulo: '¿Olvidaste tu contraseña?',
      icono: 'key-outline',
      mensaje:
        'CalculaYa guarda las cuentas solo en este teléfono, sin servidor, así que nadie puede cambiarte la contraseña desde afuera.\n\n• Si la recuerdas a medias, prueba con calma: tras 5 intentos fallidos se espera 30 segundos.\n• Si no la recuerdas, crea una cuenta nueva y, si guardaste un respaldo, restáuralo en Cuenta → Respaldo de datos: vuelven tu historial, tus notas, favoritos y tipos de cambio.',
      textoAceptar: 'Entendido',
    });
  }

  // La primera vez se muestra la bienvenida de 3 pasos.
  if (prefs.listas && !prefs.bienvenida) return <Redirect href="/bienvenida" />;

  return (
    <KeyboardAvoidingView className="flex-1 bg-fondo" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="grow" bounces={false} showsVerticalScrollIndicator={false}>
        <View className="overflow-hidden max-h-[330px]">
          <ImagenAncha source={imagenes.cabeceraLogin} proporcion={proporciones.cabeceraLogin} />
          {/* Velo claro a la izquierda para que el nombre se lea sobre la ilustración. */}
          <LinearGradient
            colors={['rgba(240,249,255,0.97)', 'rgba(240,249,255,0.85)', 'rgba(240,249,255,0)']}
            locations={[0, 0.45, 0.75]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />
          <View className="absolute left-xl gap-[2px]" style={{ top: top + espacios.xl }}>
            <Image source={imagenes.logo} style={{ width: 68, height: 68, borderRadius: 18, borderWidth: 3, borderColor: colores.blanco }} accessibilityLabel="Logo de CalculaYa" />
            <Text className="text-[32px] font-extra text-marca-oscuro tracking-[-0.5px] mt-[8px]" style={{ ...halo }} accessibilityRole="header">
              Calcula<Text className="text-marca-secundario">Ya</Text>
            </Text>
            <Text className="text-marca-oscuro text-[13.5px] font-negrita max-w-[210px]" style={{ ...halo }}>
              {ESLOGAN}
            </Text>
          </View>
        </View>

        <Aparece className="z-[1] -mt-[34px] w-full max-w-hoja self-center px-l">
          <Hoja relleno={espacios.xl} className="gap-l">
            <TituloSeccion titulo="Iniciar sesión" subtitulo="Entra a tus calculadoras, historial y notas" />
            <Campo
              etiqueta="Usuario"
              icono="person"
              placeholder="Tu usuario"
              value={usuario}
              onChangeText={(t) => {
                setUsuario(t);
                setElegida(null);
              }}
              error={errores.usuario}
              autoCapitalize="none"
              textContentType="username"
              returnKeyType="next"
            />
            <Campo
              etiqueta="Contraseña"
              icono="lock-closed"
              placeholder="Tu contraseña"
              secreto
              value={clave}
              onChangeText={(t) => {
                setClave(t);
                setElegida(null);
              }}
              error={errores.clave}
              textContentType="password"
              returnKeyType="done"
              onSubmitEditing={enviar}
            />

            <View className="flex-row items-center justify-between flex-wrap gap-s">
              <Pressable
                accessibilityRole="checkbox"
                accessibilityLabel="Recordarme"
                accessibilityState={{ checked: recordar }}
                onPress={() => setRecordar((v) => !v)}
                className="flex-row items-center gap-[8px] min-h-[40px]"
              >
                <View className={`w-[22px] h-[22px] rounded-[7px] border-[2px] items-center justify-center ${recordar ? 'bg-marca-secundario border-marca-secundario' : 'border-marca'}`}>
                  {recordar ? <Ionicons name="checkmark" size={14} color={colores.blanco} /> : null}
                </View>
                <Text className="text-tinta text-[14px] font-media">Recordarme</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={olvide} hitSlop={8} className="min-h-[40px] justify-center">
                <Text className="text-acento text-[14px] font-extra">¿Olvidaste tu contraseña?</Text>
              </Pressable>
            </View>

            <CuentasDemo cuentas={CUENTAS} onElegir={elegirCuenta} elegida={elegida} />

            {errores.general ? (
              <View className="flex-row gap-[8px] items-center bg-peligro-suave rounded-campo p-[12px]" accessibilityLiveRegion="polite">
                <Ionicons name="alert-circle" size={18} color={pal.peligro} />
                <Text className="text-peligro dark:text-peligro-claro flex-1 text-[13.5px] font-negrita">{errores.general}</Text>
              </View>
            ) : null}

            <BotonDegradado texto="Iniciar sesión" icono="log-in-outline" onPress={enviar} cargando={enviando} />

            <View className="flex-row justify-center items-center gap-[6px] flex-wrap">
              <Text className="text-gris text-[14px]">¿Todavía no tienes cuenta?</Text>
              <Pressable accessibilityRole="link" onPress={() => router.push('/registro')} hitSlop={8}>
                <Text className="text-acento text-[14px] font-extra">Crear cuenta</Text>
              </Pressable>
            </View>
          </Hoja>
        </Aparece>

        <Redes />
        <View className="flex-row gap-[6px] items-center justify-center mt-l px-l">
          <Ionicons name="cloud-offline-outline" size={14} color={pal.gris} />
          <Text className="text-gris text-[12px]">Funciona sin internet · Tus datos quedan en este teléfono</Text>
        </View>
        <View className="flex-row justify-center gap-l mt-s">
          <Pressable accessibilityRole="link" onPress={() => router.push('/terminos')} hitSlop={8} className="min-h-[36px] justify-center">
            <Text className="text-acento text-[12.5px] font-negrita">Términos y privacidad</Text>
          </Pressable>
          <Pressable accessibilityRole="link" onPress={() => router.push('/acerca')} hitSlop={8} className="min-h-[36px] justify-center">
            <Text className="text-acento text-[12.5px] font-negrita">Acerca de</Text>
          </Pressable>
        </View>
        <ImagenAncha source={imagenes.pieLogin} proporcion={proporciones.pieLogin} className="mt-m opacity-[0.95]" accessibilityIgnoresInvertColors />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const halo = {
  textShadowColor: 'rgba(255,255,255,0.9)',
  textShadowRadius: 8,
  textShadowOffset: { width: 0, height: 0 },
} as const;
