import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Share, View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, Hoja, Insignia, Pantalla, Pulsa, TituloSeccion, useDialogos } from '../src/components/ui';
import { borrarReclamo, cambiarEstadoReclamo, crearReclamo, listarReclamos, type EstadoReclamo, type Reclamo } from '../src/db/reclamos';
import { fechaAmigable } from '../src/lib/fechas';
import { hoyISO } from '../src/lib/format';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';
import { usePaleta } from '../src/ui/paleta';

const TEMAS = ['Algo no funciona', 'Una idea', 'Una duda', 'Otro'] as const;
const ESTADO: Record<EstadoReclamo, { texto: string; tono: 'marca' | 'deuda' | 'exito'; icono: keyof typeof Ionicons.glyphMap }> = {
  abierto: { texto: 'Abierto', tono: 'deuda', icono: 'ellipse' },
  en_revision: { texto: 'En revisión', tono: 'marca', icono: 'time' },
  resuelto: { texto: 'Resuelto', tono: 'exito', icono: 'checkmark' },
};
const PASOS: EstadoReclamo[] = ['abierto', 'en_revision', 'resuelto'];

/** Reclamos y sugerencias: se anotan en el teléfono, se comparten y se sigue su estado. */
export default function Reclamos() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { confirmar, opciones, toast, avisar } = useDialogos();
  const { esTablet } = useDiseno();
  const [lista, setLista] = useState<Reclamo[] | null>(null);
  const [tema, setTema] = useState<(typeof TEMAS)[number]>('Algo no funciona');
  const [detalle, setDetalle] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [filtro, setFiltro] = useState<'todos' | EstadoReclamo>('todos');
  const hoy = hoyISO();

  const cargar = useCallback(async () => setLista(await listarReclamos(db)), [db]);
  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  async function guardar() {
    const t = detalle.trim();
    if (t.length < 10) return setError(t ? 'Cuéntanos un poco más (al menos 10 caracteres)' : 'Completa este campo');
    if (t.length > 600) return setError('Usa como máximo 600 caracteres');
    setError(null);
    setGuardando(true);
    try {
      await crearReclamo(db, { tema, detalle: t });
      setDetalle('');
      await cargar();
      toast({ texto: 'Quedó anotado. Puedes compartirlo desde la lista.', icono: 'checkmark-circle' });
    } catch {
      void avisar({ titulo: 'No se pudo guardar. Intenta de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  async function cambiar(r: Reclamo, estado: EstadoReclamo) {
    const anterior = r.estado;
    await cambiarEstadoReclamo(db, r.id, estado);
    await cargar();
    toast({ texto: `Marcado como «${ESTADO[estado].texto}»`, icono: ESTADO[estado].icono, accion: { texto: 'Deshacer', onPress: () => void cambiarEstadoReclamo(db, r.id, anterior).then(cargar) } });
  }

  async function borrar(r: Reclamo) {
    if (!(await confirmar({ titulo: '¿Borrar este reclamo?', mensaje: 'Esta acción no se puede deshacer.', icono: 'trash-outline', textoAceptar: 'Borrar', peligro: true }))) return;
    await borrarReclamo(db, r.id);
    await cargar();
    toast({ texto: 'Reclamo borrado', icono: 'trash' });
  }

  function compartir(r: Reclamo) {
    void Share.share({ message: `CalculaYa · ${r.tema}\n${r.detalle}\nEstado: ${ESTADO[r.estado].texto} (desde el ${fechaAmigable(r.actualizado_en.slice(0, 10))})` }).catch(() => undefined);
  }

  function menu(r: Reclamo) {
    opciones(r.tema, [
      ...PASOS.filter((e) => e !== r.estado).map((e) => ({ icono: ESTADO[e].icono, texto: `Marcar como «${ESTADO[e].texto}»`, onPress: () => void cambiar(r, e) })),
      { icono: 'share-social', texto: 'Compartir', detalle: 'Por WhatsApp, correo u otra app', onPress: () => compartir(r) },
      { icono: 'trash', texto: 'Borrar', peligro: true, onPress: () => void borrar(r) },
    ]);
  }

  const visibles = (lista ?? []).filter((r) => filtro === 'todos' || r.estado === filtro);
  const encabezado = <EncabezadoApp titulo="Reclamos y sugerencias" subtitulo="Anota y sigue cada caso" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/ajustes'))} />;

  const formulario = (
    <Hoja relleno={espacios.xl} className="gap-l" curva>
      <TituloSeccion titulo="Nuevo" subtitulo="Queda guardado en este teléfono" />
      <Chips etiqueta="Tema" valor={tema} onCambiar={setTema} opciones={TEMAS.map((t) => ({ valor: t, texto: t }))} />
      <Campo
        etiqueta="Cuéntanos qué pasó"
        icono="chatbox-ellipses"
        placeholder="Por ejemplo: al compartir el PDF no se abre WhatsApp"
        value={detalle}
        onChangeText={setDetalle}
        error={error}
        multiline
        ayuda={`${detalle.trim().length} de 600`}
      />
      <BotonDegradado texto="Guardar" icono="checkmark" onPress={() => void guardar()} cargando={guardando} />
    </Hoja>
  );

  const listado = (
    <View className="gap-m">
      <Chips<'todos' | EstadoReclamo>
        etiqueta="Filtrar por estado"
        deslizable
        valor={filtro}
        onCambiar={setFiltro}
        opciones={[
          { valor: 'todos', texto: 'Todos', contador: lista?.length },
          ...PASOS.map((e) => ({ valor: e, texto: ESTADO[e].texto, contador: (lista ?? []).filter((r) => r.estado === e).length })),
        ]}
      />
      {!lista ? (
        <Cargando filas={3} />
      ) : visibles.length === 0 ? (
        <Aviso titulo="Sin reclamos" mensaje="Cuando anotes un problema o una idea, aquí ves su estado." imagen={imagenes.vacios.ayuda} />
      ) : (
        visibles.map((r, i) => (
          <Aparece key={r.id} indice={i}>
            <Pulsa onPress={() => menu(r)} accessibilityLabel={`${r.tema}, ${ESTADO[r.estado].texto}. ${r.detalle}`}>
              <Hoja className="gap-s">
                <View className="flex-row items-center gap-s">
                  <Text className="flex-1 font-extra text-[15.5px] text-tinta">{r.tema}</Text>
                  <Insignia texto={ESTADO[r.estado].texto} tono={ESTADO[r.estado].tono} icono={ESTADO[r.estado].icono} />
                </View>
                <Text className="text-[14px] leading-[20px] text-gris" numberOfLines={3}>
                  {r.detalle}
                </Text>
                <Seguimiento estado={r.estado} />
                <View className="flex-row items-center justify-between">
                  <Text className="text-[12px] text-gris">
                    Creado {fechaAmigable(r.creado_en.slice(0, 10), hoy)} · actualizado {fechaAmigable(r.actualizado_en.slice(0, 10), hoy)}
                  </Text>
                  <Ionicons name="ellipsis-horizontal" size={18} color={pal.gris} />
                </View>
              </Hoja>
            </Pulsa>
          </Aparece>
        ))
      )}
    </View>
  );

  return (
    <Pantalla encabezado={encabezado}>
      {esTablet ? (
        <View className="flex-row items-start gap-l">
          <View className="flex-1">{formulario}</View>
          <View className="flex-1">{listado}</View>
        </View>
      ) : (
        <>
          <Aparece>{formulario}</Aparece>
          <Aparece indice={1}>{listado}</Aparece>
        </>
      )}
    </Pantalla>
  );
}

/** Línea de seguimiento: abierto, en revisión y resuelto. */
function Seguimiento({ estado }: { estado: EstadoReclamo }) {
  const actual = PASOS.indexOf(estado);
  return (
    <View className="flex-row items-center py-xs" accessibilityElementsHidden>
      {PASOS.map((p, i) => (
        <View key={p} className={`flex-row items-center ${i < PASOS.length - 1 ? 'flex-1' : ''}`}>
          <View className={`h-[22px] w-[22px] items-center justify-center rounded-pildora ${i <= actual ? 'bg-marca-secundario' : 'bg-linea'}`}>
            {i <= actual ? <Ionicons name="checkmark" size={13} color="#FFFFFF" /> : null}
          </View>
          <Text className={`ml-[6px] text-[12px] ${i <= actual ? 'font-extra text-acento' : 'text-gris'}`}>{ESTADO[p].texto}</Text>
          {i < PASOS.length - 1 ? <View className={`mx-s h-[2px] flex-1 rounded-pildora ${i < actual ? 'bg-marca-secundario' : 'bg-linea'}`} /> : null}
        </View>
      ))}
    </View>
  );
}
