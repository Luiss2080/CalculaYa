import { View } from 'react-native';

import { diaSemana, fechaCorta, fechaParaCampo, hoyISO, leerFechaTexto } from '../../calc/fechas';
import { Text } from '../Texto';
import { Campo, Pulsa } from '../ui';

type Props = { etiqueta: string; valor: string; onCambiar: (t: string) => void; error?: string | null };

/** Campo de fecha escrita «DD/MM/AAAA» (sirve para fechas lejanas, como la de ingreso), con atajo «Hoy». */
export function CampoFecha({ etiqueta, valor, onCambiar, error }: Props) {
  const iso = leerFechaTexto(valor);
  const ayuda = iso ? `${diaSemana(iso)} ${fechaCorta(iso)}` : 'Escribe día/mes/año, por ejemplo 15/03/2020';
  return (
    <View className="gap-xs">
      <Campo
        etiqueta={etiqueta}
        icono="calendar-outline"
        placeholder="DD/MM/AAAA"
        value={valor}
        onChangeText={onCambiar}
        keyboardType="numbers-and-punctuation"
        maxLength={10}
        error={error ?? (valor.trim() && !iso ? 'Esa fecha no existe o está incompleta' : null)}
        ayuda={error ? undefined : ayuda}
      />
      <Pulsa accessibilityLabel={`Poner la fecha de hoy en ${etiqueta}`} onPress={() => onCambiar(fechaParaCampo(hoyISO()))} className="min-h-[36px] self-start justify-center rounded-pildora bg-marca-suave px-m">
        <Text className="font-extra text-[12.5px] text-acento">Hoy</Text>
      </Pulsa>
    </View>
  );
}
