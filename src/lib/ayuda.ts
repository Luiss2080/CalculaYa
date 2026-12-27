/** Preguntas frecuentes de la ayuda, agrupadas por tema. */
import type { Ionicons } from '@expo/vector-icons';

export type Pregunta = { pregunta: string; respuesta: string };
export type TemaAyuda = { clave: string; titulo: string; icono: keyof typeof Ionicons.glyphMap; preguntas: Pregunta[] };

export const AYUDA: TemaAyuda[] = [
  {
    clave: 'calcular',
    titulo: 'Calcular',
    icono: 'calculator',
    preguntas: [
      { pregunta: '¿Por qué 0,1 + 0,2 da 0,3 exacto?', respuesta: 'CalculaYa usa aritmética decimal exacta con 34 dígitos internos, no la coma flotante de muchas calculadoras. Por eso 0,1 + 0,2 da 0,3 y no 0,30000000000000004.' },
      { pregunta: '¿Cómo funciona el porcentaje?', respuesta: 'Como en una calculadora de bolsillo: 200 + 10 % da 220, 200 − 15 % da 170 y 50 × 10 % da 5. Solo «25 %» da 0,25.' },
      { pregunta: '¿Qué es «Ans»?', respuesta: 'Es el último resultado. Si tocas un operador justo después de «=», la cuenta sigue desde ese resultado.' },
      { pregunta: '¿Para qué sirve «Dos valores exactos»?', respuesta: 'Es la calculadora de la primera versión: dos números y una operación (suma, resta, multiplicación, división, módulo y potencia), con las mismas reglas de precisión.' },
    ],
  },
  {
    clave: 'dinero',
    titulo: 'Préstamos y ahorro',
    icono: 'card',
    preguntas: [
      { pregunta: '¿Qué es el sistema francés?', respuesta: 'Pagas siempre la misma cuota. Al principio casi todo es interés y al final casi todo es capital. En el alemán la parte de capital es fija y la cuota baja mes a mes.' },
      { pregunta: '¿Puedo sacar la tabla de pagos?', respuesta: 'Sí. En «Préstamo y cuotas» toca «PDF»: en el teléfono se comparte el archivo y en el navegador se abre para imprimir o guardar como PDF.' },
      { pregunta: '¿La tasa es anual o mensual?', respuesta: 'Escribe la tasa nominal anual que te da el banco. La app la divide entre los pagos del año y te muestra también la tasa efectiva anual.' },
    ],
  },
  {
    clave: 'impuestos',
    titulo: 'IVA, IT y negocio',
    icono: 'receipt',
    preguntas: [
      { pregunta: '¿Por qué el IVA de Bs 113 no es Bs 13?', respuesta: 'En Bolivia el IVA va incluido en el precio facturado y es el 13 % del total. En Bs 113 el IVA es Bs 14,69 y el neto Bs 98,31.' },
      { pregunta: '¿Qué es el IT?', respuesta: 'El impuesto a las transacciones: 3 % del total facturado, lo paga quien vende. La opción «Para recibir» te dice cuánto facturar para que te quede un monto limpio.' },
      { pregunta: '¿Margen o recargo?', respuesta: 'El margen es la ganancia sobre el precio de venta; el recargo, la ganancia sobre el costo. Costo 70 y precio 100: margen 30 %, recargo 42,86 %.' },
    ],
  },
  {
    clave: 'monedas',
    titulo: 'Monedas y unidades',
    icono: 'cash',
    preguntas: [
      { pregunta: '¿De dónde salen los tipos de cambio?', respuesta: 'Los escribes tú en «Tipos de cambio». La app no descarga cotizaciones: así siempre usas la que te dan en tu banco o casa de cambio. Te avisa si llevan días sin actualizar.' },
      { pregunta: '¿Cuánto es una arroba?', respuesta: 'En el conversor de unidades: 1 arroba son 11,5 kg y 1 quintal son 46 kg (4 arrobas).' },
    ],
  },
  {
    clave: 'datos',
    titulo: 'Tu historial',
    icono: 'time',
    preguntas: [
      { pregunta: '¿Dónde quedan mis cálculos?', respuesta: 'En el historial. Cada resultado de la calculadora se guarda solo (puedes apagarlo en Preferencias) y en las demás calculadoras tocas «Guardar» para ponerle nombre y nota.' },
      { pregunta: '¿Necesito internet?', respuesta: 'No. Todo se guarda en este teléfono. Haz un respaldo desde Cuenta antes de cambiar de teléfono.' },
      { pregunta: 'Olvidé mi contraseña', respuesta: 'Las cuentas son locales: crea una cuenta nueva y restaura tu respaldo en Cuenta → Respaldo de datos.' },
    ],
  },
];

/** Busca en preguntas y respuestas sin importar tildes ni mayúsculas. */
export function buscarAyuda(texto: string, temas: TemaAyuda[] = AYUDA): TemaAyuda[] {
  const limpio = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const q = limpio(texto.trim());
  if (!q) return temas;
  return temas.map((t) => ({ ...t, preguntas: t.preguntas.filter((p) => limpio(p.pregunta + ' ' + p.respuesta).includes(q)) })).filter((t) => t.preguntas.length);
}
