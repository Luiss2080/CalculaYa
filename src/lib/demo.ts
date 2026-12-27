/** Cuentas y datos de demostración (ficticios, sin marcas reales). */
import type { Ionicons } from '@expo/vector-icons';

import type { NuevoRegistro } from '../db/historial';
import type { Rol } from './roles';

export type CuentaDemoDatos = {
  usuario: string;
  clave: string;
  nombre: string;
  rol: Rol;
  espacio: string;
  /** Texto corto del chip de acceso rápido. */
  etiqueta: string;
  detalle: string;
  icono: keyof typeof Ionicons.glyphMap;
};

export const CLAVE_DEMO = 'calcula123';

export const CUENTAS_DEMO: CuentaDemoDatos[] = [
  { usuario: 'ana', clave: CLAVE_DEMO, nombre: 'Ana Gutiérrez', rol: 'personal', espacio: 'demo-ana', etiqueta: 'Ana', detalle: 'Uso personal', icono: 'person' },
  { usuario: 'mario', clave: CLAVE_DEMO, nombre: 'Mario Quispe', rol: 'comercio', espacio: 'demo-mario', etiqueta: 'Mario', detalle: 'Comerciante', icono: 'storefront' },
  { usuario: 'lucia', clave: CLAVE_DEMO, nombre: 'Lucía Vargas', rol: 'personal', espacio: 'vacia', etiqueta: 'Lucía', detalle: 'Cuenta nueva', icono: 'sparkles' },
];

/** [días atrás, hora, registro]. */
type Semilla = [number, string, NuevoRegistro & { fijado?: boolean }];

export const HISTORIAL_DEMO: Record<string, Semilla[]> = {
  'demo-ana': [
    [0, '09:12', { calculadora: 'basica', titulo: 'Compras del mercado', expresion: '45,5+32+18×2', resultado: '113,5', nota: 'Feria del sábado', fijado: true }],
    [0, '10:40', { calculadora: 'porcentajes', titulo: 'Descuento de zapatos', expresion: 'Bs 380 con 25 % de descuento', resultado: 'Bs 285,00', datos: { modo: 'descuento', precio: '380', d1: '25', d2: '' } }],
    [1, '19:05', { calculadora: 'propinas', titulo: 'Cena con amigas', expresion: 'Bs 420 + 10 % entre 4', resultado: 'Bs 115,50 cada una', datos: { consumo: '420', propina: '10', personas: '4', redondeo: 'medio' } }],
    [2, '12:30', { calculadora: 'monedas', titulo: 'Pago en dólares', expresion: '150 USD a BOB', resultado: 'Bs 1.044,00', datos: { monto: '150', de: 'USD', a: 'BOB' } }],
    [3, '08:15', { calculadora: 'prestamo', titulo: 'Crédito para la moto', expresion: 'Bs 12.000 al 14 % en 24 meses', resultado: 'Bs 576,15 por mes', datos: { monto: '12000', tasa: '14', plazo: '24', sistema: 'frances', frecuencia: 'mensual' }, fijado: true }],
    [5, '21:00', { calculadora: 'ahorro', titulo: 'Ahorro para el viaje', expresion: 'Bs 300 al mes al 4 % por 2 años', resultado: 'Bs 7.482,87', datos: { inicial: '0', deposito: '300', tasa: '4', anos: '2', capitalizacion: 'mensual' } }],
    [6, '16:20', { calculadora: 'fechas', titulo: 'Días hasta las vacaciones', expresion: 'De hoy al 15 de enero', resultado: '20 días' }],
    [9, '11:00', { calculadora: 'cientifica', titulo: 'Tarea de trigonometría', expresion: 'sin(30)+cos(60)', resultado: '1' }],
  ],
  'demo-mario': [
    [0, '08:30', { calculadora: 'margen', titulo: 'Precio del arroz por arroba', expresion: 'Costo Bs 120 con 25 % de margen', resultado: 'Bs 160,00', datos: { modo: 'margen', costo: '120', valor: '25' }, fijado: true }],
    [0, '09:45', { calculadora: 'impuestos', titulo: 'Factura de la venta grande', expresion: 'Bs 2.500 con IVA incluido', resultado: 'IVA Bs 325,00', datos: { modo: 'desglosar', monto: '2500', conIt: true } }],
    [1, '15:10', { calculadora: 'unidades', titulo: 'Quintales a kilos', expresion: '8 qq a kg', resultado: '368 kg', datos: { categoria: 'peso', valor: '8', de: 'quintal', a: 'kg' } }],
    [1, '17:30', { calculadora: 'basica', titulo: 'Caja del día', expresion: '1250+830,5+412−150', resultado: '2.342,5', nota: 'Faltó contar monedas' }],
    [3, '10:00', { calculadora: 'porcentajes', titulo: 'Rebaja por mayor', expresion: 'Bs 900 con 10 % + 5 %', resultado: 'Bs 769,50', datos: { modo: 'descuento', precio: '900', d1: '10', d2: '5' } }],
    [4, '18:40', { calculadora: 'laboral', titulo: 'Aguinaldo del ayudante', expresion: 'Sueldo Bs 3.300, 12 meses', resultado: 'Bs 3.300,00', datos: { modo: 'aguinaldo', sueldo: '3300', meses: '12' } }],
    [7, '12:00', { calculadora: 'prestamo', titulo: 'Crédito para mercadería', expresion: 'Bs 30.000 al 18 % en 12 meses', resultado: 'Bs 2.750,40 por mes', datos: { monto: '30000', tasa: '18', plazo: '12', sistema: 'frances', frecuencia: 'mensual' } }],
  ],
};
