import { CampoNum } from '../src/components/calc/CampoNum';
import { calcular } from '../src/components/calc/calcular';
import { Desglose } from '../src/components/calc/Desglose';
import { PantallaCalc } from '../src/components/calc/PantallaCalc';
import { TarjetaResultado } from '../src/components/calc/TarjetaResultado';
import { useDatos } from '../src/components/calc/useDatos';
import { Text } from '../src/components/Texto';
import { Chips, Hoja, Interruptor, TituloSeccion } from '../src/components/ui';
import { agregarIva, creditoFiscal, desglosarConIva, facturarParaRecibir, type Desglose as DesgloseIva } from '../src/calc/impuestos';
import { useNumeros } from '../src/ui/numeros';

type Modo = 'desglosar' | 'agregar' | 'recibir' | 'credito';

const MODOS: { valor: Modo; texto: string; campo: string; ayuda: string }[] = [
  { valor: 'desglosar', texto: 'Precio con IVA', campo: 'Precio facturado', ayuda: 'El IVA ya está dentro: es el 13 % del total.' },
  { valor: 'agregar', texto: 'Precio sin IVA', campo: 'Precio sin impuestos', ayuda: 'Cuánto facturar para que, quitando el 13 %, quede este neto.' },
  { valor: 'recibir', texto: 'Para recibir', campo: 'Lo que quieres que te quede', ayuda: 'Total a facturar para que te quede este monto tras IVA e IT (16 %).' },
  { valor: 'credito', texto: 'Crédito fiscal', campo: 'Tus compras con factura', ayuda: 'El 13 % de tus compras facturadas, que descuentas de tu IVA.' },
];

/** IVA 13 % e IT 3 % de Bolivia: desglosar, agregar, cuánto facturar y crédito fiscal. */
export default function Impuestos() {
  const n = useNumeros();
  const [d, cambiar] = useDatos({ modo: 'desglosar', monto: '', conIt: false });
  const modo = d.modo as Modo;
  const m = MODOS.find((x) => x.valor === modo)!;

  let etiqueta = 'Resultado';
  let valor: string | null = null;
  let detalle: string | undefined;
  let filas: { etiqueta: string; valor: string; destacado?: boolean }[] = [];
  let error: string | null = null;

  const filasDe = (x: DesgloseIva, conIt: boolean) => [
    { etiqueta: 'Total facturado', valor: n.bs(x.total), destacado: true },
    { etiqueta: 'IVA (13 % del total)', valor: n.bs(x.iva) },
    { etiqueta: 'Precio sin IVA', valor: n.bs(x.neto) },
    ...(conIt ? [{ etiqueta: 'IT (3 % del total)', valor: n.bs(x.it) }, { etiqueta: 'Te queda', valor: n.bs(x.queda), destacado: true }] : []),
  ];

  if (modo === 'credito') {
    const r = calcular([d.monto], (x) => ({ compras: x, credito: creditoFiscal(x) }));
    error = r.error;
    if (r.datos) {
      etiqueta = 'Tu crédito fiscal';
      valor = n.bs(r.datos.credito);
      detalle = `13 % de ${n.bs(r.datos.compras)}`;
    }
  } else {
    const conIt = modo === 'recibir' || d.conIt;
    const r = calcular([d.monto], (x) => (modo === 'desglosar' ? desglosarConIva(x, conIt) : modo === 'agregar' ? agregarIva(x, conIt) : facturarParaRecibir(x)));
    error = r.error;
    if (r.datos) {
      etiqueta = modo === 'desglosar' ? 'IVA incluido' : 'Total a facturar';
      valor = modo === 'desglosar' ? n.bs(r.datos.iva) : n.bs(r.datos.total);
      detalle = modo === 'desglosar' ? `Precio sin IVA: ${n.bs(r.datos.neto)}` : `IVA ${n.bs(r.datos.iva)}${conIt ? ` · IT ${n.bs(r.datos.it)}` : ''}`;
      filas = filasDe(r.datos, conIt);
    }
  }

  return (
    <PantallaCalc clave="impuestos">
      <Hoja className="gap-l">
        <Chips<Modo> etiqueta="Qué quieres calcular" valor={modo} onCambiar={(v) => cambiar('modo', v)} opciones={MODOS.map(({ valor: v, texto }) => ({ valor: v, texto }))} deslizable />
        <TituloSeccion titulo={m.texto} subtitulo={m.ayuda} />
        <CampoNum etiqueta={m.campo} icono="cash-outline" placeholder="Ej.: 113" sufijo="Bs" value={d.monto} onChangeText={(t) => cambiar('monto', t)} />
        {modo === 'desglosar' || modo === 'agregar' ? <Interruptor icono="business" texto="Incluir el IT (3 %)" detalle="Si eres quien vende y factura" valor={d.conIt} onCambiar={(v) => cambiar('conIt', v)} /> : null}
      </Hoja>
      <TarjetaResultado
        etiqueta={etiqueta}
        valor={valor}
        detalle={detalle}
        error={error}
        registro={() => (valor ? { calculadora: 'impuestos', titulo: m.texto, expresion: `${m.campo}: Bs ${d.monto}`, resultado: `${etiqueta} ${valor}`, datos: d } : null)}
      />
      <Desglose titulo="Desglose" filas={filas} />
      <Text className="px-s text-center text-[12.5px] text-gris">Cálculo referencial con las tasas vigentes del IVA (13 %) y el IT (3 %). Consulta a tu contador para tu caso.</Text>
    </PantallaCalc>
  );
}
