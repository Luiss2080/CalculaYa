import { View } from 'react-native';

import { Cinta } from '../src/components/calc/Cinta';
import { PantallaCalc } from '../src/components/calc/PantallaCalc';
import { Teclado, type Tecla } from '../src/components/calc/Teclado';
import { tecladoBasico, TECLAS_CIENTIFICAS } from '../src/components/calc/teclas';
import { useExpresion } from '../src/components/calc/useExpresion';
import { Visor } from '../src/components/calc/Visor';
import { Chips } from '../src/components/ui';
import type { Angulo } from '../src/calc/funciones';
import { useDiseno } from '../src/ui/diseno';
import { usePreferencias } from '../src/ui/preferencias';

/** Científica: funciones trigonométricas, logaritmos, raíces y factorial con 34 dígitos internos. */
export default function Cientifica() {
  const prefs = usePreferencias();
  const { esTablet } = useDiseno();
  const c = useExpresion('cientifica');

  const tocar = (t: Tecla) => {
    if (t.accion === 'limpiar') c.limpiar();
    else if (t.accion === 'borrar') c.borrar();
    else if (t.accion === 'igual') void c.igual();
    else if (t.valor) c.insertar(t.valor);
  };

  return (
    <PantallaCalc clave="cientifica">
      <Visor expr={c.expr} onCambiar={c.setExpr} previa={c.previa} resultado={c.resultado} error={c.error} modo={prefs.angulo === 'grados' ? 'GRADOS' : 'RADIANES'} />
      <Chips<Angulo>
        valor={prefs.angulo}
        onCambiar={(a) => prefs.cambiar('angulo', a)}
        opciones={[
          { valor: 'grados', texto: 'Grados', icono: 'compass-outline' },
          { valor: 'radianes', texto: 'Radianes', icono: 'sync-outline' },
        ]}
      />
      <View className={esTablet ? 'flex-row items-start gap-l' : 'gap-l'}>
        <View className={esTablet ? 'flex-1' : ''}>
          <Teclado filas={TECLAS_CIENTIFICAS} onTecla={tocar} compacto />
        </View>
        <View className={esTablet ? 'flex-1' : ''}>
          <Teclado filas={tecladoBasico(prefs.separador)} onTecla={tocar} compacto={!esTablet} />
        </View>
      </View>
      <Cinta lineas={c.cinta} onElegir={(l) => c.setExpr(l.expresion)} />
    </PantallaCalc>
  );
}
