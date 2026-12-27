import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Image, Pressable, RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { HojaRegistro } from '../src/components/calc/HojaRegistro';
import { FavoritosInicio, FeriadoInicio, RecientesInicio, TasasInicio } from '../src/components/inicio/Piezas';
import { Text } from '../src/components/Texto';
import { useAvisos } from '../src/components/useAvisos';
import { Aparece, Avatar, Aviso, BotonDegradado, BotonRedondo, Cargando, EncabezadoApp, Hoja, Pantalla, useDialogos } from '../src/components/ui';
import { feriadosBolivia, hoyISO } from '../src/calc/fechas';
import type { Tasa } from '../src/calc/monedas';
import { listarFavoritos } from '../src/db/favoritos';
import { contarHistorial, listarHistorial, usoPorDia, type Registro } from '../src/db/historial';
import { listarTasas } from '../src/db/tasas';
import type { ClaveCalc } from '../src/lib/catalogo';
import { saludo } from '../src/lib/fechas';
import { NOMBRE } from '../src/theme';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { usePreferencias } from '../src/ui/preferencias';
import { espacios } from '../src/ui/tokens';

type Datos = { favoritos: ClaveCalc[]; recientes: Registro[]; tasas: Tasa[]; hoyN: number; total: number };

/** Inicio: saludo, acceso rápido a la calculadora, favoritas, tipos de cambio, último cálculo y próximo feriado. */
export default function Inicio() {
  const db = useSQLiteContext();
  const pal = usePaleta();
  const { usuario, salir, nombreRol } = useSesion();
  const { confirmar } = useDialogos();
  const { diasTasaVieja } = usePreferencias();
  const { esTablet } = useDiseno();
  const { sinLeer, cargar: cargarAvisos } = useAvisos();
  const [datos, setDatos] = useState<Datos | null>(null);
  const [error, setError] = useState(false);
  const [refrescando, setRefrescando] = useState(false);
  const [abierto, setAbierto] = useState<Registro | null>(null);
  const hoy = hoyISO();

  const cargar = useCallback(async () => {
    setError(false);
    try {
      const [favoritos, recientes, tasas, conteo, deHoy] = await Promise.all([
        listarFavoritos(db),
        listarHistorial(db, { limite: 4 }),
        listarTasas(db),
        contarHistorial(db),
        usoPorDia(db, hoyISO()).then((l) => l.reduce((t, d) => t + d.n, 0)),
        cargarAvisos(),
      ]);
      setDatos({ favoritos, recientes, tasas, hoyN: deHoy, total: conteo.total ?? 0 });
    } catch (e) {
      console.error(e);
      setError(true);
    }
  }, [db, cargarAvisos]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  if (!usuario) return null;
  const ano = Number(hoy.slice(0, 4));
  const feriado = [...feriadosBolivia(ano), ...feriadosBolivia(ano + 1)].find((f) => f.fecha >= hoy);

  async function confirmarSalida() {
    if (await confirmar({ titulo: 'Cerrar sesión', mensaje: `¿Quieres salir de ${NOMBRE}? Tu historial queda guardado en el teléfono.`, icono: 'log-out-outline', textoAceptar: 'Salir' })) void salir();
  }

  const encabezado = (
    <EncabezadoApp
      titulo={usuario.nombre.split(' ')[0]}
      subtitulo={`${saludo()} · ${nombreRol}`}
      solape={36}
      altoMinimo={150}
      izquierda={
        <Pressable onPress={() => router.push('/ajustes')} accessibilityRole="button" accessibilityLabel={`Perfil de ${usuario.nombre}`} className="rounded-pildora border-[2.5px] border-white/85">
          <Avatar nombre={usuario.nombre} clave={usuario.avatar} tamano={56} />
        </Pressable>
      }
      acciones={
        <>
          <BotonRedondo icono="notifications-outline" etiqueta="Avisos" contador={sinLeer} onPress={() => router.push('/avisos')} />
          <BotonRedondo icono="log-out-outline" etiqueta="Cerrar sesión" onPress={() => void confirmarSalida()} />
        </>
      }
    />
  );

  return (
    <Pantalla
      encabezado={encabezado}
      solape={36}
      barra="inicio"
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={async () => (setRefrescando(true), await cargar(), setRefrescando(false))} tintColor={pal.acento} />}
    >
      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="No se pudieron leer tus datos. Intenta de nuevo." icono="alert-circle-outline" accion="Reintentar" iconoAccion="refresh" onAccion={() => void cargar()} />
      ) : !datos ? (
        <Cargando filas={3} />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl} curva className="gap-l">
              <View className="flex-row items-center gap-m">
                <Image source={imagenes.logo} style={{ width: 56, height: 56, borderRadius: 16 }} accessibilityIgnoresInvertColors />
                <View className="flex-1">
                  <Text className="font-extra text-[19px] text-tinta">¿Qué quieres calcular?</Text>
                  <Text className="text-[13.5px] text-gris">
                    {datos.hoyN ? `Hoy guardaste ${datos.hoyN} ${datos.hoyN === 1 ? 'cálculo' : 'cálculos'}` : 'Cuentas exactas, sin errores de redondeo'}
                  </Text>
                </View>
              </View>
              <Pressable onPress={() => router.push('/calculadoras')} accessibilityRole="search" accessibilityLabel="Buscar una calculadora" className="min-h-[50px] flex-row items-center gap-s rounded-pildora border border-linea bg-fondo px-l">
                <Ionicons name="search" size={20} color={pal.gris} />
                <Text className="text-[14.5px] text-gris">IVA, cuota, dólar, aguinaldo…</Text>
              </Pressable>
              <View className="flex-row gap-m">
                <BotonDegradado texto="Calculadora" icono="calculator" onPress={() => router.push('/basica')} className="flex-1" />
                <BotonDegradado texto="Científica" icono="flask" variante="contorno" onPress={() => router.push('/cientifica')} className="flex-1" />
              </View>
            </Hoja>
          </Aparece>

          <Aparece indice={1}>
            {datos.favoritos.length ? (
              <FavoritosInicio claves={datos.favoritos} />
            ) : (
              <Aviso titulo="Elige tus favoritas" mensaje="Marca con la estrella las calculadoras que más usas y aparecen aquí." imagen={imagenes.vacios.favoritos} accion="Ver calculadoras" iconoAccion="star" onAccion={() => router.push('/calculadoras')} />
            )}
          </Aparece>

          <View className={esTablet ? 'flex-row items-start gap-l' : 'gap-l'}>
            <View className={esTablet ? 'flex-1 gap-l' : 'gap-l'}>
              <Aparece indice={2}>
                <TasasInicio tasas={datos.tasas} hoy={hoy} diasVieja={diasTasaVieja} />
              </Aparece>
              {feriado ? (
                <Aparece indice={3}>
                  <FeriadoInicio feriado={feriado} hoy={hoy} />
                </Aparece>
              ) : null}
            </View>
            <View className={esTablet ? 'flex-1' : ''}>
              <Aparece indice={4}>
                {datos.recientes.length ? (
                  <RecientesInicio lista={datos.recientes} onAbrir={setAbierto} />
                ) : (
                  <Aviso titulo="Todavía no calculaste nada" mensaje="Tus cálculos guardados aparecen aquí para volver a ellos." imagen={imagenes.vacios.historial} />
                )}
              </Aparece>
            </View>
          </View>
        </>
      )}
      <HojaRegistro registro={abierto} onCerrar={() => setAbierto(null)} onCambio={() => void cargar()} />
    </Pantalla>
  );
}
