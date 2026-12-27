import { useState } from 'react';
import { View } from 'react-native';

import { CampoNum } from '../src/components/calc/CampoNum';
import { Columnas } from '../src/components/calc/Columnas';
import { PantallaCalc } from '../src/components/calc/PantallaCalc';
import { TarjetaResultado } from '../src/components/calc/TarjetaResultado';
import { useDatos } from '../src/components/calc/useDatos';
import { Text } from '../src/components/Texto';
import { BotonDegradado, Hoja, Pulsa, TituloSeccion } from '../src/components/ui';
import { leerNumero } from '../src/calc/decimal';
import { OPERACIONES, operar, type Operacion } from '../src/calc/operaciones';
import { useNumeros } from '../src/ui/numeros';

/**
 * La calculadora de la primera versión (Java): dos valores y una operación a la vez, con las mismas
 * reglas (división por 34 dígitos, módulo con el signo del dividendo, potencias exactas hasta 999).
 */
export default function Exacta() {
  const { num } = useNumeros();
  const [d, cambiar, poner] = useDatos({ a: '', b: '', op: '' });
  const [aviso, setAviso] = useState<string | null>(null);
  const op = OPERACIONES.find((o) => o.clave === d.op);

  let resultado: string | null = null;
  let error: string | null = null;
  const a = leerNumero(d.a);
  const b = leerNumero(d.b);
  if (op && a && b) {
    try {
      resultado = num(operar(op.clave, a, b));
    } catch (e) {
      error = `Error: ${e instanceof Error ? e.message : 'no se pudo calcular'}`;
    }
  }

  function elegir(clave: Operacion) {
    if (!d.a.trim() || !d.b.trim()) return setAviso('Por favor, ingresa ambos valores');
    if (!leerNumero(d.a) || !leerNumero(d.b)) return setAviso('Revisa los valores: escribe números como 12,5 o -3');
    setAviso(null);
    cambiar('op', clave);
  }

  return (
    <PantallaCalc clave="exacta">
      <Hoja className="gap-l">
        <TituloSeccion titulo="Tus dos valores" subtitulo="Escribe ambos y elige la operación" />
        <Columnas>
          <CampoNum etiqueta="Valor 1" icono="ellipse-outline" placeholder="Ej.: 0,1" value={d.a} onChangeText={(t) => cambiar('a', t)} />
          <CampoNum etiqueta="Valor 2" icono="ellipse-outline" placeholder="Ej.: 0,2" value={d.b} onChangeText={(t) => cambiar('b', t)} />
        </Columnas>
        <View className="flex-row flex-wrap gap-s">
          {OPERACIONES.map((o) => {
            const activa = o.clave === d.op;
            return (
              <Pulsa
                key={o.clave}
                accessibilityLabel={o.nombre}
                accessibilityState={{ selected: activa }}
                onPress={() => elegir(o.clave)}
                className={`h-[56px] min-w-[30%] flex-1 items-center justify-center rounded-boton ${activa ? 'bg-marca-secundario' : 'bg-marca-suave'}`}
              >
                <Text className={`font-extra text-[22px] ${activa ? 'text-white' : 'text-acento'}`}>{o.simbolo}</Text>
              </Pulsa>
            );
          })}
        </View>
        {aviso ? (
          <Text accessibilityLiveRegion="polite" className="font-negrita text-[14px] text-peligro dark:text-peligro-claro">
            {aviso}
          </Text>
        ) : null}
        <BotonDegradado
          texto="Limpiar"
          icono="refresh"
          variante="contorno"
          onPress={() => {
            poner({ a: '', b: '', op: '' });
            setAviso(null);
          }}
        />
      </Hoja>
      <TarjetaResultado
        etiqueta={op ? op.nombre : 'Resultado'}
        valor={resultado}
        error={error}
        detalle={op && a && b ? `${num(a)} ${op.simbolo} ${num(b)}` : 'Elige una operación para ver el resultado'}
        registro={() => (op && resultado ? { calculadora: 'exacta', titulo: op.nombre, expresion: `${d.a} ${op.simbolo} ${d.b}`, resultado, datos: d } : null)}
      />
    </PantallaCalc>
  );
}
