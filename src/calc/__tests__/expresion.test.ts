import { dec, formatear } from '../decimal';
import { evaluar } from '../expresion';

const ev = (t: string, angulo: 'grados' | 'radianes' = 'grados') => formatear(evaluar(t, { angulo }));

describe('expresiones', () => {
  it('precedencia y paréntesis', () => {
    expect(ev('2+3×5')).toBe('17');
    expect(ev('(2+3)×5')).toBe('25');
    expect(ev('2^3^2')).toBe('512');
    expect(ev('-2^2')).toBe('-4');
    expect(ev('10÷4−0,5')).toBe('2');
    expect(ev('7 mod 3')).toBe('1');
  });
  it('decimales exactos', () => {
    expect(ev('0.1+0.2')).toBe('0.3');
    expect(ev('1-0.9')).toBe('0.1');
    expect(ev('0.1×3')).toBe('0.3');
  });
  it('porcentaje como en una calculadora de bolsillo', () => {
    expect(ev('200+10%')).toBe('220');
    expect(ev('200-15%')).toBe('170');
    expect(ev('50×10%')).toBe('5');
    expect(ev('25%')).toBe('0.25');
  });
  it('multiplicación implícita, constantes y paréntesis sin cerrar', () => {
    expect(ev('2(3+4)')).toBe('14');
    expect(ev('2π')).toBe('6.28318530717959');
    expect(ev('(1+2')).toBe('3');
    expect(formatear(evaluar('ans×2', { ans: dec(21) }))).toBe('42');
  });
  it('funciones científicas en grados y radianes', () => {
    expect(ev('sin(30)')).toBe('0.5');
    expect(ev('sin(180)')).toBe('0');
    expect(ev('cos(90)')).toBe('0');
    expect(ev('cos(π)', 'radianes')).toBe('-1');
    expect(ev('√16+∛27')).toBe('7');
    expect(ev('log(1000)')).toBe('3');
    expect(ev('ln(e)')).toBe('1');
    expect(ev('5!')).toBe('120');
    expect(ev('asin(1)')).toBe('90');
  });
  it('errores con mensaje', () => {
    expect(() => evaluar('5÷0')).toThrow('División por cero');
    expect(() => evaluar('2+')).toThrow('Expresión incompleta');
    expect(() => evaluar('2)')).toThrow('paréntesis de más');
    expect(() => evaluar('√(-4)')).toThrow('negativo');
    expect(() => evaluar('tan(90)')).toThrow('tangente');
    expect(() => evaluar('ln(0)')).toThrow('logaritmo');
    expect(() => evaluar('2.5!')).toThrow('factorial');
    expect(() => evaluar('')).toThrow('Escribe');
    expect(() => evaluar('ans')).toThrow('resultado anterior');
  });
});
