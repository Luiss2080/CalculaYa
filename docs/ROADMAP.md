# Roadmap de CalculaYa 2.0

De calculadora Java de dos operandos a una suite de calculadoras del día a día para Bolivia
(React Native + Expo + NativeWind, aritmética decimal exacta con decimal.js, todo sin conexión).

## Hecho

- [x] Versión Java conservada en `legacy/`; su lógica (6 operaciones, formato, potencia, errores) portada a `src/calc/`.
- [x] Calculadora con expresiones, paréntesis, porcentaje de bolsillo, Ans y cinta de operaciones.
- [x] Calculadora científica (grados o radianes, raíces, logaritmos, factorial, constantes).
- [x] Calculadora exacta de dos valores (la de la versión Java, con Limpiar y aviso de campos vacíos).
- [x] Historial persistente con notas, fijados, búsqueda, filtros, deshacer y volver a calcular.
- [x] Porcentajes y descuentos (sucesivos, aumento, variación, precio antes del aumento).
- [x] IVA 13 % e IT 3 %: desglosar, agregar, facturar para recibir un neto y crédito fiscal.
- [x] Conversor de monedas con tipos de cambio que escribe la persona (sin cotizaciones en vivo) y aviso de tasa vieja.
- [x] Conversor de unidades (8 tipos, con arroba, quintal y vara).
- [x] Préstamos: sistema francés y alemán, frecuencias, tabla de amortización, tasa efectiva, «¿cuánto me prestan?» y PDF.
- [x] Ahorro e interés compuesto: proyección por año, gráfico, meta mensual, regla del 72 y PDF.
- [x] Propinas y cuenta dividida con redondeo y reparto al centavo.
- [x] Margen y precio de venta: margen, recargo, precio con factura y punto de equilibrio.
- [x] Aguinaldo y finiquito básicos (indemnización, desahucio, aguinaldo proporcional, vacaciones).
- [x] Fechas: días corridos y hábiles con feriados de Bolivia, sumar días, edad o antigüedad.
- [x] Inicio con favoritas, buscador, tipos de cambio, recientes y próximo feriado; pantalla de todas las calculadoras.
- [x] Fórmula CrucePass: acceso con «Acceso rápido de prueba», registro con perfil, cuenta, preferencias (tema y texto),
      avisos, ayuda, reclamos, respaldo, estadísticas, términos, «Acerca de» y bienvenida de 3 pasos.
- [x] Modo oscuro real y diseño para celular y tablet.
- [x] Pruebas de toda la lógica de cálculo, de los PDF y de los datos de demostración.

## Después

- [ ] Widgets de calculadora rápida en la pantalla de inicio del teléfono.
- [ ] Exportar el historial a hoja de cálculo.
- [ ] Más feriados departamentales (hoy solo nacionales).
