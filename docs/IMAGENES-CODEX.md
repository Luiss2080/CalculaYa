# Imágenes de CalculaYa

Todas las imágenes viven en `assets/images/<tipo>/` y se piden por nombre desde `src/ui/imagenes.ts`.
No tienen texto, letras ni marcas reales. La paleta es la de la app: verde azulado `#14B8A6` / `#0F766E`,
azul `#2563EB` y dorado `#FBBF24` como acento.

**Estado:** Codex estaba en su límite de uso cuando se rehízo la app (diciembre de 2026), así que **las 19 imágenes
se dibujaron a mano en SVG** y se convirtieron a PNG con `@resvg/resvg-js` (instalado solo en una carpeta temporal,
no en el proyecto). Los prompts de abajo sirven para regenerarlas con Codex u otra herramienta de imágenes,
manteniendo el nombre y el tamaño.

Estilo común para todos los prompts: *ilustración 3D suave estilo app fintech, colores verde azulado, azul y dorado,
fondo limpio, sombras suaves, sin texto, sin letras, sin números legibles, sin logotipos ni marcas.*

| Archivo | Tamaño | Estado | Prompt |
| --- | --- | --- | --- |
| marca/icon.png | 1024×1024 | Dibujada | Ícono de app: calculadora de bolsillo verde oscuro con teclas turquesa y una tecla dorada, una moneda dorada con estrella delante, fondo degradado verde azulado con brillo. |
| marca/adaptive-icon.png | 1024×1024 | Dibujada | La misma calculadora y moneda centradas, sobre fondo transparente, dentro del 66 % central. |
| marca/splash.png | 1284×2778 | Dibujada | Pantalla de carga vertical: fondo degradado verde azulado, calculadora con moneda al centro dentro de un círculo translúcido. |
| marca/favicon.png | 48×48 | Dibujada | Calculadora simplificada sobre cuadrado redondeado verde azulado. |
| cabeceras/cabecera-login.png | 1536×977 | Dibujada | Cielo claro turquesa; a la derecha flotan una calculadora, una tarjeta con gráfico de barras que sube, un billete sin texto, monedas apiladas, un signo de porcentaje y hojas verdes; abajo una ola blanca con borde verde azulado a azul. |
| cabeceras/cabecera-inicio.png | 1536×685 | Dibujada | Banda degradada verde oscuro a azul con siluetas translúcidas de calculadora, porcentaje y calendario, y dos monedas doradas a la derecha. |
| cabeceras/pie-login.png | 1536×466 | Dibujada | Olas suaves de menta a azul con pilas de monedas a la izquierda y hojas a la derecha. |
| decor/card-curve.png | 1000×400 | Dibujada | Curva decorativa verde azulado en la esquina inferior derecha, fondo transparente. |
| vacios/vacio-historial.png | 600×600 | Dibujada | Dos hojas de papel con renglones sobre un círculo menta. |
| vacios/vacio-favoritos.png | 600×600 | Dibujada | Calculadora inclinada y una estrella dorada sobre círculo menta. |
| vacios/vacio-busqueda.png | 600×600 | Dibujada | Calculadora con una lupa grande delante sobre círculo menta. |
| vacios/vacio-avisos.png | 600×600 | Dibujada | Campana verde azulado con badajo dorado y destellos. |
| vacios/vacio-ayuda.png | 600×600 | Dibujada | Círculo verde azulado con un signo de pregunta blanco y una moneda. |
| bienvenida/bienvenida-exacta.png | 800×800 | Dibujada | Calculadora grande, signo de porcentaje azul y moneda dorada: «cuentas exactas». |
| bienvenida/bienvenida-dinero.png | 800×800 | Dibujada | Billete sin texto, tarjeta con gráfico que sube y monedas apiladas: «tu dinero». |
| bienvenida/bienvenida-historial.png | 800×800 | Dibujada | Dos hojas con renglones (una con visto bueno) y un calendario: «tu historial». |
| ilustraciones/registro.png | 800×500 | Dibujada | Calculadora, gráfico, billete y moneda sobre óvalo menta. |
| ilustraciones/respaldo.png | 800×500 | Dibujada | Nube con flecha hacia arriba y una hoja con visto bueno. |
| ilustraciones/prestamo.png | 800×500 | Dibujada | Calendario, gráfico de barras, billete y monedas apiladas. |
