# Auditoría de CalculaYa 2.0

Revisión de que la versión React Native cumple todo lo de la versión Java y de los documentos del proyecto.

## Cumplimiento de documentos

| Documento | Ítem | Estado | Dónde está |
| --- | --- | --- | --- |
| Spec | Escenario: 0.1 + 0.2 = 0.3 | Cumplido | `src/calc/operaciones.ts`, prueba en `src/calc/__tests__/operaciones.test.ts` |
| Spec | Escenario: división por cero da Error | Cumplido | `dividir` en `operaciones.ts`, con prueba |
| Spec | Escenario: Limpiar vacía todo | Cumplido | Botón «Limpiar» en `app/exacta.tsx` |
| Spec | Escenario: campos incompletos | Cumplido (en tú) | «Por favor, ingresa ambos valores» en `app/exacta.tsx` |
| Spec | RF1 seis operaciones | Cumplido | `OPERACIONES` en `operaciones.ts` |
| Spec | RF2 motor decimal exacto | Cumplido | decimal.js, 34 dígitos, en `src/calc/decimal.ts` |
| Spec | RF3 sin ceros sobrantes | Cumplido | `formatear` en `decimal.ts`, con prueba |
| Spec | RF4 notación científica fuera de −7..15 | Cumplido | `formatear`, con prueba |
| Spec | RF5 potencia exacta \|n\| ≤ 999, respaldo y `0^-1` Error | Cumplido | `potencia` en `operaciones.ts`, con pruebas |
| Spec | RNF1 interfaz vertical responsiva | Cumplido | NativeWind; capturas de celular 412×915 y tablet 820×1180 |
| Spec | RNF2 persistencia al girar | Cumplido | El estado de React se conserva al rotar |
| Spec | Exclusión: sin historial | Superado | `app/historial.tsx` con notas, fijados y deshacer |
| Spec | Exclusión: sin expresiones con jerarquía | Superado | `src/calc/expresion.ts` y `app/basica.tsx` |
| Constitución | Precisión estricta | Cumplido | Todo el dinero y los cálculos pasan por `D` en `decimal.ts` |
| Constitución | Contexto de 34 dígitos y 15 cifras al mostrar | Cumplido | `D` (precisión 34) y `CIFRAS = 15` |
| Constitución | Errores matemáticos a «Error» | Cumplido | `ErrorCalculo` y `TarjetaResultado` |
| Constitución | Modelo sin dependencias de UI | Cumplido | `src/calc/` no importa React; los íconos se validan en la pantalla |
| Constitución | Prueba por cada cálculo | Cumplido | `src/calc/__tests__/` (Jest) y `src/lib/__tests__/` |
| Constitución | SDD: especificación actualizada | Cumplido | Sección 7 de `docs/specs/calculadora_basica.md` |
| Roadmap | Calculadora con expresiones y paréntesis | Cumplido | `app/basica.tsx` |
| Roadmap | Científica | Cumplido | `app/cientifica.tsx`, `src/calc/funciones.ts` |
| Roadmap | Historial persistente con notas | Cumplido | `app/historial.tsx`, `src/db/historial.ts`, `HojaRegistro` |
| Roadmap | Porcentajes y descuentos | Cumplido | `app/porcentajes.tsx`, `src/calc/porcentajes.ts` |
| Roadmap | IVA 13 % e IT 3 % | Cumplido | `app/impuestos.tsx`, `src/calc/impuestos.ts` |
| Roadmap | Monedas con tipo de cambio editable | Cumplido | `app/monedas.tsx`, `app/tasas.tsx`, aviso de tasa vieja |
| Roadmap | Unidades | Cumplido | `app/unidades.tsx`, `src/calc/unidades.ts` |
| Roadmap | Préstamos (francés, tabla y PDF) | Cumplido | `app/prestamo.tsx`, `TablaPagos`, `src/lib/documentos.ts` |
| Roadmap | Ahorro e interés compuesto | Cumplido | `app/ahorro.tsx`, `src/calc/ahorro.ts`, PDF |
| Roadmap | Propinas y dividir cuenta | Cumplido | `app/propinas.tsx`, `src/calc/propinas.ts` |
| Roadmap | Margen y precio de venta | Cumplido | `app/margen.tsx`, `src/calc/margen.ts` |
| Roadmap | Aguinaldo y finiquito básicos | Cumplido | `app/laboral.tsx`, `src/calc/laboral.ts` |
| Roadmap | Días entre fechas | Cumplido | `app/fechas.tsx`, `src/calc/fechas.ts` (feriados y días hábiles) |
| Roadmap | Favoritas e inicio con accesos rápidos | Cumplido | `app/index.tsx`, `app/calculadoras.tsx`, `src/db/favoritos.ts` |
| Roadmap | Login CrucePass con «Acceso rápido de prueba» | Cumplido | `app/login.tsx`, `CuentasDemo` (solo `__DEV__`), redes con «Muy pronto» |
| Roadmap | Cuenta: clave, olvido, términos, acerca, ayuda, avisos, preferencias, salir, respaldo, estadísticas, bienvenida | Cumplido | `app/ajustes.tsx`, `login.tsx`, `terminos`, `acerca`, `ayuda`, `avisos`, `preferencias`, `respaldo`, `estadisticas`, `bienvenida` |
| Roadmap | Modo oscuro y responsive | Cumplido | `darkMode: 'class'` con variables; capturas claro y oscuro |
| Roadmap | Widgets, exportar a hoja de cálculo, feriados departamentales | Pendiente | Sección «Después» de `docs/ROADMAP.md` |

## Lo que hacía la versión Java

| Función de `legacy/` | Estado en 2.0 |
| --- | --- |
| Seis operaciones de dos operandos | `app/exacta.tsx` |
| División con 34 dígitos, 15 cifras al mostrar | `dividir` y `formatear` |
| Módulo con el signo del dividendo | `modulo`, con prueba (`-7 % 3 = -1`) |
| Potencia exacta y respaldo de coma flotante | `potencia`, con pruebas |
| Limpiar y aviso de campos vacíos | `app/exacta.tsx` |
| Resultado «Error» | `TarjetaResultado` con el mensaje |

## Reglas de trabajo

- Sin emojis: íconos Ionicons y FontAwesome6 (redes) en toda la app.
- Textos en tú. El único cambio frente a la spec es «ingresa» en lugar de «ingrese».
- Archivos de código de 300 líneas como máximo (sin contar las pruebas).
- Las fechas locales salen de `hoyISO()`, nunca de `toISOString().slice(0, 10)`.
- Imágenes sin texto ni marcas, dibujadas en SVG (ver `docs/IMAGENES-CODEX.md`).
