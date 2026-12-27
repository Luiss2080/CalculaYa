import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { View } from 'react-native';

import { CampoNum } from '../src/components/calc/CampoNum';
import { Columnas } from '../src/components/calc/Columnas';
import { useTasas } from '../src/components/calc/useTasas';
import { Text } from '../src/components/Texto';
import { Aparece, BotonDegradado, BotonRedondo, Campo, Cargando, EncabezadoApp, Hoja, HojaApp, Insignia, Pantalla, Pulsa, Separador, useDialogos } from '../src/components/ui';
import { fechaCorta } from '../src/calc/fechas';
import { leerNumero } from '../src/calc/decimal';
import type { Tasa } from '../src/calc/monedas';
import { borrarTasa, guardarTasa } from '../src/db/tasas';
import { useNumeros } from '../src/ui/numeros';
import { usePaleta } from '../src/ui/paleta';

type Formulario = { codigo: string; nombre: string; simbolo: string; bs: string; nueva: boolean };
const VACIO: Formulario = { codigo: '', nombre: '', simbolo: '', bs: '', nueva: true };

/** Tipos de cambio: los escribes tú (no hay cotizaciones en vivo) y queda la fecha de cada cambio. */
export default function Tasas() {
  const db = useSQLiteContext();
  const pal = usePaleta();
  const n = useNumeros();
  const { tasas, cargar } = useTasas();
  const { confirmar, toast } = useDialogos();
  const [form, setForm] = useState<Formulario | null>(null);
  const [error, setError] = useState<string | null>(null);

  const editar = (t: Tasa) => {
    setError(null);
    setForm({ codigo: t.codigo, nombre: t.nombre, simbolo: t.simbolo, bs: n.separador === 'coma' ? t.bs.replace('.', ',') : t.bs, nueva: false });
  };

  async function guardar() {
    if (!form) return;
    try {
      const valor = leerNumero(form.bs);
      if (!valor) return setError('Escribe un número, por ejemplo 6,96');
      await guardarTasa(db, { ...form, bs: valor.toString() });
      setForm(null);
      await cargar();
      toast({ texto: `Tipo de cambio de ${form.codigo.toUpperCase()} guardado`, icono: 'checkmark-circle' });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar');
    }
  }

  async function borrar(t: Tasa) {
    const ok = await confirmar({ titulo: `¿Quitar ${t.nombre}?`, mensaje: 'Deja de aparecer en el conversor. Puedes volver a agregarla.', icono: 'trash-outline', textoAceptar: 'Quitar', peligro: true });
    if (!ok) return;
    await borrarTasa(db, t.codigo);
    await cargar();
    toast({ texto: `${t.codigo} quitada`, icono: 'trash' });
  }

  const encabezado = (
    <EncabezadoApp
      titulo="Tipos de cambio"
      subtitulo="Cuántos bolivianos vale cada moneda"
      onAtras={() => (router.canGoBack() ? router.back() : router.replace('/monedas'))}
      acciones={<BotonRedondo icono="add" etiqueta="Agregar moneda" onPress={() => (setError(null), setForm(VACIO))} />}
    />
  );

  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja className="gap-s">
          <View className="flex-row items-start gap-m">
            <Ionicons name="shield-checkmark" size={22} color={pal.acento} />
            <Text className="flex-1 text-[14px] leading-[20px] text-tinta">
              CalculaYa no descarga cotizaciones: escribe la que te dan en tu banco o casa de cambio. Te avisamos cuando lleven días sin actualizar.
            </Text>
          </View>
        </Hoja>
      </Aparece>
      {!tasas ? (
        <Cargando filas={4} />
      ) : (
        <Aparece indice={1}>
          <Hoja relleno={0} className="overflow-hidden">
            {tasas
              .filter((t) => t.codigo !== 'BOB')
              .map((t, i) => (
                <View key={t.codigo}>
                  {i > 0 ? <Separador /> : null}
                  <Pulsa accessibilityLabel={`Editar ${t.nombre}`} onPress={() => editar(t)} onLongPress={() => void borrar(t)} className="flex-row items-center gap-m px-l py-m">
                    <View className="h-11 w-11 items-center justify-center rounded-icono bg-marca-suave">
                      <Text className="font-extra text-[14px] text-acento">{t.simbolo}</Text>
                    </View>
                    <View className="flex-1 gap-[2px]">
                      <Text className="font-extra text-[15px] text-tinta">
                        {t.nombre} · {t.codigo}
                      </Text>
                      {t.actualizado ? <Text className="text-[12.5px] text-gris">Actualizado el {fechaCorta(t.actualizado)}</Text> : <Insignia texto="Valor de ejemplo" tono="aviso" icono="alert-circle" />}
                    </View>
                    <Text className="font-extra text-[16px] text-tinta">Bs {n.miles(t.bs, 4)}</Text>
                    <Pulsa accessibilityLabel={`Quitar ${t.nombre}`} onPress={() => void borrar(t)} hitSlop={8} className="h-9 w-9 items-center justify-center rounded-pildora">
                      <Ionicons name="trash-outline" size={18} color={pal.gris} />
                    </Pulsa>
                  </Pulsa>
                </View>
              ))}
          </Hoja>
          <Text className="mt-s text-center text-[12.5px] text-gris">Toca una moneda para cambiar su valor. El boliviano siempre vale 1.</Text>
        </Aparece>
      )}
      <BotonDegradado texto="Agregar otra moneda" icono="add-circle-outline" variante="contorno" onPress={() => (setError(null), setForm(VACIO))} />

      <HojaApp visible={!!form} titulo={form?.nueva ? 'Agregar moneda' : `Tipo de cambio ${form?.codigo ?? ''}`} subtitulo="Cuántos bolivianos vale 1 unidad" onCerrar={() => setForm(null)}>
        {form ? (
          <View className="gap-l pt-m">
            <Columnas>
              <Campo etiqueta="Código" icono="pricetag-outline" placeholder="Ej.: USD" value={form.codigo} editable={form.nueva} autoCapitalize="characters" maxLength={3} onChangeText={(t) => setForm({ ...form, codigo: t })} />
              <Campo etiqueta="Símbolo" icono="logo-usd" placeholder="Ej.: $" value={form.simbolo} maxLength={4} onChangeText={(t) => setForm({ ...form, simbolo: t })} />
            </Columnas>
            <Campo etiqueta="Nombre" icono="text-outline" placeholder="Ej.: Dólar estadounidense" value={form.nombre} maxLength={40} onChangeText={(t) => setForm({ ...form, nombre: t })} />
            <CampoNum etiqueta="Valor en bolivianos" icono="cash-outline" placeholder="Ej.: 6,96" sufijo="Bs" value={form.bs} onChangeText={(t) => setForm({ ...form, bs: t })} error={error} />
            <BotonDegradado texto="Guardar" icono="checkmark" onPress={() => void guardar()} />
          </View>
        ) : null}
      </HojaApp>
    </Pantalla>
  );
}
