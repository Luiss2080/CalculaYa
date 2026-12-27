import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { CampoNum } from '../src/components/calc/CampoNum';
import { calcular } from '../src/components/calc/calcular';
import { Desglose } from '../src/components/calc/Desglose';
import { PantallaCalc } from '../src/components/calc/PantallaCalc';
import { TarjetaResultado } from '../src/components/calc/TarjetaResultado';
import { useDatos } from '../src/components/calc/useDatos';
import { Chips, Hoja, Pulsa } from '../src/components/ui';
import { CATEGORIAS, categoria, convertirUnidad } from '../src/calc/unidades';
import { useNumeros } from '../src/ui/numeros';
import { usePaleta } from '../src/ui/paleta';

type Icono = keyof typeof Ionicons.glyphMap;
/** El módulo de cálculo no depende de la UI: el nombre del ícono se valida aquí. */
const icono = (nombre: string): Icono => (nombre in Ionicons.glyphMap ? (nombre as Icono) : 'calculator-outline');

/** Conversor de unidades: largo, peso (con arroba y quintal), volumen, superficie, velocidad, tiempo, datos y temperatura. */
export default function Unidades() {
  const n = useNumeros();
  const pal = usePaleta();
  const [d, cambiar, poner] = useDatos({ categoria: 'peso', valor: '1', de: 'quintal', a: 'kg' });
  const cat = categoria(d.categoria);
  const de = cat.unidades.find((u) => u.clave === d.de) ?? cat.unidades[0];
  const a = cat.unidades.find((u) => u.clave === d.a) ?? cat.unidades[1];
  const r = calcular([d.valor], (v) => convertirUnidad(v, cat.clave, de.clave, a.clave));
  const valor = r.datos ? `${n.num(r.datos.toSignificantDigits(12))} ${a.simbolo}` : null;
  const todas = calcular([d.valor], (v) => cat.unidades.filter((u) => u.clave !== de.clave).map((u) => ({ etiqueta: u.nombre, valor: `${n.num(convertirUnidad(v, cat.clave, de.clave, u.clave).toSignificantDigits(12))} ${u.simbolo}` })));
  const opciones = cat.unidades.map((u) => ({ valor: u.clave, texto: u.simbolo === u.nombre ? u.nombre : `${u.nombre} (${u.simbolo})` }));

  function elegirCategoria(clave: string) {
    const c = categoria(clave);
    poner({ categoria: clave, valor: d.valor, de: c.unidades[0].clave, a: c.unidades[1].clave });
  }

  return (
    <PantallaCalc clave="unidades">
      <Hoja className="gap-l">
        <Chips<string> etiqueta="Tipo de medida" valor={cat.clave} onCambiar={elegirCategoria} opciones={CATEGORIAS.map((c) => ({ valor: c.clave, texto: c.nombre, icono: icono(c.icono) }))} deslizable />
        <CampoNum etiqueta={`Cantidad en ${de.nombre.toLowerCase()}`} icono="create-outline" placeholder="Ej.: 1" sufijo={de.simbolo} value={d.valor} onChangeText={(t) => cambiar('valor', t)} />
        <Chips<string> etiqueta="De" valor={de.clave} onCambiar={(v) => cambiar('de', v)} opciones={opciones} deslizable />
        <View className="flex-row items-center gap-m">
          <View className="h-px flex-1 bg-linea" />
          <Pulsa accessibilityLabel="Intercambiar unidades" onPress={() => poner({ ...d, de: a.clave, a: de.clave })} className="h-11 w-11 items-center justify-center rounded-pildora bg-marca-suave">
            <Ionicons name="swap-vertical" size={22} color={pal.acento} />
          </Pulsa>
          <View className="h-px flex-1 bg-linea" />
        </View>
        <Chips<string> etiqueta="A" valor={a.clave} onCambiar={(v) => cambiar('a', v)} opciones={opciones} deslizable />
      </Hoja>
      <TarjetaResultado
        etiqueta={`${d.valor || '0'} ${de.simbolo} en ${a.nombre.toLowerCase()}`}
        valor={valor}
        error={r.error}
        registro={() => (valor ? { calculadora: 'unidades', titulo: `${de.nombre} a ${a.nombre}`, expresion: `${d.valor} ${de.simbolo} a ${a.simbolo}`, resultado: valor, datos: d } : null)}
      />
      <Desglose titulo="En todas las unidades" subtitulo={`${d.valor} ${de.simbolo} equivale a`} filas={todas.datos ?? []} />
    </PantallaCalc>
  );
}
