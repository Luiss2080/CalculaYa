import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { TarjetaCalc } from '../src/components/calc/TarjetaCalc';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, Buscador, Chips, EncabezadoApp, Hoja, Pantalla, TituloSeccion, useDialogos } from '../src/components/ui';
import { alternarFavorito, listarFavoritos } from '../src/db/favoritos';
import { buscarCalculadoras, CALCULADORAS, GRUPOS, type ClaveCalc, type Grupo } from '../src/lib/catalogo';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';

/** Todas las calculadoras: buscador, filtro por grupo y estrella para elegir las favoritas del inicio. */
export default function Calculadoras() {
  const db = useSQLiteContext();
  const { toast } = useDialogos();
  const { esTablet } = useDiseno();
  const [texto, setTexto] = useState('');
  const [grupo, setGrupo] = useState<Grupo | 'todas'>('todas');
  const [favoritos, setFavoritos] = useState<ClaveCalc[]>([]);

  useFocusEffect(
    useCallback(() => {
      void listarFavoritos(db).then(setFavoritos);
    }, [db]),
  );

  async function estrella(clave: ClaveCalc, titulo: string) {
    const ahora = await alternarFavorito(db, clave);
    setFavoritos(await listarFavoritos(db));
    toast({ texto: ahora ? `${titulo} está en tus favoritas` : `${titulo} salió de favoritas`, icono: 'star' });
  }

  const lista = buscarCalculadoras(texto).filter((c) => grupo === 'todas' || c.grupo === grupo);
  const secciones = GRUPOS.map((g) => ({ ...g, calcs: lista.filter((c) => c.grupo === g.clave) })).filter((g) => g.calcs.length);

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Calculadoras" subtitulo={`${CALCULADORAS.length} herramientas para tus cuentas del día`} />} barra="calculadoras">
      <Aparece>
        <Hoja relleno={12} className="gap-m">
          <Buscador valor={texto} onCambiar={setTexto} placeholder="Buscar: IVA, cuota, dólar, metros…" />
          <Chips<Grupo | 'todas'> etiqueta="Grupos" deslizable valor={grupo} onCambiar={setGrupo} opciones={[{ valor: 'todas', texto: 'Todas' }, ...GRUPOS.map((g) => ({ valor: g.clave, texto: g.titulo }))]} />
        </Hoja>
      </Aparece>
      {secciones.length === 0 ? (
        <Aviso titulo="No encontramos esa calculadora" mensaje="Prueba con otra palabra, como «interés», «descuento» o «kilos»." imagen={imagenes.vacios.busqueda} />
      ) : (
        secciones.map((s, i) => (
          <Aparece key={s.clave} indice={i + 1}>
            <View className="gap-m">
              <TituloSeccion titulo={s.titulo} />
              <View className={esTablet ? 'flex-row flex-wrap gap-m' : 'gap-m'}>
                {s.calcs.map((c) => (
                  <View key={c.clave} className={esTablet ? 'w-[48.8%]' : ''}>
                    <TarjetaCalc calc={c} favorito={favoritos.includes(c.clave)} onFavorito={() => void estrella(c.clave, c.titulo)} />
                  </View>
                ))}
              </View>
            </View>
          </Aparece>
        ))
      )}
      <Text className="text-center text-[12.5px] text-gris">Toca la estrella para poner una calculadora en tu inicio.</Text>
    </Pantalla>
  );
}
