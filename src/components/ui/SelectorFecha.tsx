import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { fechaAmigable, nombreMes, semanasDelMes, sumarMeses } from '../../lib/fechas';
import { hoyISO } from '../../lib/format';
import { Text } from '../Texto';
import { HojaApp } from './HojaApp';
import { Pulsa } from './Pulsa';
import { usePaleta } from '../../ui/paleta';

type Props = {
  etiqueta: string;
  valor: string | null;
  onCambiar: (iso: string | null) => void;
  /** Fecha más nueva que se puede elegir (por defecto hoy). */
  maximo?: string;
  minimo?: string;
  /** Muestra «Quitar» para dejar la fecha vacía. */
  opcional?: boolean;
};

/** Campo de fecha que abre un calendario en una hoja inferior. */
export function SelectorFecha({ etiqueta, valor, onCambiar, maximo = hoyISO(), minimo, opcional }: Props) {
  const pal = usePaleta();
  const [abierto, setAbierto] = useState(false);
  const hoy = hoyISO();
  return (
    <>
      <Pulsa
        onPress={() => setAbierto(true)}
        accessibilityLabel={`${etiqueta}: ${valor ? fechaAmigable(valor, hoy) : 'sin elegir'}`}
        className="min-h-[52px] flex-1 flex-row items-center gap-s rounded-pildora border border-linea bg-fondo px-l"
      >
        <Ionicons name="calendar-outline" size={20} color={pal.acento} />
        <View className="flex-1">
          <Text className="text-[11.5px] text-gris">{etiqueta}</Text>
          <Text className="font-extra text-[14.5px] text-tinta" numberOfLines={1}>
            {valor ? fechaAmigable(valor, hoy) : 'Elegir'}
          </Text>
        </View>
        <Ionicons name="chevron-down" size={18} color={pal.gris} />
      </Pulsa>
      <HojaApp visible={abierto} titulo={etiqueta} subtitulo="Toca un día del calendario" onCerrar={() => setAbierto(false)}>
        <Calendario
          valor={valor}
          maximo={maximo}
          minimo={minimo}
          onElegir={(d) => {
            onCambiar(d);
            setAbierto(false);
          }}
        />
        {opcional && valor ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              onCambiar(null);
              setAbierto(false);
            }}
            className="mt-s items-center py-s"
          >
            <Text className="font-extra text-[14px] text-peligro dark:text-peligro-claro">Quitar fecha</Text>
          </Pressable>
        ) : null}
      </HojaApp>
    </>
  );
}

const DIAS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

/** Calendario mensual que empieza en lunes. */
export function Calendario({ valor, onElegir, maximo, minimo }: { valor: string | null; onElegir: (iso: string) => void; maximo?: string; minimo?: string }) {
  const pal = usePaleta();
  const hoy = hoyISO();
  const [mes, setMes] = useState(() => (valor ?? hoy).slice(0, 7) + '-01');
  const puedeSiguiente = !maximo || sumarMeses(mes, 1) <= maximo;
  const puedeAnterior = !minimo || sumarMeses(mes, -1).slice(0, 7) >= minimo.slice(0, 7);
  const titulo = nombreMes(mes);
  return (
    <View className="mt-m gap-s">
      <View className="flex-row items-center justify-between">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Mes anterior"
          disabled={!puedeAnterior}
          onPress={() => setMes(sumarMeses(mes, -1))}
          className={`h-10 w-10 items-center justify-center rounded-pildora bg-marca-suave ${puedeAnterior ? '' : 'opacity-30'}`}
        >
          <Ionicons name="chevron-back" size={20} color={pal.acento} />
        </Pressable>
        <Text className="font-extra text-[16px] text-tinta">{titulo.charAt(0).toUpperCase() + titulo.slice(1)}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Mes siguiente"
          disabled={!puedeSiguiente}
          onPress={() => setMes(sumarMeses(mes, 1))}
          className={`h-10 w-10 items-center justify-center rounded-pildora bg-marca-suave ${puedeSiguiente ? '' : 'opacity-30'}`}
        >
          <Ionicons name="chevron-forward" size={20} color={pal.acento} />
        </Pressable>
      </View>
      <View className="flex-row">
        {DIAS.map((d, i) => (
          <Text key={i} className="flex-1 text-center font-negrita text-[12px] text-gris">
            {d}
          </Text>
        ))}
      </View>
      {semanasDelMes(mes).map((semana, i) => (
        <View key={i} className="flex-row">
          {semana.map((dia, j) => {
            if (!dia) return <View key={j} className="h-11 flex-1" />;
            const fuera = (maximo && dia > maximo) || (minimo && dia < minimo);
            const elegido = dia === valor;
            const esHoy = dia === hoy;
            return (
              <Pressable
                key={j}
                accessibilityRole="button"
                accessibilityLabel={fechaAmigable(dia)}
                accessibilityState={{ selected: elegido, disabled: !!fuera }}
                disabled={!!fuera}
                onPress={() => onElegir(dia)}
                className="h-11 flex-1 items-center justify-center"
              >
                <View className={`h-10 w-10 items-center justify-center rounded-pildora ${elegido ? 'bg-marca-secundario' : esHoy ? 'border-[1.5px] border-marca' : ''}`}>
                  <Text className={`text-[14.5px] ${elegido ? 'font-extra text-white' : fuera ? 'text-slate-300 dark:text-slate-600' : 'font-negrita text-tinta'}`}>{Number(dia.slice(8))}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}
