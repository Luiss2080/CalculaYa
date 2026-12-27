import { router } from 'expo-router';
import { View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, Chips, EncabezadoApp, Hoja, Interruptor, Pantalla, Separador, TituloSeccion, useDialogos } from '../src/components/ui';
import type { Angulo } from '../src/calc/funciones';
import type { Separador as SeparadorDecimal } from '../src/ui/numeros';
import { usePreferencias } from '../src/ui/preferencias';
import type { TamanoTexto, Tema } from '../src/ui/tema';
import { espacios } from '../src/ui/tokens';

/** Preferencias del teléfono: tema, letra, números, calculadora, avisos, animaciones y la bienvenida. */
export default function Preferencias() {
  const p = usePreferencias();
  const { toast } = useDialogos();

  const encabezado = <EncabezadoApp titulo="Preferencias" subtitulo="Valen para este teléfono" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/ajustes'))} />;

  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja relleno={espacios.l} className="gap-s">
          <TituloSeccion titulo="Apariencia" subtitulo="Cómo se ve la app en este teléfono" />
          <View className="gap-s py-s">
            <Text className="font-extra text-[15px] text-tinta">Tema</Text>
            <Chips<Tema>
              etiqueta="Tema de la app"
              valor={p.tema}
              onCambiar={(v) => p.cambiar('tema', v)}
              opciones={[
                { valor: 'claro', texto: 'Claro', icono: 'sunny-outline' },
                { valor: 'oscuro', texto: 'Oscuro', icono: 'moon-outline' },
                { valor: 'sistema', texto: 'Sistema', icono: 'phone-portrait-outline' },
              ]}
            />
            <Text className="text-[13px] text-gris">«Sistema» usa el mismo tema que tu teléfono.</Text>
          </View>
          <Separador />
          <View className="gap-s py-s">
            <Text className="font-extra text-[15px] text-tinta">Tamaño de la letra</Text>
            <Chips<TamanoTexto>
              etiqueta="Tamaño de la letra"
              valor={p.tamanoTexto}
              onCambiar={(v) => p.cambiar('tamanoTexto', v)}
              opciones={[
                { valor: 'normal', texto: 'Normal' },
                { valor: 'grande', texto: 'Grande' },
                { valor: 'muy_grande', texto: 'Muy grande' },
              ]}
            />
            <View className="rounded-campo bg-fondo p-m">
              <Text className="text-[15px] text-tinta">Así se ve el texto: 0,1 + 0,2 = 0,3 exactos.</Text>
            </View>
          </View>
        </Hoja>
      </Aparece>

      <Aparece indice={1}>
        <Hoja relleno={espacios.l} className="gap-s">
          <TituloSeccion titulo="Números y calculadora" subtitulo="Cómo se escriben y se guardan los resultados" />
          <View className="gap-s py-s">
            <Text className="font-extra text-[15px] text-tinta">Separador decimal</Text>
            <Chips<SeparadorDecimal>
              etiqueta="Separador decimal"
              valor={p.separador}
              onCambiar={(v) => p.cambiar('separador', v)}
              opciones={[
                { valor: 'coma', texto: '1.234,56' },
                { valor: 'punto', texto: '1,234.56' },
              ]}
            />
          </View>
          <Separador />
          <View className="gap-s py-s">
            <Text className="font-extra text-[15px] text-tinta">Ángulos de la científica</Text>
            <Chips<Angulo>
              etiqueta="Ángulos"
              valor={p.angulo}
              onCambiar={(v) => p.cambiar('angulo', v)}
              opciones={[
                { valor: 'grados', texto: 'Grados' },
                { valor: 'radianes', texto: 'Radianes' },
              ]}
            />
          </View>
          <Separador />
          <Interruptor
            icono="bookmark"
            texto="Guardar cada resultado"
            detalle="Lo que calculas con «=» queda en el historial"
            valor={p.guardarAlIgual}
            onCambiar={(v) => p.cambiar('guardarAlIgual', v)}
          />
        </Hoja>
      </Aparece>

      <Aparece indice={2}>
        <Hoja relleno={espacios.l} className="gap-s">
          <TituloSeccion titulo="Avisos" subtitulo="Qué aparece en la campana del inicio" />
          <Interruptor icono="cash" texto="Tipos de cambio viejos" detalle="Para que actualices tu cotización" valor={p.avisarTasas} onCambiar={(v) => p.cambiar('avisarTasas', v)} />
          {p.avisarTasas ? (
            <View className="gap-s pb-s">
              <Text className="font-extra text-[15px] text-tinta">Avisar si no los actualizas en</Text>
              <Chips<7 | 15 | 30>
                etiqueta="Días para avisar"
                valor={p.diasTasaVieja}
                onCambiar={(v) => p.cambiar('diasTasaVieja', v)}
                opciones={[
                  { valor: 7, texto: '7 días' },
                  { valor: 15, texto: '15 días' },
                  { valor: 30, texto: '30 días' },
                ]}
              />
            </View>
          ) : null}
          <Separador />
          <Interruptor icono="calendar" texto="Feriados nacionales" detalle="Los de las próximas dos semanas" valor={p.avisarFeriados} onCambiar={(v) => p.cambiar('avisarFeriados', v)} />
        </Hoja>
      </Aparece>

      <Aparece indice={3}>
        <Hoja relleno={espacios.l} className="gap-s">
          <TituloSeccion titulo="Movimiento" />
          <Interruptor
            icono="sparkles"
            texto="Reducir animaciones"
            detalle="Sin movimientos al entrar, contar ni deslizar"
            valor={p.reducirMovimiento}
            onCambiar={(v) => p.cambiar('reducirMovimiento', v)}
          />
        </Hoja>
      </Aparece>
      <Aparece indice={4}>
        <Hoja relleno={espacios.l} className="gap-s">
          <TituloSeccion titulo="Bienvenida" />
          <Interruptor
            icono="images"
            texto="Mostrar la bienvenida otra vez"
            detalle="Los 3 pasos aparecen al cerrar sesión"
            valor={!p.bienvenida}
            onCambiar={(v) => {
              p.cambiar('bienvenida', !v);
              if (v) toast({ texto: 'La verás al cerrar sesión', icono: 'images' });
            }}
          />
        </Hoja>
      </Aparece>
      <Text className="px-s text-center text-[12.5px] text-gris">El tamaño elegido se suma al que tengas en los ajustes del teléfono.</Text>
    </Pantalla>
  );
}
