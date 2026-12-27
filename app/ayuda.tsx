import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Acordeon, Aparece, Aviso, BotonDegradado, Buscador, EncabezadoApp, Hoja, IconoMarca, Pantalla, Separador } from '../src/components/ui';
import { AYUDA, buscarAyuda } from '../src/lib/ayuda';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

/** Ayuda: preguntas frecuentes en acordeón con buscador y acceso a reclamos y sugerencias. */
export default function Ayuda() {
  const { esTablet } = useDiseno();
  const [texto, setTexto] = useState('');
  const [abierta, setAbierta] = useState<string | null>(`${AYUDA[0].clave}-0`);
  const temas = useMemo(() => buscarAyuda(texto), [texto]);

  const encabezado = <EncabezadoApp titulo="Ayuda" subtitulo="Preguntas frecuentes" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/ajustes'))} />;

  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Buscador valor={texto} onCambiar={setTexto} placeholder="Buscar en la ayuda" />
      </Aparece>

      {temas.length === 0 ? (
        <Aviso
          titulo="No encontramos esa pregunta"
          mensaje="Prueba con otra palabra o cuéntanos tu duda en Reclamos y sugerencias."
          imagen={imagenes.vacios.ayuda}
          accion="Escribir una sugerencia"
          iconoAccion="chatbox-ellipses"
          onAccion={() => router.push('/reclamos')}
        />
      ) : (
        <View className={esTablet ? 'flex-row flex-wrap gap-l' : 'gap-l'}>
          {temas.map((t, ti) => (
            <Aparece key={t.clave} indice={ti + 1} className={esTablet ? 'w-[48.5%]' : undefined}>
              <Hoja relleno={espacios.l}>
                <View className="mb-xs flex-row items-center gap-m">
                  <IconoMarca icono={t.icono} tamano={40} />
                  <Text className="font-extra text-[17px] text-tinta">{t.titulo}</Text>
                </View>
                {t.preguntas.map((p, i) => {
                  const clave = `${t.clave}-${i}`;
                  return (
                    <View key={clave}>
                      {i > 0 ? <View className="h-px bg-linea" /> : null}
                      <Acordeon pregunta={p.pregunta} respuesta={p.respuesta} abierto={abierta === clave || !!texto.trim()} onAlternar={() => setAbierta(abierta === clave ? null : clave)} />
                    </View>
                  );
                })}
              </Hoja>
            </Aparece>
          ))}
        </View>
      )}

      <Aparece indice={temas.length + 1}>
        <Hoja relleno={espacios.xl} curva className="gap-m">
          <View className="flex-row items-center gap-m">
            <IconoMarca icono="chatbox-ellipses" tamano={48} variante="oscuro" />
            <View className="flex-1">
              <Text className="font-extra text-[17px] text-tinta">¿Algo no funciona?</Text>
              <Text className="text-[13.5px] text-gris">Anota el problema o tu idea y sigue su estado.</Text>
            </View>
          </View>
          <Separador />
          <BotonDegradado texto="Reclamos y sugerencias" icono="create" onPress={() => router.push('/reclamos')} />
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}
