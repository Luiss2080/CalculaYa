import { CampoFecha } from '../src/components/calc/CampoFecha';
import { CampoNum } from '../src/components/calc/CampoNum';
import { calcular } from '../src/components/calc/calcular';
import { Columnas } from '../src/components/calc/Columnas';
import { Desglose } from '../src/components/calc/Desglose';
import { PantallaCalc } from '../src/components/calc/PantallaCalc';
import { TarjetaResultado } from '../src/components/calc/TarjetaResultado';
import { useDatos } from '../src/components/calc/useDatos';
import { Text } from '../src/components/Texto';
import { Chips, Hoja, Interruptor, TituloSeccion } from '../src/components/ui';
import { leerFechaTexto, textoTiempo } from '../src/calc/fechas';
import { aguinaldo, diasVacacion, finiquito, type Motivo } from '../src/calc/laboral';
import { useNumeros } from '../src/ui/numeros';

type Modo = 'aguinaldo' | 'finiquito';

/** Beneficios sociales básicos de Bolivia: aguinaldo (duodécimas) y finiquito con indemnización, desahucio y vacaciones. */
export default function Laboral() {
  const n = useNumeros();
  const [d, cambiar] = useDatos({ modo: 'aguinaldo', sueldo: '', meses: '12', s1: '', s2: '', s3: '', ingreso: '', retiro: '', motivo: 'retiro', preaviso: false, vacaciones: '0' });
  const modo = d.modo as Modo;

  let valor: string | null = null;
  let error: string | null = null;
  let detalle: string | undefined;
  let filas: { etiqueta: string; valor: string; destacado?: boolean }[] = [];
  let expresion = '';

  if (modo === 'aguinaldo') {
    const r = calcular([d.sueldo, d.meses], (s, m) => aguinaldo(s, m));
    error = r.error;
    if (r.datos) {
      valor = n.bs(r.datos);
      detalle = r.datos.isZero() ? 'Con menos de 3 meses trabajados no corresponde' : `${d.meses} de 12 meses del sueldo promedio`;
      expresion = `Sueldo Bs ${d.sueldo}, ${d.meses} meses`;
    }
  } else {
    const ingreso = leerFechaTexto(d.ingreso);
    const retiro = leerFechaTexto(d.retiro);
    if (ingreso && retiro) {
      const r = calcular([d.s1, d.s2 || '0', d.s3 || '0', d.vacaciones || '0'], (s1, s2, s3, vac) => finiquito({ sueldos: [s1, s2, s3], ingreso, retiro, motivo: d.motivo as Motivo, conPreaviso: d.preaviso, diasVacacionPendientes: vac }));
      error = r.error;
      if (r.datos) {
        valor = n.bs(r.datos.total);
        detalle = `Antigüedad: ${textoTiempo(r.datos.antiguedad)}`;
        expresion = `Finiquito de ${textoTiempo(r.datos.antiguedad)}`;
        filas = [
          { etiqueta: 'Sueldo promedio', valor: n.bs(r.datos.sueldo) },
          ...r.datos.conceptos.map((c) => ({ etiqueta: `${c.nombre} (${c.detalle})`, valor: n.bs(c.monto) })),
          { etiqueta: 'Total', valor: n.bs(r.datos.total), destacado: true },
          { etiqueta: 'Vacación que te toca por año', valor: `${diasVacacion(r.datos.antiguedad.anos)} días hábiles` },
        ];
      }
    }
  }

  return (
    <PantallaCalc clave="laboral">
      <Hoja className="gap-l">
        <Chips<Modo>
          etiqueta="Qué quieres calcular"
          valor={modo}
          onCambiar={(v) => cambiar('modo', v)}
          opciones={[
            { valor: 'aguinaldo', texto: 'Aguinaldo', icono: 'gift-outline' },
            { valor: 'finiquito', texto: 'Finiquito', icono: 'briefcase-outline' },
          ]}
        />
        {modo === 'aguinaldo' ? (
          <>
            <TituloSeccion titulo="Aguinaldo de Navidad" subtitulo="Un sueldo por año, o la parte de los meses trabajados" />
            <Columnas>
              <CampoNum etiqueta="Sueldo promedio" icono="cash-outline" placeholder="Ej.: 3.300" sufijo="Bs" ayuda="El promedio de los 3 últimos sueldos" value={d.sueldo} onChangeText={(t) => cambiar('sueldo', t)} />
              <CampoNum etiqueta="Meses trabajados este año" icono="calendar-outline" placeholder="Ej.: 12" ayuda="Puedes usar decimales: 7,5" value={d.meses} onChangeText={(t) => cambiar('meses', t)} />
            </Columnas>
          </>
        ) : (
          <>
            <TituloSeccion titulo="Tus 3 últimos sueldos" subtitulo="Si son iguales, basta con el primero" />
            <Columnas>
              <CampoNum etiqueta="Sueldo 1" icono="cash-outline" placeholder="Ej.: 3.000" sufijo="Bs" value={d.s1} onChangeText={(t) => cambiar('s1', t)} />
              <CampoNum etiqueta="Sueldo 2" icono="cash-outline" placeholder="Opcional" sufijo="Bs" value={d.s2} onChangeText={(t) => cambiar('s2', t)} />
              <CampoNum etiqueta="Sueldo 3" icono="cash-outline" placeholder="Opcional" sufijo="Bs" value={d.s3} onChangeText={(t) => cambiar('s3', t)} />
            </Columnas>
            <Columnas>
              <CampoFecha etiqueta="Fecha de ingreso" valor={d.ingreso} onCambiar={(t) => cambiar('ingreso', t)} />
              <CampoFecha etiqueta="Fecha de retiro" valor={d.retiro} onCambiar={(t) => cambiar('retiro', t)} />
            </Columnas>
            <Chips<Motivo>
              etiqueta="Motivo"
              valor={d.motivo as Motivo}
              onCambiar={(v) => cambiar('motivo', v)}
              opciones={[
                { valor: 'retiro', texto: 'Renuncia o retiro' },
                { valor: 'despido', texto: 'Despido' },
              ]}
            />
            {d.motivo === 'despido' ? <Interruptor icono="mail" texto="Me avisaron con 90 días" detalle="Con preaviso no se paga desahucio" valor={d.preaviso} onCambiar={(v) => cambiar('preaviso', v)} /> : null}
            <CampoNum etiqueta="Días de vacación sin tomar" icono="sunny-outline" placeholder="Ej.: 15" value={d.vacaciones} onChangeText={(t) => cambiar('vacaciones', t)} />
          </>
        )}
      </Hoja>
      <TarjetaResultado
        etiqueta={modo === 'aguinaldo' ? 'Te corresponde de aguinaldo' : 'Tu finiquito aproximado'}
        valor={valor}
        error={error}
        detalle={detalle}
        registro={() => (valor ? { calculadora: 'laboral', titulo: modo === 'aguinaldo' ? 'Aguinaldo' : 'Finiquito', expresion, resultado: valor, datos: d } : null)}
      />
      <Desglose titulo="Detalle" filas={filas} />
      <Text className="px-s text-center text-[12.5px] text-gris">Cálculo básico y referencial según la Ley General del Trabajo. Para tu caso, consulta al Ministerio de Trabajo o a un abogado laboral.</Text>
    </PantallaCalc>
  );
}
