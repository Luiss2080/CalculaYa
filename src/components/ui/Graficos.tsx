import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Rect, Stop } from 'react-native-svg';

import { montoCorto } from '../../lib/format';
import { colores } from '../../theme';
import { Text } from '../Texto';
import { useProgreso } from './useProgreso';
import { usePaleta } from '../../ui/paleta';

export type SerieBarras = { etiqueta: string; a: number; b: number; resaltada?: boolean };

/** Punto de color con su texto, para las leyendas. */
export function Leyenda({ color, texto }: { color: string; texto: string }) {
  return (
    <View className="flex-row items-center gap-[6px]">
      <View className="h-[10px] w-[10px] rounded-pildora" style={{ backgroundColor: color }} />
      <Text className="font-negrita text-[12.5px] text-gris">{texto}</Text>
    </View>
  );
}

type PropsBarras = {
  datos: SerieBarras[];
  colorA?: string;
  colorB?: string;
  alto?: number;
  /** Texto para lectores de pantalla de cada grupo. */
  describir: (d: SerieBarras) => string;
};

/** Barras dobles (por ejemplo fiado y cobrado por mes) que crecen al aparecer. */
export function BarrasDobles({ datos, colorA = colores.deuda, colorB = colores.primario, alto = 150, describir }: PropsBarras) {
  const pal = usePaleta();
  const [ancho, setAncho] = useState(0);
  // Ids propios: en web dos gráficos con el mismo id de degradado se pisan.
  const [id] = useState(() => `b${Math.random().toString(36).slice(2, 8)}`);
  const p = useProgreso(900, datos.map((d) => `${d.a}-${d.b}`).join('|'));
  const maximo = Math.max(1, ...datos.flatMap((d) => [d.a, d.b]));
  const grupo = datos.length ? ancho / datos.length : 0;
  const barra = Math.max(6, Math.min(18, grupo * 0.28));
  return (
    <View className="gap-s" onLayout={(e) => setAncho(Math.round(e.nativeEvent.layout.width))}>
      {ancho > 0 ? (
        <Svg width={ancho} height={alto}>
          <Defs>
            <LinearGradient id={`${id}a`} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#FB923C" />
              <Stop offset="1" stopColor={colorA} />
            </LinearGradient>
            <LinearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={colores.claro} />
              <Stop offset="1" stopColor={colorB} />
            </LinearGradient>
          </Defs>
          {[0.25, 0.5, 0.75].map((f) => (
            <Rect key={f} x={0} y={alto - alto * f} width={ancho} height={1} fill={pal.linea} />
          ))}
          {datos.map((d, i) => {
            const centro = grupo * i + grupo / 2;
            const hA = Math.max(3, (d.a / maximo) * (alto - 8) * p);
            const hB = Math.max(3, (d.b / maximo) * (alto - 8) * p);
            return (
              <G key={d.etiqueta + i}>
                <Rect x={centro - barra - 2} y={alto - hA} width={barra} height={hA} rx={barra / 2} fill={`url(#${id}a)`} />
                <Rect x={centro + 2} y={alto - hB} width={barra} height={hB} rx={barra / 2} fill={`url(#${id}b)`} />
              </G>
            );
          })}
        </Svg>
      ) : (
        <View style={{ height: alto }} />
      )}
      <View className="flex-row">
        {datos.map((d, i) => (
          <View key={d.etiqueta + i} className="flex-1 items-center" accessible accessibilityLabel={describir(d)}>
            <Text className={`text-[12px] ${d.resaltada ? 'font-extra text-acento' : 'font-negrita text-gris'}`} numberOfLines={1}>
              {d.etiqueta}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export type Porcion = { clave: string; texto: string; valor: number; color: string };

/** Dona de porciones (por ejemplo, deuda por antigüedad) que se dibuja al aparecer. */
export function Dona({ porciones, tamano = 168, grosor = 22, centro, subtitulo }: { porciones: Porcion[]; tamano?: number; grosor?: number; centro: string; subtitulo?: string }) {
  const pal = usePaleta();
  const p = useProgreso(1000, porciones.map((x) => x.valor).join('|'));
  const total = porciones.reduce((s, x) => s + x.valor, 0);
  const r = (tamano - grosor) / 2;
  const largo = 2 * Math.PI * r;
  let acumulado = 0;
  return (
    <View className="items-center justify-center" style={{ width: tamano, height: tamano }} accessible accessibilityLabel={porciones.map((x) => `${x.texto}: ${montoCorto(x.valor)}`).join(', ')}>
      <Svg width={tamano} height={tamano}>
        <Circle cx={tamano / 2} cy={tamano / 2} r={r} stroke={pal.fondo} strokeWidth={grosor} fill="none" />
        <G transform={`rotate(-90 ${tamano / 2} ${tamano / 2})`}>
          {total > 0
            ? porciones.map((x) => {
                const fraccion = (x.valor / total) * p;
                const desde = acumulado * p;
                acumulado += x.valor / total;
                if (fraccion <= 0) return null;
                return (
                  <Circle
                    key={x.clave}
                    cx={tamano / 2}
                    cy={tamano / 2}
                    r={r}
                    stroke={x.color}
                    strokeWidth={grosor}
                    fill="none"
                    strokeDasharray={`${Math.max(0, fraccion * largo - 2)} ${largo}`}
                    strokeDashoffset={-desde * largo}
                    strokeLinecap="butt"
                  />
                );
              })
            : null}
        </G>
      </Svg>
      <View className="absolute items-center px-l">
        <Text className="font-extra text-[20px] text-tinta" numberOfLines={1} adjustsFontSizeToFit>
          {centro}
        </Text>
        {subtitulo ? <Text className="text-[12px] text-gris">{subtitulo}</Text> : null}
      </View>
    </View>
  );
}

/** Barra horizontal de ranking (top deudores) que crece al aparecer. */
export function BarraRanking({ fraccion, color = colores.deuda, retraso = 0 }: { fraccion: number; color?: string; retraso?: number }) {
  const p = useProgreso(800, fraccion, retraso);
  return (
    <View className="h-[8px] overflow-hidden rounded-pildora bg-fondo">
      <View className="h-full rounded-pildora" style={{ width: `${Math.max(2, Math.min(1, fraccion) * 100 * p)}%`, backgroundColor: color }} />
    </View>
  );
}
