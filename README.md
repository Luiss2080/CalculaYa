<div align="center">
  <img src="assets/images/marca/icon.png" width="96" alt="Logo de CalculaYa" />
  <h1>CalculaYa</h1>
  <p><b>Tus cuentas del día, exactas: 13 calculadoras para Bolivia en una sola app, sin conexión.</b></p>
  <img src="https://img.shields.io/badge/versión-2.0-14b8a6?style=for-the-badge" alt="Versión 2.0" />
  <img src="https://img.shields.io/badge/React_Native-Expo_58-0f766e?style=for-the-badge" alt="React Native con Expo" />
  <img src="https://img.shields.io/badge/estilos-NativeWind-2563eb?style=for-the-badge" alt="NativeWind" />
  <img src="https://img.shields.io/badge/tests-45%20pasan-339933?style=for-the-badge" alt="45 pruebas con Jest, todas en verde" />
  <img src="https://img.shields.io/badge/licencia-MIT%20(package.json)-yellow?style=for-the-badge" alt="Licencia MIT declarada en package.json" />
  <img src="https://img.shields.io/github/last-commit/Luiss2080/CalculaYa?style=for-the-badge" alt="Último commit" />
  <img src="https://github.com/Luiss2080/CalculaYa/actions/workflows/ci.yml/badge.svg" alt="CI" />
</div>

<div align="center">
  <p>
    <a href="#-vista-rápida">Vista rápida</a> ·
    <a href="#-características">Características</a> ·
    <a href="#-inicio-rápido">Inicio rápido</a> ·
    <a href="#-arquitectura">Arquitectura</a> ·
    <a href="#-pruebas">Pruebas</a> ·
    <a href="#-seguridad">Seguridad</a> ·
    <a href="#-lo-que-todavía-no-existe">Limitaciones</a>
  </p>
</div>

CalculaYa empezó como una calculadora Android en Java de dos operandos con `BigDecimal`. La versión 2.0 la rehace en **React Native + Expo + NativeWind** como una suite de 13 calculadoras del día a día, pensada para Bolivia (Bs, IVA 13 %, IT 3 %, feriados, aguinaldo): todo el dinero se calcula con **decimal.js** (0,1 + 0,2 da 0,3) y cada cálculo se puede guardar con nota en el historial. Funciona sin conexión: los datos viven en SQLite en el teléfono. **No** es todavía una app publicada en tiendas ni tiene cuentas en la nube (ver [limitaciones](#-lo-que-todavía-no-existe)). La versión Java quedó en el historial de git, antes del commit `f901d39`.

## 🎬 Vista rápida

<p align="center">
  <img src="docs/capturas/inicio-tablet.png" width="85%" alt="Pantalla de inicio de CalculaYa en tablet con saludo, buscador, botones de calculadora y científica, calculadoras favoritas, tipos de cambio, próximo feriado y últimos cálculos" />
</p>

<sub>Capturas reales de la versión web de Expo (`npm run web`), tablet 820×1180 y celular 390×844, con la cuenta de prueba Ana.</sub>

| Todas las calculadoras | Préstamo con tabla de pagos |
|---|---|
| <img src="docs/capturas/calculadoras-tablet.png" alt="Lista de las 13 calculadoras agrupadas en Calcular, Tu dinero, Para tu negocio, Conversores y Trabajo y fechas, con buscador y favoritas" /> | <img src="docs/capturas/prestamo-tablet.png" alt="Calculadora de préstamo con cuota mensual de Bs 576,15, gráfico de capital e intereses y tabla de pagos" /> |
| **Historial con notas** | **Acceso con cuentas de prueba** |
| <img src="docs/capturas/historial-tablet.png" alt="Historial de cálculos agrupado por día con filtros Todos, Fijados y por calculadora" /> | <img src="docs/capturas/login-tablet.png" alt="Pantalla de acceso con usuario, contraseña, acceso rápido de prueba y redes sociales" /> |
| **Modo oscuro** | **Estadísticas de uso** |
| <img src="docs/capturas/inicio-tablet-oscuro.png" alt="Inicio de CalculaYa en tablet con tema oscuro" /> | <img src="docs/capturas/estadisticas-celular.png" width="300" alt="Pantalla Tu uso con cálculos guardados, gráfico por calculadora y cálculos por día" /> |

**Versión móvil (390×844)**

| Inicio | Préstamo y cuotas | Historial |
|---|---|---|
| <img src="docs/capturas/inicio-celular.png" width="260" alt="Inicio en celular con saludo, buscador y favoritas" /> | <img src="docs/capturas/prestamo-celular.png" width="260" alt="Préstamo en celular con monto, tasa, plazo y cuota mensual de Bs 576,15" /> | <img src="docs/capturas/historial-celular.png" width="260" alt="Historial en celular con cálculos de hoy y ayer" /> |

Todas las capturas están en [`docs/capturas/`](docs/capturas/) (también celular oscuro, científica, unidades, ajustes y bienvenida).

Flujo principal:

```text
Acceso (cuenta local) → Inicio (favoritas, tipos de cambio, feriado, últimos cálculos)
   → Todas las calculadoras / buscador → calcular → Guardar con nota · Copiar · Compartir · PDF
   → Historial (fijar, filtrar, deshacer, volver a calcular) → Tu uso · Respaldo · Preferencias
```

## ✨ Características

| Característica | Detalle |
| --- | --- |
| 13 calculadoras | Agrupadas en Calcular, Tu dinero, Para tu negocio, Conversores y Trabajo y fechas |
| Dinero exacto | `decimal.js` en `src/calc/`: 0,1 + 0,2 da 0,3 |
| Pensada para Bolivia | Bs, IVA 13 %, IT 3 %, feriados y aguinaldo |
| Sin conexión | SQLite en el teléfono, una base por cuenta |
| Historial | Notas, fijados, filtros, deshacer y «volver a calcular» |
| Salidas | Copiar, compartir y PDF (préstamo, ahorro) |
| Preferencias | Tema claro/oscuro/sistema, tamaño de texto, separador decimal, grados o radianes |
| Respaldo | Exportar y restaurar en archivo |

<details>
<summary>Las 13 calculadoras</summary>



| Grupo | Calculadora | Qué hace |
| --- | --- | --- |
| Calcular | Calculadora | Expresiones con paréntesis, porcentaje de bolsillo (200 + 10 % = 220), Ans y cinta |
| | Científica | Trigonometría en grados o radianes, logaritmos, raíces, factorial, π y e |
| | Dos valores exactos | La calculadora de la versión Java: + − × ÷ % ^ con Limpiar |
| Tu dinero | Porcentajes y descuentos | Cuánto es, qué parte es, variación, descuentos sucesivos, precio antes del aumento |
| | Préstamo y cuotas | Sistema francés o alemán, frecuencia, tabla de amortización, tasa efectiva, «¿cuánto me prestan?» y PDF |
| | Ahorro e interés | Interés compuesto año por año, gráfico, depósito para una meta, regla del 72 y PDF |
| | Propina y dividir cuenta | Propina, personas, redondeo a 50 centavos o a 1 Bs y reparto al centavo |
| Para tu negocio | IVA e IT | Desglosar o agregar IVA 13 % e IT 3 %, facturar para recibir un neto, crédito fiscal |
| | Margen y precio de venta | Precio por margen o recargo, análisis de tu precio, precio con factura, punto de equilibrio |
| Conversores | Monedas | Con los tipos de cambio que tú escribes (sin cotizaciones falsas) y aviso cuando están viejos |
| | Unidades | Largo, peso (arroba, quintal), volumen, superficie, velocidad, tiempo, datos y temperatura |
| Trabajo y fechas | Aguinaldo y finiquito | Aguinaldo proporcional, indemnización, desahucio, vacaciones (referencial) |
| | Días entre fechas | Días corridos y hábiles con feriados de Bolivia, sumar días, edad o antigüedad |

</details>

Además: favoritas en el inicio, buscador, historial con notas, fijados, filtros y deshacer, «volver a calcular»
con los mismos datos, copiar y compartir, avisos (tasas viejas, feriados, aguinaldo, respaldo), estadísticas de uso,
respaldo y restauración en archivo, preferencias (tema Claro/Oscuro/Sistema, tamaño de texto, separador decimal,
grados o radianes), ayuda con preguntas frecuentes, reclamos, términos y bienvenida de 3 pasos.

## 🚀 Inicio rápido

```bash
npm install
npm run web        # http://localhost:8107
npx expo start     # Expo Go en el teléfono
```

Cuentas de prueba (solo en desarrollo, con chips de «Acceso rápido de prueba» en el acceso):

| Usuario | Contraseña | Perfil |
| --- | --- | --- |
| `ana` | `calcula123` | Uso personal, con historial |
| `mario` | `calcula123` | Comerciante, con historial |
| `lucia` | `calcula123` | Cuenta vacía |

Detalle en [`docs/CREDENCIALES.md`](docs/CREDENCIALES.md).

APK de Android: `npx expo prebuild -p android` y `./gradlew assembleRelease` dentro de `android/`.

## 🏗️ Arquitectura

```mermaid
flowchart LR
  UI["app/ pantallas (expo-router)"] --> C["src/components"]
  UI --> CALC["src/calc (decimal.js, sin React)"]
  UI --> DB["src/db (SQLite por cuenta)"]
  UI --> LIB["src/lib (catálogo, avisos, respaldo, PDF)"]
  CALC --> T["src/calc/__tests__ (Jest)"]
```

La regla de la versión Java se mantiene: el modelo (`src/calc/`) no depende de la interfaz y cada cálculo tiene prueba.

<details>
<summary>Módulos principales</summary>

- `src/calc/`: un archivo por calculadora (préstamo, ahorro, impuestos, margen, laboral, fechas, unidades, monedas…).
- `src/db/`: cuentas, historial, favoritos, tasas, avisos, reclamos y ajustes.
- `src/lib/`: catálogo, respaldo, documentos PDF, validaciones, intentos de acceso y datos de demostración.

</details>

<details>
<summary>Estructura de carpetas</summary>

```text
app/                 pantallas (expo-router, rutas protegidas por sesión)
src/calc/            lógica pura de cálculo con decimal.js (sin React), con pruebas en __tests__/
src/components/      piezas de UI reutilizables (ui/, calc/, inicio/)
src/db/              SQLite: una base por cuenta y una base de cuentas
src/lib/             catálogo, avisos, respaldo, PDF, validaciones
src/ui/              tema, paleta, preferencias, imágenes
assets/images/       ícono, cabeceras, estados vacíos, bienvenida e ilustraciones
```

</details>

## 🧪 Pruebas

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # expo lint
npm test            # jest
```

Resultado medido en la rama `master`: typecheck y lint sin errores, **6 suites y 45 pruebas en verde**.

Las pruebas cubren las operaciones de la versión Java, expresiones, científica, porcentajes, IVA e IT,
préstamos, ahorro, propinas, margen, monedas, unidades, fechas y feriados, aguinaldo y finiquito, los PDF
y que los datos de demostración coincidan con lo que calcula la app.

## 📚 Documentos

- [`docs/ROADMAP.md`](docs/ROADMAP.md): qué tiene la 2.0 y qué viene después.
- [`docs/AUDITORIA.md`](docs/AUDITORIA.md): cumplimiento de la especificación, la constitución y el roadmap.
- [`docs/specs/calculadora_basica.md`](docs/specs/calculadora_basica.md) y [`docs/constitution.md`](docs/constitution.md).
- [`docs/IMAGENES-CODEX.md`](docs/IMAGENES-CODEX.md): origen y prompts de cada imagen.

## 🔒 Seguridad

- Las contraseñas de las cuentas locales se guardan con hash (`src/lib/hash.ts`), nunca en claro.
- Tras 5 fallos seguidos al iniciar sesión hay una espera de 30 s (`src/lib/intentos.ts`).
- Las cuentas de prueba y los datos demo solo existen en desarrollo o con `EXPO_PUBLIC_DEMO=1`.
- `.env` está ignorado por git; los datos viven en el teléfono, sin servidor propio.

<details>
<summary>Variables de entorno</summary>

- `EXPO_PUBLIC_DEMO`: activa cuentas y datos de demostración en una exportación web.

</details>

## 🚧 Lo que todavía no existe

- No hay cotizaciones en línea: los tipos de cambio los escribes tú, con aviso cuando están viejos.
- Las cuentas son locales del teléfono (SQLite); no hay sincronización ni inicio de sesión en la nube.
- Aguinaldo y finiquito son cálculos referenciales, no asesoría legal ni contable.
- No está publicada en Google Play ni App Store; el APK se genera a mano.

## 🤝 Contribuir

Abre un issue o un pull request; antes corre `npm run typecheck`, `npm run lint` y `npm test`. Cada cálculo nuevo lleva su prueba en `src/calc/__tests__/`.

## 📄 Licencia

`package.json` declara licencia MIT; el repositorio no incluye aún un archivo `LICENSE`.

<p align="center"><sub>Hecho en Bolivia con React Native · <a href="https://github.com/Luiss2080">Luiss2080</a></sub></p>
