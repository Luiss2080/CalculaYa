import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BarraRanking, Cargando, Chips, Dona, EncabezadoApp, Hoja, Leyenda, Pantalla, TituloSeccion } from '../src/components/ui';
import { diaSemana, hoyISO, sumarDias } from '../src/calc/fechas';
import { contarHistorial, usoPorDia } from '../src/db/historial';
import { listarFavoritos } from '../src/db/favoritos';
import { CALCULADORAS } from '../src/lib/catalogo';
import { colores } from '../src/theme';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';

const COLORES = [colores.primario, colores.azul, '#8B5CF6', '#F59E0B', '#EC4899', '#94A3B8'];
type Rango = 7 | 14 | 30;

/** Estadísticas de uso: qué calculadoras usas más (dona) y cuántos cálculos guardas por día. */
export default function Estadisticas() {
  const db = useSQLiteContext();
  const { esTablet } = useDiseno();
  const [rango, setRango] = useState<Rango>(7);
  const [conteo, setConteo] = useState<Record<string, number> | null>(null);
  const [dias, setDias] = useState<{ dia: string; n: number }[]>([]);
  const [favoritas, setFavoritas] = useState(0);

  const cargar = useCallback(async () => {
    const hoy = hoyISO();
    const desde = sumarDias(hoy, -(rango - 1));
    const [c, uso, fav] = await Promise.all([contarHistorial(db), usoPorDia(db, desde), listarFavoritos(db)]);
    const mapa = new Map(uso.map((u) => [u.dia, u.n]));
    setDias(Array.from({ length: rango }, (_, i) => sumarDias(desde, i)).map((dia) => ({ dia, n: mapa.get(dia) ?? 0 })));
    setConteo(c);
    setFavoritas(fav.length);
  }, [db, rango]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const total = conteo?.total ?? 0;
  const ranking = CALCULADORAS.map((c) => ({ c, n: conteo?.[c.clave] ?? 0 }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n);
  const top = ranking.slice(0, 5);
  const otros = ranking.slice(5).reduce((t, x) => t + x.n, 0);
  const porciones = [...top.map((x, i) => ({ clave: x.c.clave, texto: x.c.titulo, valor: x.n, color: COLORES[i] })), ...(otros ? [{ clave: 'otros', texto: 'Otras', valor: otros, color: COLORES[5] }] : [])];
  const maxDia = Math.max(1, ...dias.map((d) => d.n));
  const enRango = dias.reduce((t, d) => t + d.n, 0);
  const hoy = hoyISO();

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Tu uso" subtitulo="Cómo usas CalculaYa" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/historial'))} />}>
      {!conteo ? (
        <Cargando filas={3} />
      ) : total === 0 ? (
        <Aviso titulo="Aún no hay datos" mensaje="Cuando guardes cálculos verás aquí qué calculadoras usas más." imagen={imagenes.vacios.historial} />
      ) : (
        <>
          <Aparece>
            <View className="flex-row gap-m">
              {[
                { t: 'Cálculos guardados', v: total },
                { t: 'Fijados', v: conteo.fijados ?? 0 },
                { t: 'Favoritas', v: favoritas },
              ].map((x) => (
                <Hoja key={x.t} className="flex-1 items-center gap-[2px]">
                  <Text className="font-extra text-[26px] text-acento">{x.v}</Text>
                  <Text className="text-center text-[12.5px] text-gris">{x.t}</Text>
                </Hoja>
              ))}
            </View>
          </Aparece>
          <View className={esTablet ? 'flex-row items-start gap-l' : 'gap-l'}>
            <Aparece indice={1} className={esTablet ? 'flex-1' : ''}>
              <Hoja className="items-center gap-m">
                <TituloSeccion titulo="Lo que más calculas" subtitulo="Por calculadora, en todo tu historial" />
                <Dona porciones={porciones} centro={`${total}`} subtitulo={total === 1 ? 'cálculo' : 'cálculos'} />
                <View className="flex-row flex-wrap justify-center gap-m">
                  {porciones.map((p) => (
                    <Leyenda key={p.clave} color={p.color} texto={`${p.texto} (${Math.round((p.valor / total) * 100)} %)`} />
                  ))}
                </View>
              </Hoja>
            </Aparece>
            <Aparece indice={2} className={esTablet ? 'flex-1' : ''}>
              <Hoja className="gap-m">
                <TituloSeccion titulo="Cálculos por día" subtitulo={`${enRango} en los últimos ${rango} días`} />
                <Chips<Rango>
                  etiqueta="Período"
                  valor={rango}
                  onCambiar={setRango}
                  opciones={[
                    { valor: 7, texto: '7 días' },
                    { valor: 14, texto: '14 días' },
                    { valor: 30, texto: '30 días' },
                  ]}
                />
                {dias
                  .slice()
                  .reverse()
                  .slice(0, rango === 30 ? 14 : rango)
                  .map((d, i) => (
                    <View key={d.dia} className="flex-row items-center gap-m" accessible accessibilityLabel={`${d.dia}: ${d.n} cálculos`}>
                      <Text className={`w-[76px] text-[12.5px] ${d.dia === hoy ? 'font-extra text-acento' : 'text-gris'}`}>{d.dia === hoy ? 'Hoy' : `${diaSemana(d.dia).slice(0, 3)} ${Number(d.dia.slice(8))}`}</Text>
                      <View className="flex-1">
                        <BarraRanking fraccion={d.n / maxDia} color={colores.primario} retraso={i * 40} />
                      </View>
                      <Text className="w-[28px] text-right font-extra text-[13px] text-tinta">{d.n}</Text>
                    </View>
                  ))}
              </Hoja>
            </Aparece>
          </View>
        </>
      )}
    </Pantalla>
  );
}
