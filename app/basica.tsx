import { View } from 'react-native';

import { Cinta } from '../src/components/calc/Cinta';
import { PantallaCalc } from '../src/components/calc/PantallaCalc';
import { Teclado, type Tecla } from '../src/components/calc/Teclado';
import { tecladoBasico } from '../src/components/calc/teclas';
import { useExpresion } from '../src/components/calc/useExpresion';
import { Visor } from '../src/components/calc/Visor';
import { Text } from '../src/components/Texto';
import { useDiseno } from '../src/ui/diseno';
import { usePreferencias } from '../src/ui/preferencias';

/** Calculadora de expresiones con paréntesis, porcentaje y resultado anterior (Ans). */
export default function Basica() {
  const prefs = usePreferencias();
  const { esTablet } = useDiseno();
  const c = useExpresion('basica');

  const tocar = (t: Tecla) => {
    if (t.accion === 'limpiar') c.limpiar();
    else if (t.accion === 'borrar') c.borrar();
    else if (t.accion === 'igual') void c.igual();
    else if (t.valor) c.insertar(t.valor);
  };

  return (
    <PantallaCalc clave="basica">
      <View className={esTablet ? 'flex-row items-start gap-l' : 'gap-l'}>
        <View className={esTablet ? 'flex-1 gap-l' : 'gap-l'}>
          <Visor expr={c.expr} onCambiar={c.setExpr} previa={c.previa} resultado={c.resultado} error={c.error} />
          <Teclado filas={tecladoBasico(prefs.separador)} onTecla={tocar} />
          <Text className="text-center text-[12.5px] text-gris">
            {prefs.guardarAlIgual ? 'Cada resultado se guarda en tu historial.' : 'El guardado automático está apagado en Preferencias.'} 200 + 10 % da 220.
          </Text>
        </View>
        <View className={esTablet ? 'flex-1' : ''}>
          <Cinta lineas={c.cinta} onElegir={(l) => c.setExpr(l.expresion)} />
        </View>
      </View>
    </PantallaCalc>
  );
}
