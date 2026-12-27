/** Las 15 pruebas de la versión Java (OperacionesTest.java) más los escenarios de la especificación. */
import { dec, ErrorCalculo, formatear, leerNumero } from '../decimal';
import { operar } from '../operaciones';

const f = (op: Parameters<typeof operar>[0], a: string, b: string) => formatear(operar(op, a, b));

describe('dos operandos (legacy)', () => {
  it('suma exacta: 0.1 + 0.2 = 0.3', () => expect(f('sumar', '0.1', '0.2')).toBe('0.3'));
  it('resta, multiplicación y división', () => {
    expect(f('restar', '5', '7.5')).toBe('-2.5');
    expect(f('multiplicar', '1.1', '1.1')).toBe('1.21');
    expect(f('dividir', '1', '3')).toBe('0.333333333333333');
    expect(f('dividir', '10', '4')).toBe('2.5');
  });
  it('división y módulo por cero dan error', () => {
    expect(() => operar('dividir', '5', '0')).toThrow(ErrorCalculo);
    expect(() => operar('modulo', '5', '0')).toThrow('Módulo por cero');
  });
  it('módulo con el signo del dividendo y decimales exactos', () => {
    expect(f('modulo', '-7', '3')).toBe('-1');
    expect(f('modulo', '7', '-3')).toBe('1');
    expect(f('modulo', '0.3', '0.1')).toBe('0');
  });
  it('potencia entera exacta, negativa y casos de error', () => {
    expect(f('potencia', '2', '10')).toBe('1024');
    expect(f('potencia', '2', '-2')).toBe('0.25');
    expect(f('potencia', '1.1', '2')).toBe('1.21');
    expect(f('potencia', '9', '0.5')).toBe('3');
    expect(() => operar('potencia', '0', '-1')).toThrow('Cero elevado a exponente negativo');
    expect(() => operar('potencia', '-8', '0.5')).toThrow(ErrorCalculo);
  });
  it('formato: sin ceros sobrantes y notación científica fuera de −7..15', () => {
    expect(formatear(dec('5.0'))).toBe('5');
    expect(formatear(dec('0'))).toBe('0');
    expect(formatear(dec('1e16'))).toBe('1E16');
    expect(formatear(dec('123456789012345'))).toBe('123456789012345');
    expect(formatear(dec('0.00000001'))).toBe('1E-8');
    expect(formatear(dec('0.0000001'))).toBe('0.0000001');
  });
  it('lee números con coma o punto', () => {
    expect(leerNumero('1.234,5')?.toString()).toBe('1234.5');
    expect(leerNumero('1,234.5')?.toString()).toBe('1234.5');
    expect(leerNumero('3,5')?.toString()).toBe('3.5');
    expect(leerNumero('-')).toBeNull();
    expect(leerNumero('.')).toBeNull();
    expect(leerNumero('')).toBeNull();
  });
});
