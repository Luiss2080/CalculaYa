import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { colores } from '../../theme';
import { useDiseno } from '../../ui/diseno';
import { degradados } from '../../ui/tokens';
import { usePaleta } from '../../ui/paleta';
import { Text } from '../Texto';
import { FondoDegradado, Pulsa } from '../ui';

export type Tecla = {
  texto: string;
  /** Lo que se agrega a la expresión; si falta, se usa `accion`. */
  valor?: string;
  accion?: 'borrar' | 'limpiar' | 'igual';
  tipo?: 'num' | 'op' | 'fn' | 'igual' | 'suave';
  icono?: keyof typeof Ionicons.glyphMap;
  etiqueta?: string;
  /** Ocupa dos columnas. */
  doble?: boolean;
};

type Props = { filas: Tecla[][]; onTecla: (t: Tecla) => void; compacto?: boolean };

const FONDO: Record<NonNullable<Tecla['tipo']>, string> = {
  num: 'bg-superficie border border-linea',
  op: 'bg-marca-suave',
  fn: 'bg-fondo border border-linea',
  suave: 'bg-peligro-suave',
  igual: 'shadow-boton',
};

/** Teclado de la calculadora: teclas grandes (al menos 52 px), con pulsación animada. */
export function Teclado({ filas, onTecla, compacto }: Props) {
  const { esTablet } = useDiseno();
  const pal = usePaleta();
  const alto = compacto ? (esTablet ? 54 : 46) : esTablet ? 68 : 58;
  return (
    <View className="gap-s">
      {filas.map((fila, i) => (
        <View key={i} className="flex-row gap-s">
          {fila.map((t) => {
            const tipo = t.tipo ?? 'num';
            const colorTexto = tipo === 'igual' ? 'text-white' : tipo === 'op' ? 'text-acento' : tipo === 'suave' ? 'text-peligro dark:text-peligro-claro' : 'text-tinta';
            return (
              <Pulsa
                key={t.texto}
                accessibilityLabel={t.etiqueta ?? t.texto}
                onPress={() => onTecla(t)}
                className={`items-center justify-center overflow-hidden rounded-boton ${FONDO[tipo]}`}
                style={{ height: alto, flex: t.doble ? 2.1 : 1 }}
              >
                {tipo === 'igual' ? <FondoDegradado colores={degradados.boton} radio={18} /> : null}
                {t.icono ? (
                  <Ionicons name={t.icono} size={compacto ? 20 : 24} color={tipo === 'igual' ? colores.blanco : tipo === 'suave' ? pal.peligro : pal.acento} />
                ) : (
                  <Text className={`font-extra ${compacto || tipo === 'fn' ? 'text-[17px]' : 'text-[24px]'} ${colorTexto}`}>{t.texto}</Text>
                )}
              </Pulsa>
            );
          })}
        </View>
      ))}
    </View>
  );
}
