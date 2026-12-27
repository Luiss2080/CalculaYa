import { conMiles } from '../decimal';
import { diasEntre, diasHabiles, fechaParaCampo, feriadosBolivia, hoyISO, leerFechaTexto, pascua, proximoAniversario, sumarDias, sumarHabiles, tiempoEntre } from '../fechas';
import { aguinaldo, diasVacacion, finiquito } from '../laboral';
import { convertirUnidad } from '../unidades';

describe('fechas', () => {
  it('hoy en hora local', () => expect(hoyISO(new Date(2026, 11, 26, 23, 30))).toBe('2026-12-26'));
  it('días entre fechas y sumar días', () => {
    expect(diasEntre('2026-01-01', '2026-12-31')).toBe(364);
    expect(diasEntre('2024-02-28', '2024-03-01')).toBe(2);
    expect(sumarDias('2026-12-26', 10)).toBe('2027-01-05');
  });
  it('pascua y feriados móviles de Bolivia', () => {
    expect(pascua(2026)).toBe('2026-04-05');
    const f = feriadosBolivia(2026).map((x) => x.fecha);
    expect(f).toContain('2026-02-16');
    expect(f).toContain('2026-04-03');
    expect(f).toContain('2026-06-04');
  });
  it('días hábiles sin fines de semana ni feriados', () => {
    expect(diasHabiles('2026-12-21', '2026-12-28', false)).toBe(5);
    expect(diasHabiles('2026-12-21', '2026-12-28')).toBe(4);
  });
  it('edad o antigüedad', () => {
    expect(tiempoEntre('2020-03-15', '2026-12-26')).toEqual({ anos: 6, meses: 9, dias: 11 });
    expect(() => tiempoEntre('2026-01-02', '2026-01-01')).toThrow();
  });
});

describe('beneficios sociales', () => {
  it('aguinaldo completo y proporcional', () => {
    expect(aguinaldo(4000, 12).toFixed(2)).toBe('4000.00');
    expect(aguinaldo(4000, 6).toFixed(2)).toBe('2000.00');
    expect(aguinaldo(4000, 2).toFixed(2)).toBe('0.00');
  });
  it('vacaciones por antigüedad', () => {
    expect([0, 1, 5, 10].map(diasVacacion)).toEqual([0, 15, 20, 30]);
  });
  it('finiquito por despido sin preaviso', () => {
    const r = finiquito({ sueldos: [3000, 3000, 3000], ingreso: '2023-01-01', retiro: '2026-07-01', motivo: 'despido', diasVacacionPendientes: 15 });
    const m = Object.fromEntries(r.conceptos.map((c) => [c.clave, c.monto.toFixed(2)]));
    expect(m.indemnizacion).toBe('10500.00');
    expect(m.desahucio).toBe('9000.00');
    expect(m.aguinaldo).toBe('1500.00');
    expect(m.vacaciones).toBe('1500.00');
    expect(r.total.toFixed(2)).toBe('22500.00');
  });
  it('menos de 90 días no tiene indemnización', () => {
    expect(() => finiquito({ sueldos: [3000], ingreso: '2026-01-01', retiro: '2026-02-01', motivo: 'retiro', diasVacacionPendientes: 0 })).toThrow('90 días');
  });
});

describe('unidades y formato', () => {
  it('conversiones exactas', () => {
    expect(convertirUnidad(1, 'peso', 'quintal', 'arroba').toFixed(2)).toBe('4.00');
    expect(convertirUnidad(1, 'peso', 'lb', 'g').toFixed()).toBe('453.59237');
    expect(convertirUnidad(100, 'temperatura', 'c', 'f').toFixed()).toBe('212');
    expect(convertirUnidad(1, 'tiempo', 'h', 'min').toFixed()).toBe('60');
    expect(() => convertirUnidad(-300, 'temperatura', 'c', 'k')).toThrow();
  });
  it('miles con coma o punto decimal', () => {
    expect(conMiles(1234567.891)).toBe('1.234.567,89');
    expect(conMiles(1234567.891, 2, 'punto')).toBe('1,234,567.89');
    expect(conMiles(-5)).toBe('-5,00');
  });
});

describe('fechas escritas', () => {
  it('lee DD/MM/AAAA y AAAA-MM-DD', () => {
    expect(leerFechaTexto('5/3/2020')).toBe('2020-03-05');
    expect(leerFechaTexto('2026-12-26')).toBe('2026-12-26');
    expect(leerFechaTexto('31/02/2026')).toBeNull();
    expect(leerFechaTexto('hoy')).toBeNull();
    expect(fechaParaCampo('2026-12-26')).toBe('26/12/2026');
  });
});

describe('aniversarios y días hábiles', () => {
  it('próximo aniversario', () => {
    expect(proximoAniversario('1990-03-15', '2026-12-26')).toBe('2027-03-15');
    expect(proximoAniversario('1990-12-30', '2026-12-26')).toBe('2026-12-30');
  });
  it('sumar días hábiles salta fines de semana y feriados', () => {
    expect(sumarHabiles('2026-12-24', 1)).toBe('2026-12-28');
    expect(sumarHabiles('2026-12-24', 1, false)).toBe('2026-12-25');
    expect(sumarHabiles('2026-12-28', -1)).toBe('2026-12-24');
  });
});
