/** Copiar y compartir el texto de un resultado. */
import * as Clipboard from 'expo-clipboard';
import { Platform, Share } from 'react-native';

export async function copiarTexto(texto: string): Promise<void> {
  await Clipboard.setStringAsync(texto);
}

/** Abre el menú de compartir del teléfono; en el navegador, el de la página (o copia si no hay). */
export async function compartirTexto(texto: string): Promise<'compartido' | 'copiado'> {
  if (Platform.OS === 'web' && !(typeof navigator !== 'undefined' && 'share' in navigator)) {
    await copiarTexto(texto);
    return 'copiado';
  }
  await Share.share({ message: texto });
  return 'compartido';
}
