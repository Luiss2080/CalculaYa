import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Image } from 'react-native';

import { useSesion } from '../src/auth';
import { Text } from '../src/components/Texto';
import { Aparece, BotonDegradado, EncabezadoApp, FilaDato, Hoja, Pantalla, TituloSeccion, useDialogos } from '../src/components/ui';
import { compartirTexto, elegirArchivoTexto } from '../src/lib/archivos';
import { fechaCorta } from '../src/lib/fechas';
import { hoyISO } from '../src/lib/format';
import { guardarAjuste } from '../src/db/ajustes';
import { vaciarDatos } from '../src/db/reclamos';
import { crearRespaldo, leerRespaldo, restaurarRespaldo, resumenRespaldo } from '../src/lib/respaldo';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

/** Respaldo: guardar tu historial, notas, favoritos y tipos de cambio en un archivo y restaurarlos. */
export default function Respaldo() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { avisar, confirmar } = useDialogos();
  const [trabajando, setTrabajando] = useState<'exportar' | 'importar' | null>(null);

  async function exportar() {
    setTrabajando('exportar');
    try {
      const r = await crearRespaldo(db, usuario?.usuario ?? null);
      await compartirTexto(`calculaya-respaldo-${hoyISO()}.json`, JSON.stringify(r), 'application/json');
      await guardarAjuste(db, 'ultimo_respaldo', hoyISO());
      const n = resumenRespaldo(r);
      void avisar({ titulo: 'Respaldo listo', mensaje: `${n.calculos} cálculos, ${n.favoritos} favoritos y ${n.tasas} tipos de cambio. Guárdalo en tu correo o en la nube.`, tipo: 'exito' });
    } catch (e) {
      void avisar({ titulo: 'No se pudo crear el respaldo', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    } finally {
      setTrabajando(null);
    }
  }

  async function importar() {
    setTrabajando('importar');
    try {
      const archivo = await elegirArchivoTexto();
      if (!archivo) return;
      const r = leerRespaldo(archivo.texto);
      const n = resumenRespaldo(r);
      const ok = await confirmar({
        titulo: 'Restaurar el respaldo',
        mensaje: `Del ${fechaCorta(r.creado.slice(0, 10))}: ${n.calculos} cálculos (${n.notas} con nota), ${n.favoritos} favoritos y ${n.tasas} tipos de cambio. Reemplaza todos tus datos actuales y no se puede deshacer.`,
        icono: 'cloud-upload-outline',
        textoAceptar: 'Restaurar',
        peligro: true,
      });
      if (!ok) return;
      await restaurarRespaldo(db, r);
      await avisar({ titulo: 'Datos restaurados', tipo: 'exito' });
      router.replace('/');
    } catch (e) {
      void avisar({ titulo: 'No se pudo restaurar', mensaje: e instanceof Error ? e.message : 'Intenta de nuevo.', tipo: 'error' });
    } finally {
      setTrabajando(null);
    }
  }

  /** Privacidad: borra tus datos después de dos confirmaciones. */
  async function vaciar() {
    const primero = await confirmar({
      titulo: 'Borrar tus datos',
      mensaje: 'Se borran el historial con sus notas, los favoritos y los reclamos. Tus tipos de cambio y tu cuenta se quedan. Guarda un respaldo antes si lo puedes necesitar.',
      icono: 'trash-outline',
      textoAceptar: 'Continuar',
      peligro: true,
    });
    if (!primero) return;
    const segundo = await confirmar({ titulo: '¿Seguro?', mensaje: 'Esta acción no se puede deshacer.', icono: 'warning-outline', textoAceptar: 'Borrar todo', peligro: true });
    if (!segundo) return;
    try {
      await vaciarDatos(db);
      await avisar({ titulo: 'Datos borrados', mensaje: 'Tu historial quedó vacío en este teléfono.', tipo: 'exito' });
      router.replace('/');
    } catch {
      void avisar({ titulo: 'No se pudo vaciar', mensaje: 'Intenta de nuevo.', tipo: 'error' });
    }
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Respaldo de datos" subtitulo="Guarda o restaura un archivo" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/ajustes'))} />}>
      <Aparece>
        <Hoja relleno={espacios.xl} className="gap-m items-stretch">
          <Image source={imagenes.ilustraciones.respaldo} style={{ width: '100%', height: 150 }} resizeMode="contain" accessibilityIgnoresInvertColors />
          <Text className="text-gris text-[14px] leading-[20px] text-center">Tus datos viven solo en este teléfono. Guarda un respaldo de vez en cuando y antes de cambiar de teléfono.</Text>
          <BotonDegradado texto="Guardar respaldo" icono="cloud-download-outline" onPress={exportar} cargando={trabajando === 'exportar'} />
          <BotonDegradado texto="Restaurar desde archivo" icono="cloud-upload-outline" variante="contorno" onPress={importar} cargando={trabajando === 'importar'} />
        </Hoja>
      </Aparece>
      <Aparece indice={1}>
        <Hoja relleno={espacios.l}>
          <TituloSeccion titulo="Qué incluye" />
          <FilaDato etiqueta="Historial con nombres y notas" valor="Sí" />
          <FilaDato etiqueta="Cálculos fijados" valor="Sí" />
          <FilaDato etiqueta="Favoritos del inicio" valor="Sí" />
          <FilaDato etiqueta="Tus tipos de cambio" valor="Sí" />
          <FilaDato etiqueta="Reclamos y sugerencias" valor="Sí" />
          <FilaDato etiqueta="Usuarios y contraseñas" valor="No (quedan en el teléfono)" separador={false} />
        </Hoja>
      </Aparece>
      <Aparece indice={2}>
        <Hoja relleno={espacios.l} className="gap-m">
          <TituloSeccion titulo="Borrar datos" subtitulo="Si dejas de usar la app o la pasas a otra persona" />
          <BotonDegradado texto="Borrar tus datos" icono="trash-outline" variante="peligro" onPress={vaciar} />
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}
