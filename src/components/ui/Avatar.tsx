import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { iniciales } from '../../lib/format';
import { usePaleta } from '../../ui/paleta';
import { Text } from '../Texto';

/** Colores de fondo para los avatares: siempre el mismo para el mismo nombre. */
export const TONOS = [
  ['#CCFBF1', '#0F766E'],
  ['#DBEAFE', '#1D4ED8'],
  ['#CCFBF1', '#0F766E'],
  ['#EDE9FE', '#6D28D9'],
  ['#FCE7F3', '#BE185D'],
  ['#FEF3C7', '#B45309'],
  ['#E0E7FF', '#4338CA'],
] as const;

function tono(nombre: string) {
  let h = 0;
  for (const c of nombre) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return TONOS[h % TONOS.length];
}

/** Íconos que se pueden elegir para el avatar del perfil. */
export const ICONOS_AVATAR = ['storefront', 'person', 'happy', 'leaf', 'star', 'heart', 'bicycle', 'cafe'] as const;
export type IconoAvatar = (typeof ICONOS_AVATAR)[number];

/** Lee la clave guardada «tono:icono» (por ejemplo «3:leaf»). */
export function leerAvatar(clave: string | null | undefined): { tono: number; icono: IconoAvatar | null } | null {
  if (!clave) return null;
  const [t, i] = clave.split(':');
  const n = Number(t);
  if (!Number.isInteger(n) || n < 0 || n >= TONOS.length) return null;
  return { tono: n, icono: (ICONOS_AVATAR as readonly string[]).includes(i) ? (i as IconoAvatar) : null };
}

type Props = { nombre: string; tamano?: number; apagado?: boolean; /** Avatar elegido en el perfil («tono:icono»). */ clave?: string | null };

/** Círculo con las iniciales (o el ícono elegido en el perfil). */
export function Avatar({ nombre, tamano = 44, apagado, clave }: Props) {
  const pal = usePaleta();
  const elegido = leerAvatar(clave);
  const [fondo, texto] = apagado ? [pal.linea, pal.gris] : elegido ? TONOS[elegido.tono] : tono(nombre);
  return (
    <View
      className="items-center justify-center"
      // Tamaño y color dependen del nombre y de dónde se usa.
      style={{ width: tamano, height: tamano, borderRadius: tamano / 2, backgroundColor: fondo }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {elegido?.icono ? (
        <Ionicons name={elegido.icono} size={Math.round(tamano * 0.5)} color={texto} />
      ) : (
        <Text className="font-extra" style={{ color: texto, fontSize: Math.round(tamano * 0.38) }}>
          {iniciales(nombre)}
        </Text>
      )}
    </View>
  );
}
