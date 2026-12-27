import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { View } from 'react-native';

import { diaSemana, diasEntre, fechaCorta } from '../../calc/fechas';
import type { Tasa } from '../../calc/monedas';
import type { Registro } from '../../db/historial';
import { calculadora, type ClaveCalc } from '../../lib/catalogo';
import { useDiseno } from '../../ui/diseno';
import { useNumeros } from '../../ui/numeros';
import { usePaleta } from '../../ui/paleta';
import { FilaRegistro } from '../calc/FilaRegistro';
import { TarjetaCalc } from '../calc/TarjetaCalc';
import { Text } from '../Texto';
import { Hoja, Pulsa, Separador, TituloSeccion } from '../ui';

/** Cuadrícula de calculadoras favoritas (3 por fila en celular, 6 en tablet). */
export function FavoritosInicio({ claves }: { claves: ClaveCalc[] }) {
  const { esTablet } = useDiseno();
  const por = esTablet ? 6 : 3;
  const calcs = claves.map(calculadora).filter((c) => !!c);
  const filas = Array.from({ length: Math.ceil(calcs.length / por) }, (_, i) => calcs.slice(i * por, i * por + por));
  return (
    <View className="gap-m">
      <TituloSeccion titulo="Tus favoritas" accion="Editar" onAccion={() => router.push('/calculadoras')} />
      {filas.map((f, i) => (
        <View key={i} className="flex-row gap-m">
          {f.map((c) => (
            <TarjetaCalc key={c.clave} calc={c} compacta />
          ))}
          {Array.from({ length: por - f.length }, (_, j) => (
            <View key={`h${j}`} className="flex-1" />
          ))}
        </View>
      ))}
    </View>
  );
}

/** Tarjeta de tipos de cambio guardados, con aviso si la tasa es vieja. */
export function TasasInicio({ tasas, hoy, diasVieja }: { tasas: Tasa[]; hoy: string; diasVieja: number }) {
  const n = useNumeros();
  const pal = usePaleta();
  const principales = tasas.filter((t) => t.codigo !== 'BOB').slice(0, 3);
  return (
    <Hoja className="gap-m">
      <TituloSeccion titulo="Tus tipos de cambio" subtitulo="Los editas tú según tu casa de cambio" accion="Editar" onAccion={() => router.push('/tasas')} />
      {principales.length === 0 ? (
        <Text className="text-[13.5px] text-gris">Aún no guardas ninguna tasa.</Text>
      ) : (
        <View className="flex-row gap-m">
          {principales.map((t) => {
            const vieja = t.actualizado ? diasEntre(t.actualizado.slice(0, 10), hoy) > diasVieja : true;
            return (
              <Pulsa key={t.codigo} accessibilityLabel={`1 ${t.nombre} = ${n.bs(t.bs)}`} onPress={() => router.push({ pathname: '/monedas', params: { datos: JSON.stringify({ de: t.codigo, a: 'BOB', monto: '1' }) } })} className="flex-1 gap-[2px] rounded-campo bg-marca-suave p-m">
                <View className="flex-row items-center justify-between">
                  <Text className="font-extra text-[13px] text-acento">{t.codigo}</Text>
                  {vieja ? <Ionicons name="time-outline" size={14} color={pal.aviso} /> : null}
                </View>
                <Text className="font-extra text-[17px] text-tinta" numberOfLines={1} adjustsFontSizeToFit>
                  {n.miles(t.bs, t.bs.includes('.') && t.bs.split('.')[1].length > 2 ? 4 : 2)}
                </Text>
                <Text className="text-[11.5px] text-gris">Bs por 1 {t.simbolo}</Text>
              </Pulsa>
            );
          })}
        </View>
      )}
    </Hoja>
  );
}

/** Últimos cálculos guardados. */
export function RecientesInicio({ lista, onAbrir }: { lista: Registro[]; onAbrir: (r: Registro) => void }) {
  return (
    <View className="gap-m">
      <TituloSeccion titulo="Lo último que calculaste" accion={lista.length ? 'Ver todo' : undefined} onAccion={() => router.push('/historial')} />
      <Hoja relleno={0} className="overflow-hidden">
        {lista.map((r, i) => (
          <View key={r.id}>
            {i > 0 ? <Separador /> : null}
            <FilaRegistro r={r} onPress={() => onAbrir(r)} />
          </View>
        ))}
      </Hoja>
    </View>
  );
}

/** Próximo feriado nacional, útil para plazos y pagos. */
export function FeriadoInicio({ feriado, hoy }: { feriado: { fecha: string; nombre: string }; hoy: string }) {
  const pal = usePaleta();
  const faltan = diasEntre(hoy, feriado.fecha);
  return (
    <Pulsa accessibilityLabel={`Próximo feriado: ${feriado.nombre}`} onPress={() => router.push('/fechas')} className="flex-row items-center gap-m rounded-tarjeta bg-superficie p-l shadow-tarjeta">
      <View className="h-11 w-11 items-center justify-center rounded-icono bg-marca-suave">
        <Ionicons name="calendar" size={21} color={pal.acento} />
      </View>
      <View className="flex-1">
        <Text className="font-extra text-[14.5px] text-tinta">Próximo feriado: {feriado.nombre}</Text>
        <Text className="text-[13px] text-gris">
          {diaSemana(feriado.fecha)} {fechaCorta(feriado.fecha)} · {faltan === 0 ? 'es hoy' : faltan === 1 ? 'mañana' : `faltan ${faltan} días`}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={pal.gris} />
    </Pulsa>
  );
}
