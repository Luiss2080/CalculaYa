/**
 * Catálogo central de imágenes. Las pantallas piden las imágenes por nombre desde aquí,
 * así un cambio de archivo se hace en un solo lugar. Organización en assets/images/:
 * marca/ (ícono, splash, PDF), cabeceras/, decor/, bienvenida/, ilustraciones/ y vacios/.
 */
export const imagenes = {
  logo: require('../../assets/images/marca/icon.png'),
  cabeceraLogin: require('../../assets/images/cabeceras/cabecera-login.png'),
  pieLogin: require('../../assets/images/cabeceras/pie-login.png'),
  cabeceraInicio: require('../../assets/images/cabeceras/cabecera-inicio.png'),
  curva: require('../../assets/images/decor/card-curve.png'),
  vacios: {
    historial: require('../../assets/images/vacios/vacio-historial.png'),
    favoritos: require('../../assets/images/vacios/vacio-favoritos.png'),
    busqueda: require('../../assets/images/vacios/vacio-busqueda.png'),
    avisos: require('../../assets/images/vacios/vacio-avisos.png'),
    ayuda: require('../../assets/images/vacios/vacio-ayuda.png'),
  },
  bienvenida: {
    exacta: require('../../assets/images/bienvenida/bienvenida-exacta.png'),
    dinero: require('../../assets/images/bienvenida/bienvenida-dinero.png'),
    historial: require('../../assets/images/bienvenida/bienvenida-historial.png'),
  },
  ilustraciones: {
    bienvenida: require('../../assets/images/ilustraciones/registro.png'),
    respaldo: require('../../assets/images/ilustraciones/respaldo.png'),
    prestamo: require('../../assets/images/ilustraciones/prestamo.png'),
  },
} as const;

/** Proporciones (ancho ÷ alto) de las cabeceras. */
export const proporciones = { cabeceraLogin: 1536 / 977, cabeceraInicio: 1536 / 685, pieLogin: 1536 / 466 } as const;
