import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { FilaRegistro } from '../src/components/calc/FilaRegistro';
import { HojaRegistro } from '../src/components/calc/HojaRegistro';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonRedondo, Buscador, Cargando, Chips, EncabezadoApp, FilaDeslizable, Hoja, Pantalla, Separador, useDialogos, VerMas } from '../src/components/ui';
import { hoyISO } from '../src/calc/fechas';
import { borrarRegistro, cambiarFijado, contarHistorial, listarHistorial, restaurarRegistro, type Filtro, type Registro } from '../src/db/historial';
import { CALCULADORAS, calculadora, type ClaveCalc } from '../src/lib/catalogo';
import { tituloDia } from '../src/lib/fechas';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';

const TANDA = 40;
type Vista = 'todos' | 'fijados' | ClaveCalc;

/** Historial: buscador, filtros por calculadora y fijados, agrupado por día, con deslizar y deshacer. */
export default function Historial() {
  const db = useSQLiteContext();
  const pal = usePaleta();
  const { toast } = useDialogos();
  const { calc } = useLocalSearchParams<{ calc?: string }>();
  const [vista, setVista] = useState<Vista>(calc && calculadora(calc) ? (calc as ClaveCalc) : 'todos');
  const [texto, setTexto] = useState('');
  const [lista, setLista] = useState<Registro[] | null>(null);
  const [conteo, setConteo] = useState<Record<string, number>>({});
  const [limite, setLimite] = useState(TANDA);
  const [abierto, setAbierto] = useState<Registro | null>(null);
  const [refrescando, setRefrescando] = useState(false);

  const cargar = useCallback(async () => {
    const filtro: Filtro = { calculadora: vista === 'todos' ? null : vista, texto, limite: limite + 1 };
    const [l, c] = await Promise.all([listarHistorial(db, filtro), contarHistorial(db)]);
    setLista(l);
    setConteo(c);
  }, [db, vista, texto, limite]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  async function fijar(r: Registro) {
    await cambiarFijado(db, r.id, !r.fijado);
    await cargar();
  }

  async function borrar(r: Registro) {
    const quitado = await borrarRegistro(db, r.id);
    await cargar();
    toast({ texto: 'Cálculo borrado', icono: 'trash', accion: quitado ? { texto: 'Deshacer', onPress: () => void restaurarRegistro(db, quitado).then(cargar) } : undefined });
  }

  const visibles = (lista ?? []).slice(0, limite);
  const hoy = hoyISO();
  const grupos: { dia: string; filas: Registro[] }[] = [];
  for (const r of visibles) {
    const dia = r.creado_en.slice(0, 10);
    if (grupos[grupos.length - 1]?.dia !== dia) grupos.push({ dia, filas: [] });
    grupos[grupos.length - 1].filas.push(r);
  }
  const usadas = CALCULADORAS.filter((c) => conteo[c.clave]);

  const encabezado = (
    <EncabezadoApp
      titulo="Historial"
      subtitulo={conteo.total ? `${conteo.total} ${conteo.total === 1 ? 'cálculo guardado' : 'cálculos guardados'}` : 'Tus cálculos guardados'}
      acciones={<BotonRedondo icono="stats-chart" etiqueta="Tu uso" onPress={() => router.push('/estadisticas')} />}
    />
  );

  return (
    <Pantalla
      encabezado={encabezado}
      barra="historial"
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={async () => (setRefrescando(true), await cargar(), setRefrescando(false))} tintColor={pal.acento} />}
    >
      <Aparece>
        <Hoja relleno={12} className="gap-m">
          <Buscador valor={texto} onCambiar={(t) => (setTexto(t), setLimite(TANDA))} placeholder="Buscar por nombre, operación o nota" />
          <Chips<Vista>
            etiqueta="Filtrar el historial"
            deslizable
            valor={vista}
            onCambiar={(v) => (setVista(v), setLimite(TANDA))}
            opciones={[
              { valor: 'todos', texto: 'Todos', contador: conteo.total },
              { valor: 'fijados', texto: 'Fijados', icono: 'pin-outline', contador: conteo.fijados },
              ...usadas.map((c) => ({ valor: c.clave, texto: c.titulo, contador: conteo[c.clave] })),
            ]}
          />
        </Hoja>
      </Aparece>

      {!lista ? (
        <Cargando filas={5} />
      ) : visibles.length === 0 ? (
        <Aparece indice={1}>
          <Aviso
            titulo={texto ? 'No encontramos ese cálculo' : vista === 'fijados' ? 'No tienes cálculos fijados' : 'Tu historial está vacío'}
            mensaje={texto ? 'Prueba con otra palabra o quita los filtros.' : 'Cada resultado de la calculadora se guarda aquí, y en las demás calculadoras puedes tocar «Guardar» para ponerle nombre y nota.'}
            imagen={texto ? imagenes.vacios.busqueda : imagenes.vacios.historial}
            accion={texto ? undefined : 'Abrir la calculadora'}
            iconoAccion="calculator"
            onAccion={() => router.push('/basica')}
          />
        </Aparece>
      ) : (
        grupos.map((g, gi) => (
          <Aparece key={g.dia} indice={gi + 1}>
            <Text className="mb-s ml-s font-extra text-[13px] tracking-[0.3px] text-gris">{tituloDia(g.dia, hoy)}</Text>
            <Hoja relleno={0} className="overflow-hidden">
              {g.filas.map((r, i) => (
                <View key={r.id}>
                  {i > 0 ? <Separador /> : null}
                  <FilaDeslizable
                    acciones={[
                      { texto: r.fijado ? 'Soltar' : 'Fijar', icono: 'pin', color: pal.aviso, onPress: () => void fijar(r) },
                      { texto: 'Borrar', icono: 'trash', color: pal.peligro, onPress: () => void borrar(r) },
                    ]}
                  >
                    <FilaRegistro r={r} onPress={() => setAbierto(r)} onMenu={() => setAbierto(r)} />
                  </FilaDeslizable>
                </View>
              ))}
            </Hoja>
          </Aparece>
        ))
      )}
      <VerMas restan={(lista?.length ?? 0) > limite ? TANDA : 0} tanda={TANDA} nombre={['cálculo', 'cálculos']} onPress={() => setLimite((l) => l + TANDA)} />
      {visibles.length ? <Text className="text-center text-[12.5px] text-gris">Desliza un cálculo a la izquierda para fijarlo o borrarlo.</Text> : null}
      <HojaRegistro registro={abierto} onCerrar={() => setAbierto(null)} onCambio={() => void cargar()} />
    </Pantalla>
  );
}
