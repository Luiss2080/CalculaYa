import { useState } from 'react';
import { View } from 'react-native';

import type { Fila } from '../../calc/prestamo';
import { useNumeros } from '../../ui/numeros';
import { Text } from '../Texto';
import { Hoja, TituloSeccion, VerMas } from '../ui';

const TANDA = 12;

/** Tabla de amortización por tandas de 12 cuotas (las tablas largas no se dibujan de golpe). */
export function TablaPagos({ filas, subtitulo }: { filas: Fila[]; subtitulo?: string }) {
  const n = useNumeros();
  const [visibles, setVisibles] = useState(TANDA);
  const celda = 'flex-1 text-right text-[12.5px]';
  return (
    <Hoja className="gap-xs">
      <TituloSeccion titulo="Tabla de pagos" subtitulo={subtitulo} />
      <View className="flex-row border-b border-linea pb-s">
        <Text className="w-[34px] font-negrita text-[12px] text-gris">N.º</Text>
        {['Cuota', 'Interés', 'Capital', 'Saldo'].map((t) => (
          <Text key={t} className={`${celda} font-negrita text-gris`}>
            {t}
          </Text>
        ))}
      </View>
      {filas.slice(0, visibles).map((f) => (
        <View key={f.numero} className="flex-row border-b border-linea py-s" accessible accessibilityLabel={`Cuota ${f.numero}: ${n.bs(f.cuota)}, interés ${n.bs(f.interes)}, capital ${n.bs(f.capital)}, saldo ${n.bs(f.saldo)}`}>
          <Text className="w-[34px] font-extra text-[12.5px] text-tinta">{f.numero}</Text>
          <Text className={`${celda} font-extra text-tinta`}>{n.miles(f.cuota)}</Text>
          <Text className={`${celda} text-deuda dark:text-deuda-claro`}>{n.miles(f.interes)}</Text>
          <Text className={`${celda} text-tinta`}>{n.miles(f.capital)}</Text>
          <Text className={`${celda} text-gris`}>{n.miles(f.saldo)}</Text>
        </View>
      ))}
      <VerMas restan={filas.length - visibles} tanda={TANDA} nombre={['cuota', 'cuotas']} onPress={() => setVisibles((v) => v + TANDA)} />
    </Hoja>
  );
}
