import { CampoNum } from '../src/components/calc/CampoNum';
import { calcular } from '../src/components/calc/calcular';
import { Columnas } from '../src/components/calc/Columnas';
import { Desglose } from '../src/components/calc/Desglose';
import { PantallaCalc } from '../src/components/calc/PantallaCalc';
import { TarjetaResultado } from '../src/components/calc/TarjetaResultado';
import { useDatos } from '../src/components/calc/useDatos';
import { Text } from '../src/components/Texto';
import { Chips, Hoja, TituloSeccion } from '../src/components/ui';
import { analizar, precioConFactura, precioPorMargen, precioPorRecargo, puntoEquilibrio, type Analisis } from '../src/calc/margen';
import { useNumeros } from '../src/ui/numeros';

type Modo = 'margen' | 'recargo' | 'analizar';

const MODOS: { valor: Modo; texto: string; campo: string; ayuda: string }[] = [
  { valor: 'margen', texto: 'Precio por margen', campo: 'Margen que quieres', ayuda: 'Margen sobre el precio de venta: lo que te queda de cada boliviano que cobras.' },
  { valor: 'recargo', texto: 'Precio por recargo', campo: 'Recargo sobre el costo', ayuda: 'Le sumas un porcentaje a lo que te costó.' },
  { valor: 'analizar', texto: 'Ya tengo el precio', campo: 'Precio de venta', ayuda: 'Cuánto ganas y qué margen tienes con tu precio actual.' },
];

/** Margen y precio de venta para comerciantes: margen, recargo, precio con factura y punto de equilibrio. */
export default function Margen() {
  const n = useNumeros();
  const [d, cambiar] = useDatos({ modo: 'margen', costo: '', valor: '', gasto: '' });
  const modo = d.modo as Modo;
  const m = MODOS.find((x) => x.valor === modo)!;
  const r = calcular([d.costo, d.valor], (c, v): Analisis => (modo === 'margen' ? precioPorMargen(c, v) : modo === 'recargo' ? precioPorRecargo(c, v) : analizar(c, v)));
  const a = r.datos;
  const equilibrio = a && d.gasto.trim() ? calcular([d.gasto], (g) => puntoEquilibrio(g, a.costo, a.precio)) : null;
  const valor = a ? (modo === 'analizar' ? n.pct(a.margen) : n.bs(a.precio)) : null;

  return (
    <PantallaCalc clave="margen">
      <Hoja className="gap-l">
        <Chips<Modo> etiqueta="Qué quieres calcular" valor={modo} onCambiar={(v) => cambiar('modo', v)} opciones={MODOS.map(({ valor: v, texto }) => ({ valor: v, texto }))} deslizable />
        <TituloSeccion titulo={m.texto} subtitulo={m.ayuda} />
        <Columnas>
          <CampoNum etiqueta="Costo por unidad" icono="cube-outline" placeholder="Ej.: 120" sufijo="Bs" value={d.costo} onChangeText={(t) => cambiar('costo', t)} />
          <CampoNum etiqueta={m.campo} icono={modo === 'analizar' ? 'pricetag-outline' : 'trending-up-outline'} placeholder={modo === 'analizar' ? 'Ej.: 160' : 'Ej.: 25'} sufijo={modo === 'analizar' ? 'Bs' : '%'} value={d.valor} onChangeText={(t) => cambiar('valor', t)} />
        </Columnas>
      </Hoja>
      <TarjetaResultado
        etiqueta={modo === 'analizar' ? 'Tu margen' : 'Vende a'}
        valor={valor}
        error={r.error}
        detalle={a ? `Ganas ${n.bs(a.ganancia)} por unidad` : undefined}
        registro={() => (valor ? { calculadora: 'margen', titulo: m.texto, expresion: `Costo Bs ${d.costo} · ${m.campo.toLowerCase()} ${d.valor}`, resultado: valor, datos: d } : null)}
      />
      <Desglose
        titulo="Detalle"
        filas={
          a
            ? [
                { etiqueta: 'Costo', valor: n.bs(a.costo) },
                { etiqueta: 'Precio de venta', valor: n.bs(a.precio), destacado: true },
                { etiqueta: 'Ganancia por unidad', valor: n.bs(a.ganancia) },
                { etiqueta: 'Margen (sobre el precio)', valor: n.pct(a.margen) },
                { etiqueta: 'Recargo (sobre el costo)', valor: n.pct(a.recargo) },
                { etiqueta: 'Precio con factura (mismo neto)', valor: n.bs(precioConFactura(a.precio)) },
              ]
            : []
        }
      />
      {a ? (
        <Hoja className="gap-l">
          <TituloSeccion titulo="Punto de equilibrio" subtitulo="Cuántas unidades vender para cubrir tus gastos fijos del mes" />
          <CampoNum etiqueta="Gastos fijos del mes" icono="home-outline" placeholder="Ej.: 3.000 (alquiler, luz, sueldos)" sufijo="Bs" value={d.gasto} onChangeText={(t) => cambiar('gasto', t)} />
          {equilibrio?.datos ? <Text className="font-extra text-[20px] text-acento">Vende al menos {n.miles(equilibrio.datos, 0)} unidades</Text> : equilibrio?.error ? <Text className="font-negrita text-peligro dark:text-peligro-claro">{equilibrio.error}</Text> : <Text className="text-[13.5px] text-gris">Escribe tus gastos fijos para verlo.</Text>}
        </Hoja>
      ) : null}
    </PantallaCalc>
  );
}
