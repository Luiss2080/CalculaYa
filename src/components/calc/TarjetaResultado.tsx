import { Ionicons } from '@expo/vector-icons';
import { useState, type ReactNode } from 'react';
import { View } from 'react-native';

import type { NuevoRegistro } from '../../db/historial';
import { colores } from '../../theme';
import { degradados } from '../../ui/tokens';
import { Text } from '../Texto';
import { Aparece, FondoDegradado, Pulsa, useDialogos } from '../ui';
import { compartirTexto, copiarTexto } from './copiar';
import { HojaGuardar } from './HojaGuardar';

type Props = {
  etiqueta: string;
  /** Resultado principal; null si todavía no hay datos completos. */
  valor: string | null;
  /** Texto bajo el resultado (por ejemplo «IVA incluido»). */
  detalle?: string;
  /** Mensaje si el cálculo no se puede hacer. */
  error?: string | null;
  /** Qué se guarda en el historial al tocar «Guardar». */
  registro?: () => NuevoRegistro | null;
  /** Acciones extra (por ejemplo «PDF»). */
  extra?: ReactNode;
  /** Texto que se copia o comparte; por defecto «etiqueta: valor». */
  textoCompartir?: string;
};

function Accion({ icono, texto, onPress }: { icono: keyof typeof Ionicons.glyphMap; texto: string; onPress: () => void }) {
  return (
    <Pulsa accessibilityLabel={texto} onPress={onPress} className="min-h-[44px] flex-row items-center gap-[6px] rounded-pildora bg-white/20 px-m py-s">
      <Ionicons name={icono} size={16} color={colores.blanco} />
      <Text className="font-extra text-[13px] text-white">{texto}</Text>
    </Pulsa>
  );
}

/** Resultado destacado en degradado de marca, con guardar, copiar y compartir. */
export function TarjetaResultado({ etiqueta, valor, detalle, error, registro, extra, textoCompartir }: Props) {
  const { toast } = useDialogos();
  const [aGuardar, setAGuardar] = useState<NuevoRegistro | null>(null);
  const texto = textoCompartir ?? `${etiqueta}: ${valor ?? ''}`;

  return (
    <View className="overflow-hidden rounded-tarjeta p-xl shadow-boton" accessibilityLiveRegion="polite">
      <FondoDegradado colores={error ? degradados.deuda : degradados.boton} radio={24} />
      <Text className="font-negrita text-[13.5px] text-white/90">{error ? 'No se puede calcular' : etiqueta}</Text>
      <Aparece key={error ?? valor ?? '-'}>
        <Text className={`mt-xs font-extra text-white ${error ? 'text-[18px]' : 'text-[32px]'}`} adjustsFontSizeToFit numberOfLines={error ? 3 : 1} selectable>
          {error ?? valor ?? '—'}
        </Text>
      </Aparece>
      {detalle && !error ? <Text className="mt-xs text-[13.5px] text-white/90">{detalle}</Text> : null}
      {valor && !error ? (
        <View className="mt-l flex-row flex-wrap gap-s">
          {registro ? <Accion icono="bookmark-outline" texto="Guardar" onPress={() => setAGuardar(registro())} /> : null}
          <Accion
            icono="copy-outline"
            texto="Copiar"
            onPress={() =>
              void copiarTexto(texto)
                .then(() => toast({ texto: 'Copiado', icono: 'copy' }))
                .catch(() => toast({ texto: 'No se pudo copiar', icono: 'alert-circle' }))
            }
          />
          <Accion icono="share-social-outline" texto="Compartir" onPress={() => void compartirTexto(texto).then((r) => r === 'copiado' && toast({ texto: 'Copiado para compartir', icono: 'copy' })).catch(() => undefined)} />
          {extra}
        </View>
      ) : null}
      <HojaGuardar registro={aGuardar} onCerrar={() => setAGuardar(null)} />
    </View>
  );
}

export { Accion as AccionResultado };
