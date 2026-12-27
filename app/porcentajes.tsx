import { CampoNum } from '../src/components/calc/CampoNum';
import { calcular } from '../src/components/calc/calcular';
import { Columnas } from '../src/components/calc/Columnas';
import { Desglose } from '../src/components/calc/Desglose';
import { PantallaCalc } from '../src/components/calc/PantallaCalc';
import { TarjetaResultado } from '../src/components/calc/TarjetaResultado';
import { useDatos } from '../src/components/calc/useDatos';
import { Chips, Hoja, TituloSeccion } from '../src/components/ui';
import { aumentar, descuento, disminuir, porcentajeDe, queParte, variacion } from '../src/calc/porcentajes';
import type { Dec } from '../src/calc/decimal';
import { useNumeros } from '../src/ui/numeros';

type Modo = 'descuento' | 'de' | 'parte' | 'variacion' | 'aumento';

const MODOS: { valor: Modo; texto: string }[] = [
  { valor: 'descuento', texto: 'Descuento' },
  { valor: 'de', texto: 'X % de Y' },
  { valor: 'parte', texto: 'Qué % es' },
  { valor: 'variacion', texto: 'Cuánto cambió' },
  { valor: 'aumento', texto: 'Sumar o restar %' },
];

/** Porcentajes del día a día: rebajas (también encadenadas), cuánto es, qué parte es y variaciones. */
export default function Porcentajes() {
  const n = useNumeros();
  const [d, cambiar] = useDatos({ modo: 'descuento', precio: '', d1: '', d2: '', x: '', y: '' });
  const modo = d.modo as Modo;

  let etiqueta = 'Resultado';
  let valor: string | null = null;
  let error: string | null = null;
  let detalle: string | undefined;
  let filas: { etiqueta: string; valor: string; destacado?: boolean }[] = [];
  let expresion = '';

  if (modo === 'descuento') {
    const r = calcular([d.precio, d.d1, d.d2 || '0'], (p, a, b) => descuento(p, b.isZero() ? [a] : [a, b]));
    error = r.error;
    if (r.datos) {
      etiqueta = 'Pagas';
      valor = n.bs(r.datos.final);
      detalle = `Ahorras ${n.bs(r.datos.ahorro)}`;
      expresion = `${n.bs(r.datos.precio)} con ${d.d1} %${d.d2 ? ` + ${d.d2} %` : ''} de descuento`;
      filas = [
        { etiqueta: 'Precio de lista', valor: n.bs(r.datos.precio) },
        { etiqueta: 'Descuento total', valor: n.pct(r.datos.porcentajeTotal) },
        { etiqueta: 'Ahorras', valor: n.bs(r.datos.ahorro) },
        { etiqueta: 'Precio final', valor: n.bs(r.datos.final), destacado: true },
      ];
    }
  } else if (modo === 'aumento') {
    const r = calcular([d.x, d.y], (x, y) => ({ mas: aumentar(x, y), menos: disminuir(x, y), parte: porcentajeDe(y, x) }));
    error = r.error;
    if (r.datos) {
      etiqueta = `${d.x} + ${d.y} %`;
      valor = n.num(r.datos.mas);
      expresion = etiqueta;
      filas = [
        { etiqueta: `${d.x} − ${d.y} %`, valor: n.num(r.datos.menos) },
        { etiqueta: `El ${d.y} % de ${d.x}`, valor: n.num(r.datos.parte) },
      ];
    }
  } else {
    const fn = { de: (x: Dec, y: Dec) => porcentajeDe(x, y), parte: queParte, variacion }[modo];
    const r = calcular([d.x, d.y], (x, y) => fn(x, y));
    error = r.error;
    if (r.datos) {
      if (modo === 'de') {
        etiqueta = `${d.x} % de ${d.y}`;
        valor = n.num(r.datos);
      } else if (modo === 'parte') {
        etiqueta = `${d.x} es de ${d.y}`;
        valor = n.pct(r.datos);
      } else {
        etiqueta = r.datos.isNegative() ? 'Bajó' : 'Subió';
        valor = n.pct(r.datos.abs());
        detalle = `De ${d.x} a ${d.y}`;
      }
      expresion = `${etiqueta}${detalle ? ` (${detalle})` : ''}`;
    }
  }

  const etiquetas: Record<Exclude<Modo, 'descuento'>, [string, string]> = {
    de: ['Porcentaje (%)', 'Del valor'],
    parte: ['Valor', 'Del total'],
    variacion: ['Valor anterior', 'Valor nuevo'],
    aumento: ['Valor', 'Porcentaje (%)'],
  };

  return (
    <PantallaCalc clave="porcentajes">
      <Hoja className="gap-l">
        <Chips<Modo> etiqueta="Qué quieres calcular" valor={modo} onCambiar={(m) => cambiar('modo', m)} opciones={MODOS} deslizable />
        {modo === 'descuento' ? (
          <>
            <TituloSeccion titulo="Precio y rebaja" subtitulo="El segundo descuento es opcional: 20 % + 10 % es 28 %" />
            <CampoNum etiqueta="Precio" icono="pricetag-outline" placeholder="Ej.: 380" sufijo="Bs" value={d.precio} onChangeText={(t) => cambiar('precio', t)} />
            <Columnas>
              <CampoNum etiqueta="Descuento" icono="remove-circle-outline" placeholder="Ej.: 25" sufijo="%" value={d.d1} onChangeText={(t) => cambiar('d1', t)} />
              <CampoNum etiqueta="Otro descuento (opcional)" icono="add-circle-outline" placeholder="Ej.: 10" sufijo="%" value={d.d2} onChangeText={(t) => cambiar('d2', t)} />
            </Columnas>
          </>
        ) : (
          <Columnas>
            <CampoNum etiqueta={etiquetas[modo][0]} icono="create-outline" placeholder="Ej.: 15" value={d.x} onChangeText={(t) => cambiar('x', t)} />
            <CampoNum etiqueta={etiquetas[modo][1]} icono="create-outline" placeholder="Ej.: 80" value={d.y} onChangeText={(t) => cambiar('y', t)} />
          </Columnas>
        )}
      </Hoja>
      <TarjetaResultado
        etiqueta={etiqueta}
        valor={valor}
        detalle={detalle}
        error={error}
        registro={() => (valor ? { calculadora: 'porcentajes', titulo: MODOS.find((m) => m.valor === modo)!.texto, expresion, resultado: valor, datos: d } : null)}
      />
      <Desglose titulo="Detalle" filas={filas} />
    </PantallaCalc>
  );
}
