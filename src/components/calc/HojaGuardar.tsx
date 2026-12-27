import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { View } from 'react-native';

import { guardarRegistro, type NuevoRegistro } from '../../db/historial';
import { BotonDegradado, Campo, HojaApp, useDialogos } from '../ui';

type Props = { registro: NuevoRegistro | null; onCerrar: () => void };

/** Hoja para guardar un cálculo en el historial con un nombre y una nota. */
export function HojaGuardar({ registro, onCerrar }: Props) {
  const db = useSQLiteContext();
  const { toast } = useDialogos();
  const [titulo, setTitulo] = useState('');
  const [nota, setNota] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [previo, setPrevio] = useState<NuevoRegistro | null>(null);
  // Al abrir con otro cálculo se propone su título y se limpia la nota.
  if (registro !== previo) {
    setPrevio(registro);
    setTitulo(registro?.titulo ?? '');
    setNota('');
    setError(null);
  }

  async function guardar() {
    if (!registro) return;
    if (!titulo.trim()) return setError('Ponle un nombre para encontrarlo después');
    await guardarRegistro(db, { ...registro, titulo, nota });
    onCerrar();
    toast({ texto: 'Guardado en tu historial', icono: 'bookmark' });
  }

  return (
    <HojaApp visible={!!registro} titulo="Guardar en el historial" subtitulo={registro ? `${registro.expresion} = ${registro.resultado}` : undefined} onCerrar={onCerrar}>
      <View className="gap-l pt-l">
        <Campo etiqueta="Nombre" icono="bookmark-outline" placeholder="Ej.: Compras del mes" value={titulo} onChangeText={setTitulo} error={error} maxLength={80} />
        <Campo etiqueta="Nota (opcional)" icono="create-outline" placeholder="Algo para recordar" value={nota} onChangeText={setNota} maxLength={300} multiline />
        <BotonDegradado texto="Guardar" icono="bookmark-outline" onPress={() => void guardar()} />
      </View>
    </HojaApp>
  );
}
