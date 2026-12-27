import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { colores } from '../../theme';
import { usePaleta } from '../../ui/paleta';
import { Text } from '../Texto';

const CLAROS = {
  marca: { fondo: colores.suave, borde: colores.claro, texto: colores.secundario },
  exito: { fondo: '#DCFCE7', borde: '#BBF7D0', texto: '#15803D' },
  peligro: { fondo: '#FEE2E2', borde: '#FECACA', texto: '#B91C1C' },
  neutro: { fondo: '#F1F5F9', borde: '#E2E8F0', texto: '#475569' },
  deuda: { fondo: '#FFEDD5', borde: '#FED7AA', texto: '#C2410C' },
  aviso: { fondo: '#FEF3C7', borde: '#FDE68A', texto: '#B45309' },
  oscuro: { fondo: colores.oscuro, borde: colores.oscuro, texto: colores.blanco },
} as const;

/** En oscuro: fondo apagado del mismo tono y texto claro. */
const OSCUROS: Record<keyof typeof CLAROS, { fondo: string; borde: string; texto: string }> = {
  marca: { fondo: '#0B3B37', borde: '#115E59', texto: '#5EEAD4' },
  exito: { fondo: '#0F3A24', borde: '#166534', texto: '#86EFAC' },
  peligro: { fondo: '#4A1A1A', borde: '#991B1B', texto: '#FCA5A5' },
  neutro: { fondo: '#1E293B', borde: '#334155', texto: '#CBD5E1' },
  deuda: { fondo: '#43260F', borde: '#9A3412', texto: '#FDBA74' },
  aviso: { fondo: '#422F0A', borde: '#92400E', texto: '#FCD34D' },
  oscuro: { fondo: '#0F766E', borde: '#0F766E', texto: '#FFFFFF' },
};

type Props = { texto: string; tono?: keyof typeof CLAROS; icono?: keyof typeof Ionicons.glyphMap };

/** Etiqueta en píldora para estados (Al día, Debe, Pendiente, Confirmado…). */
export function Insignia({ texto, tono = 'marca', icono }: Props) {
  const { oscuro } = usePaleta();
  const t = (oscuro ? OSCUROS : CLAROS)[tono];
  return (
    <View className="flex-row items-center gap-[4px] px-[10px] py-[4px] rounded-pildora border self-start" style={{ backgroundColor: t.fondo, borderColor: t.borde }}>
      {icono ? <Ionicons name={icono} size={13} color={t.texto} /> : null}
      <Text className="text-[12px] font-extra" style={{ color: t.texto }} numberOfLines={1}>
        {texto}
      </Text>
    </View>
  );
}
