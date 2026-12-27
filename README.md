<div align="center">
  <img src="assets/images/marca/icon.png" width="96" alt="Logo de CalculaYa" />
  <h1>CalculaYa</h1>
  <p><b>Tus cuentas del día, exactas: 13 calculadoras para Bolivia en una sola app, sin conexión.</b></p>
  <img src="https://img.shields.io/badge/versión-2.0-14b8a6?style=for-the-badge" alt="Versión 2.0" />
  <img src="https://img.shields.io/badge/React_Native-Expo_58-0f766e?style=for-the-badge" alt="React Native con Expo" />
  <img src="https://img.shields.io/badge/estilos-NativeWind-2563eb?style=for-the-badge" alt="NativeWind" />
  <img src="https://github.com/Luiss2080/CalculaYa/actions/workflows/ci.yml/badge.svg" alt="CI" />
</div>

CalculaYa empezó como una calculadora Android en Java de dos operandos con `BigDecimal`. La versión 2.0 la
rehace en **React Native + Expo + NativeWind** como una suite de calculadoras del día a día: todo el dinero
se calcula con **decimal.js** (0,1 + 0,2 da 0,3), y cada cálculo se puede guardar con nota en el historial.
La versión Java sigue en [`legacy/`](legacy/).

## Vista rápida

<table>
  <tr>
    <td align="center"><img src="docs/capturas/login-celular.png" width="200" alt="Acceso" /><br/><sub>Acceso con cuentas de prueba</sub></td>
    <td align="center"><img src="docs/capturas/inicio-celular.png" width="200" alt="Inicio" /><br/><sub>Inicio con favoritas</sub></td>
    <td align="center"><img src="docs/capturas/basica-celular.png" width="200" alt="Calculadora" /><br/><sub>Calculadora con paréntesis</sub></td>
    <td align="center"><img src="docs/capturas/prestamo-celular.png" width="200" alt="Préstamo" /><br/><sub>Préstamo con tabla y PDF</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/capturas/historial-celular.png" width="200" alt="Historial" /><br/><sub>Historial con notas</sub></td>
    <td align="center"><img src="docs/capturas/monedas-celular.png" width="200" alt="Monedas" /><br/><sub>Monedas con tu tipo de cambio</sub></td>
    <td align="center"><img src="docs/capturas/inicio-celular-oscuro.png" width="200" alt="Modo oscuro" /><br/><sub>Modo oscuro</sub></td>
    <td align="center"><img src="docs/capturas/estadisticas-celular.png" width="200" alt="Estadísticas" /><br/><sub>Tu uso</sub></td>
  </tr>
</table>

<p align="center"><img src="docs/capturas/inicio-tablet.png" width="520" alt="Inicio en tablet" /><br/><sub>Diseño de tablet</sub></p>

Todas las capturas están en [`docs/capturas/`](docs/capturas/).

## Calculadoras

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

Además: favoritas en el inicio, buscador, historial con notas, fijados, filtros y deshacer, «volver a calcular»
con los mismos datos, copiar y compartir, avisos (tasas viejas, feriados, aguinaldo, respaldo), estadísticas de uso,
respaldo y restauración en archivo, preferencias (tema Claro/Oscuro/Sistema, tamaño de texto, separador decimal,
grados o radianes), ayuda con preguntas frecuentes, reclamos, términos y bienvenida de 3 pasos.

## Inicio rápido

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

## Arquitectura

```text
app/                 pantallas (expo-router, rutas protegidas por sesión)
src/calc/            lógica pura de cálculo con decimal.js (sin React), con pruebas en __tests__/
src/components/      piezas de UI reutilizables (ui/, calc/, inicio/)
src/db/              SQLite: una base por cuenta y una base de cuentas
src/lib/             catálogo, avisos, respaldo, PDF, validaciones
src/ui/              tema, paleta, preferencias, imágenes
assets/images/       ícono, cabeceras, estados vacíos, bienvenida e ilustraciones
legacy/              la versión Java original
```

La regla de la versión Java se mantiene: el modelo (`src/calc/`) no depende de la interfaz y cada cálculo tiene prueba.

## Pruebas

```bash
npx tsc --noEmit
npx expo lint
npx jest
```

Las pruebas cubren las operaciones de la versión Java, expresiones, científica, porcentajes, IVA e IT,
préstamos, ahorro, propinas, margen, monedas, unidades, fechas y feriados, aguinaldo y finiquito, los PDF
y que los datos de demostración coincidan con lo que calcula la app.

## Documentos

- [`docs/ROADMAP.md`](docs/ROADMAP.md): qué tiene la 2.0 y qué viene después.
- [`docs/AUDITORIA.md`](docs/AUDITORIA.md): cumplimiento de la especificación, la constitución y el roadmap.
- [`docs/specs/calculadora_basica.md`](docs/specs/calculadora_basica.md) y [`docs/constitution.md`](docs/constitution.md).
- [`docs/IMAGENES-CODEX.md`](docs/IMAGENES-CODEX.md): origen y prompts de cada imagen.

## Licencia

Sin licencia definida: todos los derechos reservados por defecto.
