import { View } from 'react-native';

import { CampoNum } from '../src/components/calc/CampoNum';
import { calcular } from '../src/components/calc/calcular';
import { Columnas } from '../src/components/calc/Columnas';
import { Desglose } from '../src/components/calc/Desglose';
import { PantallaCalc } from '../src/components/calc/PantallaCalc';
import { AccionResultado, TarjetaResultado } from '../src/components/calc/TarjetaResultado';
import { useDatos } from '../src/components/calc/useDatos';
import { Text } from '../src/components/Texto';
import { BarrasDobles, Chips, Hoja, Leyenda, TituloSeccion, useDialogos } from '../src/components/ui';
import { anosParaDuplicar, depositoParaMeta, proyectar, type Capitalizacion } from '../src/calc/ahorro';
import { compartirPdf } from '../src/lib/archivos';
import { htmlAhorro } from '../src/lib/documentos';
import { ahoraLocal } from '../src/lib/format';
import { colores } from '../src/theme';
import { useNumeros } from '../src/ui/numeros';

const CAPS: { valor: Capitalizacion; texto: string; periodo: string }[] = [
  { valor: 'mensual', texto: 'Mensual', periodo: 'al mes' },
  { valor: 'trimestral', texto: 'Trimestral', periodo: 'al trimestre' },
  { valor: 'anual', texto: 'Anual', periodo: 'al año' },
];

/** Ahorro con interés compuesto: proyección año por año, gráfico, meta de ahorro y PDF. */
export default function Ahorro() {
  const n = useNumeros();
  const { avisar } = useDialogos();
  const [d, cambiar] = useDatos({ inicial: '0', deposito: '', tasa: '', anos: '', capitalizacion: 'mensual', meta: '' });
  const cap = CAPS.find((c) => c.valor === d.capitalizacion) ?? CAPS[0];

  const r = calcular([d.inicial || '0', d.deposito, d.tasa, d.anos], (inicial, deposito, tasa, anos) => {
    if (!anos.isInteger()) throw new Error('Los años son un número entero');
    return proyectar({ inicial, deposito, tasaAnual: tasa, anos: anos.toNumber(), capitalizacion: cap.valor });
  });
  const p = r.datos;
  const meta = calcular([d.meta, d.inicial || '0', d.tasa, d.anos], (m, i, t, a) => depositoParaMeta(m, i, t, a.toNumber(), cap.valor)).datos;
  const doble = calcular([d.tasa], (t) => anosParaDuplicar(t)).datos;
  const valor = p ? n.bs(p.final) : null;
  const paso = p ? Math.max(1, Math.ceil(p.filas.length / 10)) : 1;
  const barras = (p?.filas ?? []).filter((f, i, l) => (i + 1) % paso === 0 || i === l.length - 1);

  async function pdf() {
    if (!p) return;
    try {
      const resumen = [
        { etiqueta: 'Ahorro final', valor: n.bs(p.final) },
        { etiqueta: 'Tú aportas', valor: n.bs(p.aportado) },
        { etiqueta: 'Intereses ganados', valor: n.bs(p.interes) },
        { etiqueta: 'Tasa anual', valor: `${d.tasa} %` },
        { etiqueta: 'Plazo', valor: `${d.anos} años` },
        { etiqueta: 'Capitalización', valor: cap.texto },
      ];
      await compartirPdf(htmlAhorro('Proyección de ahorro', resumen, p.filas, ahoraLocal().slice(0, 16)), 'Proyección de ahorro');
    } catch (e) {
      void avisar({ titulo: 'No se pudo crear el PDF', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    }
  }

  return (
    <PantallaCalc clave="ahorro">
      <Hoja className="gap-l">
        <TituloSeccion titulo="Tu plan de ahorro" subtitulo="Los depósitos se hacen al final de cada periodo" />
        <Columnas>
          <CampoNum etiqueta="Ahorro inicial" icono="wallet-outline" placeholder="Ej.: 1.000" sufijo="Bs" value={d.inicial} onChangeText={(t) => cambiar('inicial', t)} />
          <CampoNum etiqueta={`Depósito ${cap.periodo}`} icono="add-circle-outline" placeholder="Ej.: 300" sufijo="Bs" value={d.deposito} onChangeText={(t) => cambiar('deposito', t)} />
        </Columnas>
        <Columnas>
          <CampoNum etiqueta="Tasa anual" icono="trending-up-outline" placeholder="Ej.: 4" sufijo="%" value={d.tasa} onChangeText={(t) => cambiar('tasa', t)} />
          <CampoNum etiqueta="Plazo" icono="calendar-outline" placeholder="Ej.: 2" sufijo="años" value={d.anos} onChangeText={(t) => cambiar('anos', t)} />
        </Columnas>
        <Chips<Capitalizacion> etiqueta="Capitalización y depósitos" valor={cap.valor} onCambiar={(v) => cambiar('capitalizacion', v)} opciones={CAPS.map(({ valor: v, texto }) => ({ valor: v, texto }))} />
      </Hoja>

      <TarjetaResultado
        etiqueta={`Tendrás en ${d.anos || '…'} ${d.anos === '1' ? 'año' : 'años'}`}
        valor={valor}
        error={r.error}
        detalle={p ? `Aportas ${n.bs(p.aportado)} y ganas ${n.bs(p.interes)} de intereses` : undefined}
        registro={() => (valor ? { calculadora: 'ahorro', titulo: 'Plan de ahorro', expresion: `Bs ${d.deposito} ${cap.periodo} al ${d.tasa} % por ${d.anos} años`, resultado: valor, datos: d } : null)}
        extra={p ? <AccionResultado icono="document-text-outline" texto="PDF" onPress={() => void pdf()} /> : null}
      />

      {p ? (
        <Hoja className="gap-m">
          <TituloSeccion titulo="Cómo crece" subtitulo="Lo que aportas y los intereses acumulados" />
          <BarrasDobles datos={barras.map((f) => ({ etiqueta: `${f.ano}`, a: f.aportado.toNumber(), b: f.interes.toNumber(), resaltada: f.ano === p.filas.length }))} colorA={colores.azul} describir={(b) => `Año ${b.etiqueta}: aportado ${n.bs(b.a)}, intereses ${n.bs(b.b)}`} />
          <View className="flex-row flex-wrap justify-center gap-l">
            <Leyenda color={colores.azul} texto="Aportado" />
            <Leyenda color={colores.primario} texto="Intereses" />
          </View>
        </Hoja>
      ) : null}

      <Hoja className="gap-l">
        <TituloSeccion titulo="Llegar a una meta" subtitulo="Con la misma tasa, plazo y ahorro inicial" />
        <CampoNum etiqueta="Tu meta" icono="flag-outline" placeholder="Ej.: 10.000" sufijo="Bs" value={d.meta} onChangeText={(t) => cambiar('meta', t)} />
        {meta ? <Text className="font-extra text-[20px] text-acento">Deposita {n.bs(meta)} {cap.periodo}</Text> : <Text className="text-[13.5px] text-gris">Completa la tasa, el plazo y tu meta.</Text>}
        {doble ? <Text className="text-[13.5px] text-gris">Al {d.tasa} % tu dinero se duplica en unos {n.miles(doble.exacto, 1)} años (regla del 72: {n.miles(doble.regla72, 1)}).</Text> : null}
      </Hoja>

      <Desglose titulo="Año por año" filas={(p?.filas ?? []).map((f) => ({ etiqueta: `Año ${f.ano}`, valor: `${n.bs(f.saldo)} · +${n.bs(f.interes)}` }))} />
    </PantallaCalc>
  );
}
