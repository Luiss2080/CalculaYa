import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { View } from 'react-native';

import { CampoNum } from '../src/components/calc/CampoNum';
import { calcular } from '../src/components/calc/calcular';
import { Desglose } from '../src/components/calc/Desglose';
import { PantallaCalc } from '../src/components/calc/PantallaCalc';
import { TarjetaResultado } from '../src/components/calc/TarjetaResultado';
import { useDatos } from '../src/components/calc/useDatos';
import { useTasas } from '../src/components/calc/useTasas';
import { Text } from '../src/components/Texto';
import { BotonDegradado, Cargando, Chips, Hoja, Pulsa, TituloSeccion } from '../src/components/ui';
import { fechaCorta } from '../src/calc/fechas';
import { convertir, cruzada, type Tasa } from '../src/calc/monedas';
import { useNumeros } from '../src/ui/numeros';
import { usePaleta } from '../src/ui/paleta';

/** Conversor de monedas con los tipos de cambio que tú escribes (sin cotizaciones en vivo). */
export default function Monedas() {
  const n = useNumeros();
  const pal = usePaleta();
  const { tasas } = useTasas();
  const [d, cambiar, poner] = useDatos({ monto: '100', de: 'USD', a: 'BOB' });

  if (!tasas) {
    return (
      <PantallaCalc clave="monedas">
        <Cargando filas={3} />
      </PantallaCalc>
    );
  }

  const buscar = (c: string): Tasa => tasas.find((t) => t.codigo === c) ?? tasas[0];
  const de = buscar(d.de);
  const a = buscar(d.a);
  const r = calcular([d.monto], (m) => convertir(m, de, a));
  const valor = r.datos ? `${a.simbolo} ${n.miles(r.datos, a.codigo === 'BOB' || r.datos.abs().gte(1) ? 2 : 6)}` : null;
  const ejemplo = [de, a].filter((t) => t.codigo !== 'BOB' && !t.actualizado);
  const opciones = tasas.map((t) => ({ valor: t.codigo, texto: t.codigo }));

  return (
    <PantallaCalc clave="monedas">
      <Hoja className="gap-l">
        <TituloSeccion titulo="Convertir" subtitulo="Con tu propio tipo de cambio" accion="Editar tasas" onAccion={() => router.push('/tasas')} />
        <CampoNum etiqueta={`Monto en ${de.nombre.toLowerCase()}`} icono="cash-outline" placeholder="Ej.: 100" sufijo={de.codigo} value={d.monto} onChangeText={(t) => cambiar('monto', t)} />
        <Chips<string> etiqueta="De" valor={d.de} onCambiar={(v) => cambiar('de', v)} opciones={opciones} deslizable />
        <View className="flex-row items-center gap-m">
          <View className="h-px flex-1 bg-linea" />
          <Pulsa accessibilityLabel="Intercambiar monedas" onPress={() => poner({ ...d, de: d.a, a: d.de })} className="h-11 w-11 items-center justify-center rounded-pildora bg-marca-suave">
            <Ionicons name="swap-vertical" size={22} color={pal.acento} />
          </Pulsa>
          <View className="h-px flex-1 bg-linea" />
        </View>
        <Chips<string> etiqueta="A" valor={d.a} onCambiar={(v) => cambiar('a', v)} opciones={opciones} deslizable />
      </Hoja>

      <TarjetaResultado
        etiqueta={`${d.monto || '0'} ${de.codigo} en ${a.nombre.toLowerCase()}`}
        valor={valor}
        error={r.error}
        detalle={`1 ${de.codigo} = ${n.miles(cruzada(de, a), 4)} ${a.codigo}`}
        registro={() => (valor ? { calculadora: 'monedas', titulo: `${de.codigo} a ${a.codigo}`, expresion: `${d.monto} ${de.codigo} a ${a.codigo}`, resultado: valor, datos: d } : null)}
      />

      {ejemplo.length ? (
        <Hoja className="gap-m">
          <View className="flex-row items-start gap-m">
            <Ionicons name="information-circle" size={22} color={pal.aviso} />
            <Text className="flex-1 text-[14px] leading-[20px] text-tinta">
              {ejemplo.map((t) => t.nombre).join(' y ')} {ejemplo.length > 1 ? 'tienen' : 'tiene'} un valor de ejemplo. Escribe la cotización que te dan en tu banco o casa de cambio.
            </Text>
          </View>
          <BotonDegradado texto="Poner mi tipo de cambio" icono="create-outline" variante="contorno" onPress={() => router.push('/tasas')} />
        </Hoja>
      ) : null}

      <Desglose
        titulo="Tus tipos de cambio"
        subtitulo="Cuántos bolivianos vale cada moneda"
        filas={tasas
          .filter((t) => t.codigo !== 'BOB')
          .map((t) => ({ etiqueta: `${t.nombre} (${t.codigo})`, valor: `Bs ${n.miles(t.bs, 4)}${t.actualizado ? ` · ${fechaCorta(t.actualizado)}` : ' · ejemplo'}` }))}
      />
    </PantallaCalc>
  );
}
