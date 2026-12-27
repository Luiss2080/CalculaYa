import { CampoFecha } from '../src/components/calc/CampoFecha';
import { Columnas } from '../src/components/calc/Columnas';
import { Desglose } from '../src/components/calc/Desglose';
import { PantallaCalc } from '../src/components/calc/PantallaCalc';
import { TarjetaResultado } from '../src/components/calc/TarjetaResultado';
import { useDatos } from '../src/components/calc/useDatos';
import { Campo, Chips, Hoja, Interruptor, TituloSeccion } from '../src/components/ui';
import { diasEntre, diasHabiles, diaSemana, fechaCorta, fechaParaCampo, feriadosBolivia, hoyISO, leerFechaTexto, proximoAniversario, sumarDias, sumarHabiles, textoTiempo, tiempoEntre } from '../src/calc/fechas';

type Modo = 'entre' | 'sumar' | 'edad';
const plural = (n: number, uno: string, varios: string) => `${n.toLocaleString('es-BO')} ${Math.abs(n) === 1 ? uno : varios}`;

/** Fechas: días entre dos fechas (corridos y hábiles), sumar días a una fecha y edad o antigüedad. */
export default function Fechas() {
  const hoy = hoyISO();
  const [d, cambiar] = useDatos({ modo: 'entre', desde: fechaParaCampo(hoy), hasta: '', dias: '', habiles: false, feriados: true });
  const modo = d.modo as Modo;
  const desde = leerFechaTexto(d.desde);
  const hasta = leerFechaTexto(d.hasta);

  let etiqueta = 'Resultado';
  let valor: string | null = null;
  let detalle: string | undefined;
  let error: string | null = null;
  let filas: { etiqueta: string; valor: string; destacado?: boolean }[] = [];

  try {
    if (modo === 'entre' && desde && hasta) {
      const corridos = diasEntre(desde, hasta);
      const habiles = diasHabiles(desde, hasta, d.feriados);
      etiqueta = 'Días corridos';
      valor = plural(corridos, 'día', 'días');
      detalle = `${plural(habiles, 'día hábil', 'días hábiles')}${d.feriados ? ' sin feriados nacionales' : ' de lunes a viernes'}`;
      const [a, b] = corridos >= 0 ? [desde, hasta] : [hasta, desde];
      const t = tiempoEntre(a, b);
      filas = [
        { etiqueta: 'Semanas', valor: (Math.abs(corridos) / 7).toFixed(1).replace('.', ',') },
        { etiqueta: 'En años, meses y días', valor: textoTiempo(t) },
        { etiqueta: 'Días hábiles', valor: plural(habiles, 'día', 'días'), destacado: true },
        ...feriadosBolivia(Number(a.slice(0, 4)))
          .concat(Number(b.slice(0, 4)) > Number(a.slice(0, 4)) ? feriadosBolivia(Number(b.slice(0, 4))) : [])
          .filter((f) => f.fecha >= a && f.fecha < b)
          .slice(0, 8)
          .map((f) => ({ etiqueta: `Feriado: ${f.nombre}`, valor: `${diaSemana(f.fecha)} ${fechaCorta(f.fecha)}` })),
      ];
    } else if (modo === 'sumar' && desde && d.dias.trim()) {
      const n = Number(d.dias.trim());
      if (!Number.isInteger(n) || Math.abs(n) > 36500) throw new Error('Escribe un número entero de días (puede ser negativo)');
      if (d.habiles && Math.abs(n) > 3650) throw new Error('Para días hábiles usa hasta 3.650');
      const fin = d.habiles ? sumarHabiles(desde, n, d.feriados) : sumarDias(desde, n);
      etiqueta = n >= 0 ? 'La fecha será' : 'La fecha fue';
      valor = `${diaSemana(fin)} ${fechaCorta(fin)}`;
      detalle = `${plural(Math.abs(n), d.habiles ? 'día hábil' : 'día', d.habiles ? 'días hábiles' : 'días')} ${n >= 0 ? 'después' : 'antes'} del ${fechaCorta(desde)}`;
    } else if (modo === 'edad' && desde) {
      const t = tiempoEntre(desde, hasta ?? hoy);
      const aniversario = proximoAniversario(desde, hasta ?? hoy);
      etiqueta = 'Tiempo transcurrido';
      valor = plural(t.anos, 'año', 'años');
      detalle = textoTiempo(t);
      filas = [
        { etiqueta: 'Días vividos o trabajados', valor: plural(diasEntre(desde, hasta ?? hoy), 'día', 'días') },
        { etiqueta: 'Próximo aniversario', valor: aniversario ? `${fechaCorta(aniversario)} (faltan ${diasEntre(hasta ?? hoy, aniversario)} días)` : '29 de febrero: solo en años bisiestos' },
      ];
    }
  } catch (e) {
    error = e instanceof Error ? e.message : 'No se pudo calcular';
    valor = null;
  }

  return (
    <PantallaCalc clave="fechas">
      <Hoja className="gap-l">
        <Chips<Modo>
          etiqueta="Qué quieres calcular"
          valor={modo}
          onCambiar={(v) => cambiar('modo', v)}
          opciones={[
            { valor: 'entre', texto: 'Días entre fechas' },
            { valor: 'sumar', texto: 'Sumar días' },
            { valor: 'edad', texto: 'Edad o antigüedad' },
          ]}
          deslizable
        />
        <TituloSeccion titulo={modo === 'entre' ? 'Desde y hasta' : modo === 'sumar' ? 'Desde una fecha' : 'Fecha de nacimiento o de ingreso'} subtitulo={modo === 'edad' ? 'Deja «Hasta» vacío para contar hasta hoy' : undefined} />
        <Columnas>
          <CampoFecha etiqueta={modo === 'edad' ? 'Desde' : 'Fecha inicial'} valor={d.desde} onCambiar={(t) => cambiar('desde', t)} />
          {modo === 'sumar' ? (
            <Campo etiqueta="Días a sumar" icono="add-circle-outline" placeholder="Ej.: 30 (o -15)" value={d.dias} onChangeText={(t) => cambiar('dias', t)} keyboardType="numbers-and-punctuation" />
          ) : (
            <CampoFecha etiqueta={modo === 'edad' ? 'Hasta (opcional)' : 'Fecha final'} valor={d.hasta} onCambiar={(t) => cambiar('hasta', t)} />
          )}
        </Columnas>
        {modo === 'sumar' ? <Interruptor icono="briefcase" texto="Contar solo días hábiles" detalle="De lunes a viernes, para plazos de trámites" valor={d.habiles} onCambiar={(v) => cambiar('habiles', v)} /> : null}
        {modo !== 'edad' ? <Interruptor icono="calendar" texto="Descontar feriados nacionales" detalle="Carnaval, Viernes Santo, 6 de agosto y los demás" valor={d.feriados} onCambiar={(v) => cambiar('feriados', v)} /> : null}
      </Hoja>
      <TarjetaResultado
        etiqueta={etiqueta}
        valor={valor}
        detalle={detalle}
        error={error}
        registro={() => (valor ? { calculadora: 'fechas', titulo: modo === 'entre' ? 'Días entre fechas' : modo === 'sumar' ? 'Sumar días' : 'Edad o antigüedad', expresion: `${d.desde}${modo === 'sumar' ? ` + ${d.dias} días` : d.hasta ? ` a ${d.hasta}` : ' a hoy'}`, resultado: valor, datos: d } : null)}
      />
      <Desglose titulo="Detalle" filas={filas} />
    </PantallaCalc>
  );
}
