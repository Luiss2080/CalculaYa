import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../src/auth';
import { Text } from '../src/components/Texto';
import {
  Aparece,
  Avatar,
  BotonDegradado,
  Campo,
  EncabezadoApp,
  Hoja,
  HojaApp,
  Insignia,
  OpcionHoja,
  Pantalla,
  Pulsa,
  Separador,
  SelectorAvatar,
  TituloSeccion,
  useDialogos,
} from '../src/components/ui';
import { contarHistorial, limpiarHistorial } from '../src/db/historial';
import { CLAVE_MIN } from '../src/lib/roles';
import { useDiseno } from '../src/ui/diseno';
import { espacios } from '../src/ui/tokens';

/** Cuenta: perfil con avatar, seguridad, preferencias, tus datos, ayuda y legales. */
export default function Ajustes() {
  const db = useSQLiteContext();
  const { usuario, nombreRol, salir, cambiarClave, actualizarPerfil } = useSesion();
  const { avisar, confirmar, toast } = useDialogos();
  const { esTablet } = useDiseno();

  const [total, setTotal] = useState(0);

  const [hojaClave, setHojaClave] = useState(false);
  const [actual, setActual] = useState('');
  const [nueva, setNueva] = useState('');
  const [repetir, setRepetir] = useState('');
  const [erroresClave, setErroresClave] = useState<{ actual?: string; nueva?: string; repetir?: string }>({});
  const [guardandoClave, setGuardandoClave] = useState(false);

  const [hojaPerfil, setHojaPerfil] = useState(false);
  const [nombre, setNombre] = useState('');
  const [avatar, setAvatar] = useState<string | null>(null);
  const [errorNombre, setErrorNombre] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      contarHistorial(db)
        .then((c) => setTotal(c.total ?? 0))
        .catch(() => undefined);
    }, [db]),
  );

  function abrirPerfil() {
    setNombre(usuario?.nombre ?? '');
    setAvatar(usuario?.avatar ?? null);
    setErrorNombre(null);
    setHojaPerfil(true);
  }

  async function guardarPerfil() {
    const anterior = { nombre: usuario?.nombre ?? '', avatar: usuario?.avatar ?? null };
    const r = await actualizarPerfil(nombre, avatar);
    if (!r.ok) return setErrorNombre(r.error);
    setHojaPerfil(false);
    toast({ texto: 'Perfil actualizado', icono: 'person-circle', accion: { texto: 'Deshacer', onPress: () => void actualizarPerfil(anterior.nombre, anterior.avatar) } });
  }

  async function limpiar() {
    const ok = await confirmar({ titulo: '¿Limpiar el historial?', mensaje: 'Se borran todos los cálculos menos los fijados. No se puede deshacer.', icono: 'trash-outline', textoAceptar: 'Limpiar', peligro: true });
    if (!ok) return;
    const n = await limpiarHistorial(db);
    setTotal((t) => t - n);
    toast({ texto: n === 1 ? 'Se borró 1 cálculo' : `Se borraron ${n} cálculos`, icono: 'trash' });
  }

  async function guardarClave() {
    const e: typeof erroresClave = {};
    if (!actual) e.actual = 'Completa este campo';
    if (nueva.length < CLAVE_MIN) e.nueva = `Usa al menos ${CLAVE_MIN} caracteres`;
    if (repetir !== nueva) e.repetir = 'Las contraseñas no coinciden';
    setErroresClave(e);
    if (Object.keys(e).length) return;
    setGuardandoClave(true);
    const r = await cambiarClave(actual, nueva);
    setGuardandoClave(false);
    if (!r.ok) {
      setErroresClave({ [r.campo === 'nueva' ? 'nueva' : 'actual']: r.error });
      return;
    }
    setHojaClave(false);
    setActual('');
    setNueva('');
    setRepetir('');
    void avisar({ titulo: 'Contraseña cambiada', mensaje: 'La próxima vez entra con la contraseña nueva.', tipo: 'exito' });
  }

  async function cerrarSesion() {
    const ok = await confirmar({ titulo: '¿Cerrar sesión?', mensaje: 'Tus datos quedan guardados en este teléfono.', icono: 'log-out-outline', textoAceptar: 'Cerrar sesión' });
    if (ok) await salir();
  }

  const encabezado = <EncabezadoApp titulo="Cuenta" subtitulo="Tu perfil, tus datos y la app" />;

  return (
    <Pantalla encabezado={encabezado} barra="ajustes">
      <Aparece>
        <Hoja relleno={espacios.xl} curva className="gap-m">
          <View className="flex-row items-center gap-l">
            <Pulsa onPress={abrirPerfil} accessibilityLabel="Cambiar avatar" className="rounded-pildora">
              <Avatar nombre={usuario?.nombre ?? '?'} clave={usuario?.avatar} tamano={68} />
              <View className="absolute -bottom-[2px] -right-[2px] h-6 w-6 items-center justify-center rounded-pildora border-2 border-superficie bg-marca-secundario">
                <Ionicons name="camera" size={12} color="#FFFFFF" />
              </View>
            </Pulsa>
            <View className="flex-1 gap-xs">
              <Text className="font-extra text-[19px] text-tinta">{usuario?.nombre}</Text>
              <Text className="text-[13.5px] text-gris">@{usuario?.usuario}</Text>
              <Insignia texto={nombreRol} tono="marca" icono={usuario?.rol === 'comercio' ? 'storefront' : 'person'} />
            </View>
          </View>
          <Separador />
          <OpcionHoja icono="create" texto="Editar perfil" detalle="Nombre visible y avatar" onPress={abrirPerfil} />
        </Hoja>
      </Aparece>

      <View className={esTablet ? 'flex-row items-start gap-l' : 'gap-l'}>
        <Aparece indice={1} className={esTablet ? 'flex-1' : undefined}>
          <Hoja relleno={espacios.m}>
            <View className="px-s pt-s">
              <TituloSeccion titulo="Seguridad y preferencias" />
            </View>
            <OpcionHoja icono="key" texto="Cambiar contraseña" detalle={`Mínimo ${CLAVE_MIN} caracteres`} onPress={() => setHojaClave(true)} />
            <Separador />
            <OpcionHoja icono="options" texto="Preferencias" detalle="Tema, letra, separador decimal y avisos" onPress={() => router.push('/preferencias')} />
            <Separador />
            <OpcionHoja icono="notifications" texto="Avisos" detalle="Tipos de cambio, feriados y respaldo" onPress={() => router.push('/avisos')} />
          </Hoja>
        </Aparece>

        <Aparece indice={2} className={esTablet ? 'flex-1' : undefined}>
          <Hoja relleno={espacios.m}>
            <View className="px-s pt-s">
              <TituloSeccion titulo="Ayuda" />
            </View>
            <OpcionHoja icono="help-buoy" texto="Ayuda y preguntas frecuentes" detalle="Cómo usar cada calculadora" onPress={() => router.push('/ayuda')} />
            <Separador />
            <OpcionHoja icono="chatbox-ellipses" texto="Reclamos y sugerencias" detalle="Anota un problema y sigue su estado" onPress={() => router.push('/reclamos')} />
            <Separador />
            <OpcionHoja icono="document-text" texto="Términos, privacidad y versión" detalle={`CalculaYa ${Constants.expoConfig?.version ?? ''}`} onPress={() => router.push('/acerca')} />
          </Hoja>
        </Aparece>
      </View>

      <Aparece indice={3}>
        <Hoja relleno={espacios.m}>
          <View className="px-s pt-s">
            <TituloSeccion titulo="Tus datos" subtitulo={total === 1 ? '1 cálculo guardado' : `${total} cálculos guardados`} />
          </View>
          <OpcionHoja icono="stats-chart" texto="Tu uso" detalle="Qué calculadoras usas y cuándo" onPress={() => router.push('/estadisticas')} />
          <Separador />
          <OpcionHoja icono="cash" texto="Tipos de cambio" detalle="Las cotizaciones que usa el conversor" onPress={() => router.push('/tasas')} />
          <Separador />
          <OpcionHoja icono="cloud-download" texto="Respaldo de datos" detalle="Guardar o restaurar un archivo" onPress={() => router.push('/respaldo')} />
          <Separador />
          <OpcionHoja icono="trash" texto="Limpiar historial" detalle="Borra lo que no está fijado" peligro onPress={() => void limpiar()} />
        </Hoja>
      </Aparece>

      <Aparece indice={5}>
        <Hoja relleno={espacios.m}>
          <OpcionHoja icono="log-out" texto="Cerrar sesión" detalle="En este teléfono" peligro onPress={cerrarSesion} />
        </Hoja>
      </Aparece>

      <HojaApp visible={hojaClave} titulo="Cambiar contraseña" subtitulo={`Mínimo ${CLAVE_MIN} caracteres`} onCerrar={() => setHojaClave(false)}>
        <View className="gap-l pt-m">
          <Campo etiqueta="Contraseña actual" icono="lock-closed" placeholder="Tu contraseña" value={actual} onChangeText={setActual} error={erroresClave.actual} secreto />
          <Campo etiqueta="Contraseña nueva" icono="key" placeholder="Nueva contraseña" value={nueva} onChangeText={setNueva} error={erroresClave.nueva} secreto />
          <Campo etiqueta="Repite la contraseña nueva" icono="key" placeholder="Repetir" value={repetir} onChangeText={setRepetir} error={erroresClave.repetir} secreto />
          <BotonDegradado texto="Cambiar contraseña" icono="checkmark" onPress={guardarClave} cargando={guardandoClave} />
        </View>
      </HojaApp>

      <HojaApp visible={hojaPerfil} titulo="Editar perfil" subtitulo="Elige un color y un ícono para tu avatar" onCerrar={() => setHojaPerfil(false)}>
        <View className="gap-l pt-m">
          <View className="items-center">
            <Avatar nombre={nombre || usuario?.nombre || '?'} clave={avatar} tamano={84} />
          </View>
          <Campo etiqueta="Nombre visible" icono="person" placeholder="Tu nombre" value={nombre} onChangeText={setNombre} error={errorNombre} />
          <SelectorAvatar clave={avatar} onCambiar={setAvatar} />
          <BotonDegradado texto="Guardar perfil" icono="checkmark" onPress={() => void guardarPerfil()} />
        </View>
      </HojaApp>
    </Pantalla>
  );
}
