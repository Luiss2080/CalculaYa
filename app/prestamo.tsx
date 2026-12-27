import { Image, View } from 'react-native';

import { CampoNum } from '../src/components/calc/CampoNum';
import { calcular } from '../src/components/calc/calcular';
import { Columnas } from '../src/components/calc/Columnas';
import { PantallaCalc } from '../src/components/calc/PantallaCalc';
import { TablaPagos } from '../src/components/calc/TablaPagos';
import { AccionResultado, TarjetaResultado } from '../src/components/calc/TarjetaResultado';
import { useDatos } from '../src/components/calc/useDatos';
import { Text } from '../src/components/Texto';
import { Chips, Dona, Hoja, Leyenda, TituloSeccion, useDialogos } from '../src/components/ui';
import { montoPosible, planDePagos, tasaEfectivaAnual, type Frecuencia, type Sistema } from '../src/calc/prestamo';
import { compartirPdf } from '../src/lib/archivos';
import { htmlPrestamo } from '../src/lib/documentos';
import { ahoraLocal } from '../src/lib/format';
import { colores } from '../src/theme';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { useNumeros } from '../src/ui/numeros';
import { usePaleta } from '../src/ui/paleta';

const FRECUENCIAS: { valor: Frecuencia; texto: string; plural: string }[] = [
  { valor: 'mensual', texto: 'Mensual', plural: 'meses' },
  { valor: 'trimestral', texto: 'Trimestral', plural: 'trimestres' },
  { valor: 'semestral', texto: 'Semestral', plural: 'semestres' },
  { valor: 'anual', texto: 'Anual', plural: 'años' },
];

/** Préstamos: cuota, tabla de amortización (francés o alemán), gráfico de capital e intereses y PDF. */
export default function Prestamo() {
  const n = useNumeros();
  const pal = usePaleta();
  const { esTablet } = useDiseno();
  const { avisar } = useDialogos();
  const [d, cambiar] = useDatos({ monto: '', tasa: '', plazo: '', sistema: 'frances', frecuencia: 'mensual', cuota: '' });
  const sistema = d.sistema as Sistema;
  const frecuencia = d.frecuencia as Frecuencia;
  const fr = FRECUENCIAS.find((f) => f.valor === frecuencia)!;

  const r = calcular([d.monto, d.tasa, d.plazo], (monto, tasa, plazo) => {
    if (!plazo.isInteger()) throw new Error('El plazo es un número entero de cuotas');
    return planDePagos({ monto, tasaAnual: tasa, pagos: plazo.toNumber(), sistema, frecuencia });
  });
  const plan = r.datos;
  const tea = calcular([d.tasa], (t) => tasaEfectivaAnual(t, frecuencia)).datos;
  const posible = calcular([d.cuota, d.tasa, d.plazo], (c, t, p) => montoPosible(c, t, p.toNumber(), frecuencia)).datos;
  const valor = plan ? n.bs(plan.cuotaInicial) : null;
  const ultima = plan ? plan.filas[plan.filas.length - 1].cuota : null;

  async function pdf() {
    if (!plan) return;
    try {
      const html = htmlPrestamo(
        { titulo: 'Simulación de préstamo', monto: n.bs(plan.totalPagado.minus(plan.totalInteres)), tasa: `${d.tasa} %`, plazo: `${d.plazo} ${fr.plural}`, sistema: sistema === 'frances' ? 'francés' : 'alemán', frecuencia: fr.texto.toLowerCase(), tea: tea ? n.pct(tea) : '-' },
        plan,
        ahoraLocal().slice(0, 16),
      );
      await compartirPdf(html, 'Tabla de pagos');
    } catch (e) {
      void avisar({ titulo: 'No se pudo crear el PDF', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    }
  }

  return (
    <PantallaCalc clave="prestamo">
      <Hoja className="gap-l">
        <TituloSeccion titulo="Tu préstamo" subtitulo="Escribe la tasa nominal anual que te da el banco" />
        <CampoNum etiqueta="Monto" icono="cash-outline" placeholder="Ej.: 12.000" sufijo="Bs" value={d.monto} onChangeText={(t) => cambiar('monto', t)} />
        <Columnas>
          <CampoNum etiqueta="Tasa anual" icono="trending-up-outline" placeholder="Ej.: 14" sufijo="%" value={d.tasa} onChangeText={(t) => cambiar('tasa', t)} />
          <CampoNum etiqueta={`Plazo (${fr.plural})`} icono="calendar-outline" placeholder="Ej.: 24" value={d.plazo} onChangeText={(t) => cambiar('plazo', t)} />
        </Columnas>
        <Chips<Frecuencia> etiqueta="Pagos" valor={frecuencia} onCambiar={(v) => cambiar('frecuencia', v)} opciones={FRECUENCIAS.map(({ valor: v, texto }) => ({ valor: v, texto }))} deslizable />
        <Chips<Sistema>
          etiqueta="Sistema"
          valor={sistema}
          onCambiar={(v) => cambiar('sistema', v)}
          opciones={[
            { valor: 'frances', texto: 'Francés (cuota fija)' },
            { valor: 'aleman', texto: 'Alemán (cuota que baja)' },
          ]}
        />
      </Hoja>

      <TarjetaResultado
        etiqueta={sistema === 'frances' ? `Cuota ${fr.texto.toLowerCase()}` : 'Primera cuota'}
        valor={valor}
        error={r.error}
        detalle={plan ? (sistema === 'aleman' && ultima ? `Baja hasta ${n.bs(ultima)} · intereses ${n.bs(plan.totalInteres)}` : `Pagas ${n.bs(plan.totalPagado)} en total · ${plan.filas.length} cuotas`) : undefined}
        registro={() => (valor ? { calculadora: 'prestamo', titulo: 'Simulación de préstamo', expresion: `Bs ${d.monto} al ${d.tasa} % en ${d.plazo} ${fr.plural}`, resultado: `${valor} por ${fr.texto === 'Mensual' ? 'mes' : 'cuota'}`, datos: d } : null)}
        extra={plan ? <AccionResultado icono="document-text-outline" texto="PDF" onPress={() => void pdf()} /> : null}
      />

      {plan ? (
        <View className={esTablet ? 'flex-row items-start gap-l' : 'gap-l'}>
          <Hoja className={`items-center gap-m ${esTablet ? 'flex-1' : ''}`}>
            <TituloSeccion titulo="En qué se va tu dinero" subtitulo={tea ? `Tasa efectiva anual: ${n.pct(tea)}` : undefined} />
            <Dona
              centro={n.bs(plan.totalPagado)}
              subtitulo="total a pagar"
              porciones={[
                { clave: 'capital', texto: 'Capital', valor: plan.totalPagado.minus(plan.totalInteres).toNumber(), color: colores.primario },
                { clave: 'interes', texto: 'Intereses', valor: plan.totalInteres.toNumber(), color: pal.deuda },
              ]}
            />
            <View className="flex-row flex-wrap justify-center gap-l">
              <Leyenda color={colores.primario} texto={`Capital ${n.bs(plan.totalPagado.minus(plan.totalInteres))}`} />
              <Leyenda color={pal.deuda} texto={`Intereses ${n.bs(plan.totalInteres)}`} />
            </View>
          </Hoja>
          <Hoja className={`gap-l ${esTablet ? 'flex-1' : ''}`}>
            <TituloSeccion titulo="¿Cuánto me pueden prestar?" subtitulo="Con la misma tasa y plazo, según la cuota que puedes pagar" />
            <CampoNum etiqueta="Cuota que puedes pagar" icono="wallet-outline" placeholder="Ej.: 500" sufijo="Bs" value={d.cuota} onChangeText={(t) => cambiar('cuota', t)} />
            {posible ? <Text className="font-extra text-[22px] text-acento">Hasta {n.bs(posible)}</Text> : <Text className="text-[13.5px] text-gris">Escribe una cuota para verlo.</Text>}
          </Hoja>
        </View>
      ) : (
        <Hoja className="items-center gap-s">
          <Image source={imagenes.ilustraciones.prestamo} style={{ width: '100%', height: 150 }} resizeMode="contain" accessibilityIgnoresInvertColors />
          <Text className="text-center text-[13.5px] text-gris">Completa el monto, la tasa y el plazo para ver tu cuota, cuánto pagas de intereses y la tabla de pagos en PDF.</Text>
        </Hoja>
      )}

      {plan ? <TablaPagos filas={plan.filas} subtitulo={`${plan.filas.length} cuotas ${fr.texto.toLowerCase()}es`} /> : null}
    </PantallaCalc>
  );
}
