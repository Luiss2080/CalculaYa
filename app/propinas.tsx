import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { CampoNum } from '../src/components/calc/CampoNum';
import { calcular } from '../src/components/calc/calcular';
import { Desglose } from '../src/components/calc/Desglose';
import { PantallaCalc } from '../src/components/calc/PantallaCalc';
import { TarjetaResultado } from '../src/components/calc/TarjetaResultado';
import { useDatos } from '../src/components/calc/useDatos';
import { Text } from '../src/components/Texto';
import { Chips, Hoja, Pulsa, TituloSeccion } from '../src/components/ui';
import { dividirCuenta, repartoExacto, type Redondeo } from '../src/calc/propinas';
import { useNumeros } from '../src/ui/numeros';
import { usePaleta } from '../src/ui/paleta';

const PROPINAS = ['0', '5', '10', '15'];

/** Propina y cuenta dividida: cuánto pone cada uno, con redondeo para no andar con monedas. */
export default function Propinas() {
  const n = useNumeros();
  const pal = usePaleta();
  const [d, cambiar] = useDatos({ consumo: '', propina: '10', personas: '2', redondeo: 'ninguno' });
  const personas = Math.max(1, Math.min(50, Number(d.personas) || 1));
  const r = calcular([d.consumo, d.propina || '0'], (c, p) => dividirCuenta(c, p, personas, d.redondeo as Redondeo));
  const exacto = r.datos && d.redondeo === 'ninguno' ? repartoExacto(r.datos.total, personas) : null;
  const distintos = exacto && !exacto.every((x) => x.eq(exacto[0]));
  const valor = r.datos ? n.bs(r.datos.porPersona) : null;

  const contador = (paso: number) => cambiar('personas', String(Math.max(1, Math.min(50, personas + paso))));

  return (
    <PantallaCalc clave="propinas">
      <Hoja className="gap-l">
        <TituloSeccion titulo="La cuenta" subtitulo="Lo que dice la nota del restaurante" />
        <CampoNum etiqueta="Consumo" icono="restaurant-outline" placeholder="Ej.: 420" sufijo="Bs" value={d.consumo} onChangeText={(t) => cambiar('consumo', t)} />
        <Chips<string> etiqueta="Propina" valor={PROPINAS.includes(d.propina) ? d.propina : null} onCambiar={(v) => cambiar('propina', v)} opciones={PROPINAS.map((p) => ({ valor: p, texto: p === '0' ? 'Sin propina' : `${p} %` }))} />
        <CampoNum etiqueta="Otra propina" icono="heart-outline" placeholder="Ej.: 12" sufijo="%" value={d.propina} onChangeText={(t) => cambiar('propina', t)} />
        <View className="gap-s">
          <Text className="font-extra text-[14px] text-tinta">Personas</Text>
          <View className="flex-row items-center gap-l">
            <Pulsa accessibilityLabel="Una persona menos" onPress={() => contador(-1)} className="h-12 w-12 items-center justify-center rounded-pildora bg-marca-suave">
              <Ionicons name="remove" size={24} color={pal.acento} />
            </Pulsa>
            <Text className="min-w-[48px] text-center font-extra text-[28px] text-tinta" accessibilityLiveRegion="polite">
              {personas}
            </Text>
            <Pulsa accessibilityLabel="Una persona más" onPress={() => contador(1)} className="h-12 w-12 items-center justify-center rounded-pildora bg-marca-suave">
              <Ionicons name="add" size={24} color={pal.acento} />
            </Pulsa>
          </View>
        </View>
        <Chips<Redondeo>
          etiqueta="Redondear hacia arriba"
          valor={d.redondeo as Redondeo}
          onCambiar={(v) => cambiar('redondeo', v)}
          opciones={[
            { valor: 'ninguno', texto: 'Exacto' },
            { valor: 'medio', texto: 'A 50 centavos' },
            { valor: 'entero', texto: 'A 1 Bs' },
          ]}
        />
      </Hoja>
      <TarjetaResultado
        etiqueta={personas === 1 ? 'Total a pagar' : 'Cada persona pone'}
        valor={valor}
        error={r.error}
        detalle={r.datos ? `Total con propina ${n.bs(r.datos.total)}${r.datos.sobrante.gt(0) ? ` · sobran ${n.bs(r.datos.sobrante)} de propina extra` : ''}` : undefined}
        registro={() => (valor ? { calculadora: 'propinas', titulo: 'Cuenta dividida', expresion: `Bs ${d.consumo} + ${d.propina} % entre ${personas}`, resultado: `${valor} cada uno`, datos: { ...d, personas: String(personas) } } : null)}
      />
      <Desglose
        titulo="Detalle"
        filas={
          r.datos
            ? [
                { etiqueta: 'Consumo', valor: n.bs(r.datos.consumo) },
                { etiqueta: `Propina (${d.propina || 0} %)`, valor: n.bs(r.datos.propina) },
                { etiqueta: 'Total', valor: n.bs(r.datos.total), destacado: true },
                ...(distintos && exacto ? [{ etiqueta: 'Para que cuadre al centavo', valor: `${exacto.filter((x) => x.gt(exacto[exacto.length - 1])).length} ponen ${n.bs(exacto[0])}, el resto ${n.bs(exacto[exacto.length - 1])}` }] : []),
              ]
            : []
        }
      />
    </PantallaCalc>
  );
}
