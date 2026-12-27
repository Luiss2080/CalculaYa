/** Archivos según la plataforma: comprobantes y reportes en PDF, CSV y respaldos. */
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

const enWeb = Platform.OS === 'web';

/** Descarga (web) o comparte (teléfono) un archivo de texto: CSV del reporte o respaldo JSON. */
export async function compartirTexto(nombre: string, contenido: string, tipo: string): Promise<void> {
  if (enWeb) {
    const url = URL.createObjectURL(new Blob([contenido], { type: `${tipo};charset=utf-8` }));
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = nombre;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    return;
  }
  const archivo = new File(Paths.cache, nombre);
  if (archivo.exists) archivo.delete();
  archivo.create();
  await archivo.write(contenido);
  if (!(await Sharing.isAvailableAsync())) throw new Error('Compartir no está disponible en este teléfono');
  await Sharing.shareAsync(archivo.uri, { mimeType: tipo, dialogTitle: nombre });
}

/** PDF desde HTML: en el teléfono se genera el archivo y se comparte; en el navegador se abre la impresión (Guardar como PDF). */
export async function compartirPdf(html: string, titulo: string): Promise<void> {
  if (enWeb) {
    await Print.printAsync({ html });
    return;
  }
  const { uri } = await Print.printToFileAsync({ html });
  if (!(await Sharing.isAvailableAsync())) throw new Error('Compartir no está disponible en este teléfono');
  await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: titulo });
}

/** Abre el selector y devuelve el texto del archivo elegido (null si se canceló). */
export async function elegirArchivoTexto(): Promise<{ nombre: string; texto: string } | null> {
  const r = await DocumentPicker.getDocumentAsync({ type: ['application/json', 'text/plain', '*/*'], copyToCacheDirectory: true, multiple: false });
  if (r.canceled || !r.assets?.length) return null;
  const a = r.assets[0];
  const texto = enWeb && a.file ? await a.file.text() : await new File(a.uri).text();
  return { nombre: a.name, texto };
}
