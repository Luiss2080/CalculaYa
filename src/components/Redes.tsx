import { FontAwesome6 } from '@expo/vector-icons';
import { Linking, View } from 'react-native';

import { Text } from './Texto';
import { Pulsa, useDialogos } from './ui';

type Red = { nombre: string; icono: keyof typeof FontAwesome6.glyphMap; color: string; url: string | null };

/** Redes oficiales de CalculaYa. Sin URL todavía: se muestra «Muy pronto». */
const REDES: Red[] = [
  { nombre: 'WhatsApp', icono: 'whatsapp', color: '#25D366', url: null },
  { nombre: 'Facebook', icono: 'facebook', color: '#1877F2', url: null },
  { nombre: 'Instagram', icono: 'instagram', color: '#E4405F', url: null },
  { nombre: 'TikTok', icono: 'tiktok', color: '#000000', url: null },
  { nombre: 'X', icono: 'x-twitter', color: '#000000', url: null },
];

/** Fila «Síguenos en redes» del pie del login (fórmula CrucePass). */
export function Redes() {
  const { avisar } = useDialogos();
  const abrir = (r: Red) => {
    if (r.url) void Linking.openURL(r.url);
    else void avisar({ titulo: 'Muy pronto', mensaje: `Estamos preparando la página de CalculaYa en ${r.nombre}.`, icono: 'megaphone-outline', textoAceptar: 'Entendido' });
  };
  return (
    <View className="items-center gap-s mt-l">
      <Text className="text-[13px] font-extra text-gris">Síguenos en redes</Text>
      <View className="flex-row gap-m">
        {REDES.map((r) => (
          <Pulsa
            key={r.nombre}
            accessibilityLabel={`CalculaYa en ${r.nombre}`}
            onPress={() => abrir(r)}
            className="w-[46px] h-[46px] rounded-[23px] bg-white items-center justify-center shadow-tarjeta"
          >
            <FontAwesome6 name={r.icono} size={20} color={r.color} brand />
          </Pulsa>
        ))}
      </View>
    </View>
  );
}
