import { router, type Href } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { View } from 'react-native';

import { borrarRegistro, cambiarFijado, guardarNota, restaurarRegistro, type Registro } from '../../db/historial';
import { calculadora } from '../../lib/catalogo';
import { fechaCorta } from '../../calc/fechas';
import { BotonDegradado, Campo, FilaDato, HojaApp, OpcionHoja, Separador, useDialogos } from '../ui';
import { compartirTexto, copiarTexto } from './copiar';

type Props = { registro: Registro | null; onCerrar: () => void; onCambio: () => void };

/** Detalle de un cálculo del historial: nota editable, volver a calcular, copiar, fijar y borrar con deshacer. */
export function HojaRegistro({ registro: r, onCerrar, onCambio }: Props) {
  const db = useSQLiteContext();
  const { toast } = useDialogos();
  const [nota, setNota] = useState('');
  const [previo, setPrevio] = useState<Registro | null>(null);
  if (r !== previo) {
    setPrevio(r);
    setNota(r?.nota ?? '');
  }
  const c = r ? calculadora(r.calculadora) : undefined;
  const texto = r ? `${r.titulo}\n${r.expresion} = ${r.resultado}${r.nota ? `\n${r.nota}` : ''}` : '';

  async function guardar() {
    if (!r) return;
    await guardarNota(db, r.id, nota);
    onCambio();
    onCerrar();
    toast({ texto: nota.trim() ? 'Nota guardada' : 'Nota quitada', icono: 'create' });
  }

  async function fijar() {
    if (!r) return;
    await cambiarFijado(db, r.id, !r.fijado);
    onCambio();
    toast({ texto: r.fijado ? 'Ya no está fijado' : 'Fijado: no se borra al limpiar', icono: 'pin' });
  }

  async function borrar() {
    if (!r) return;
    const quitado = await borrarRegistro(db, r.id);
    onCambio();
    toast({ texto: 'Cálculo borrado', icono: 'trash', accion: quitado ? { texto: 'Deshacer', onPress: () => void restaurarRegistro(db, quitado).then(onCambio) } : undefined });
  }

  function reabrir() {
    if (!r || !c) return;
    onCerrar();
    const ruta = c.ruta as string;
    if (r.datos) router.push({ pathname: ruta, params: { datos: r.datos } } as Href);
    else router.push(c.ruta);
  }

  return (
    <HojaApp visible={!!r} titulo={r?.titulo ?? ''} subtitulo={r ? `${c?.titulo ?? 'Cálculo'} · ${fechaCorta(r.creado_en)} ${r.creado_en.slice(11, 16)}` : undefined} onCerrar={onCerrar}>
      {r ? (
        <View className="gap-s pt-s">
          <FilaDato etiqueta="Operación" valor={r.expresion} />
          <FilaDato etiqueta="Resultado" valor={r.resultado} destacado separador={false} />
          <Campo etiqueta="Nota" icono="create-outline" placeholder="Agrega una nota" value={nota} onChangeText={setNota} maxLength={300} multiline />
          <BotonDegradado texto="Guardar nota" icono="checkmark" onPress={() => void guardar()} deshabilitado={nota === (r.nota ?? '')} />
          <OpcionHoja icono="refresh" texto={r.datos ? 'Volver a calcular' : `Abrir ${c?.titulo ?? 'la calculadora'}`} detalle={r.datos ? 'Con los mismos datos' : undefined} onPress={reabrir} />
          <Separador />
          <OpcionHoja icono="copy" texto="Copiar" onPress={() => void copiarTexto(texto).then(() => toast({ texto: 'Copiado', icono: 'copy' }))} />
          <Separador />
          <OpcionHoja icono="share-social" texto="Compartir" onPress={() => void compartirTexto(texto).then((x) => x === 'copiado' && toast({ texto: 'Copiado para compartir', icono: 'copy' }))} />
          <Separador />
          <OpcionHoja icono="pin" texto={r.fijado ? 'Quitar de fijados' : 'Fijar'} detalle="Lo fijado no se borra al limpiar" onPress={() => void fijar().then(onCerrar)} />
          <Separador />
          <OpcionHoja icono="trash" texto="Borrar" peligro onPress={() => void borrar().then(onCerrar)} />
        </View>
      ) : null}
    </HojaApp>
  );
}
