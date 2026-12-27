import { redondo, bs } from '../pruebas/utiles';
import { anosParaDuplicar, depositoParaMeta, proyectar } from '../ahorro';
import { agregarIva, creditoFiscal, desglosarConIva, facturarParaRecibir } from '../impuestos';
import { analizar, precioConFactura, precioPorMargen, precioPorRecargo, puntoEquilibrio } from '../margen';
import { convertir, cruzada } from '../monedas';
import { antesDelAumento, descuento, porcentajeDe, queParte, variacion } from '../porcentajes';
import { cuotaFrancesa, montoPosible, planDePagos, tasaEfectivaAnual } from '../prestamo';
import { dividirCuenta, repartoExacto } from '../propinas';

describe('porcentajes y descuentos', () => {
  it('porcentajes básicos', () => {
    expect(bs(porcentajeDe(15, 80))).toBe('12.00');
    expect(bs(queParte(30, 120))).toBe('25.00');
    expect(bs(variacion(80, 100))).toBe('25.00');
    expect(bs(antesDelAumento(115, 15))).toBe('100.00');
  });
  it('descuentos encadenados: 20 % + 10 % = 28 %', () => {
    const d = descuento(100, [20, 10]);
    expect(bs(d.final)).toBe('72.00');
    expect(bs(d.porcentajeTotal)).toBe('28.00');
    expect(() => descuento(100, [120])).toThrow();
  });
});

describe('impuestos de Bolivia', () => {
  it('desglosa el IVA incluido en el precio', () => {
    const d = desglosarConIva(113, true);
    expect(bs(d.iva)).toBe('14.69');
    expect(bs(d.neto)).toBe('98.31');
    expect(bs(d.it)).toBe('3.39');
    expect(bs(d.queda)).toBe('94.92');
  });
  it('agrega IVA a un neto y calcula cuánto facturar', () => {
    expect(bs(agregarIva(87).total)).toBe('100.00');
    expect(bs(facturarParaRecibir(84).total)).toBe('100.00');
    expect(bs(creditoFiscal(500))).toBe('65.00');
  });
});

describe('préstamos', () => {
  it('cuota francesa conocida: 10 000 al 12 % anual en 12 meses', () => {
    expect(bs(cuotaFrancesa(10000, '0.01', 12))).toBe('888.49');
    const p = planDePagos({ monto: 10000, tasaAnual: 12, pagos: 12 });
    expect(p.filas).toHaveLength(12);
    expect(p.filas[11].saldo.isZero()).toBe(true);
    expect(bs(p.filas[0].interes)).toBe('100.00');
    expect(bs(p.totalInteres)).toBe('661.86');
  });
  it('sistema alemán y tasa cero', () => {
    const a = planDePagos({ monto: 1200, tasaAnual: 12, pagos: 12, sistema: 'aleman' });
    expect(bs(a.filas[0].cuota)).toBe('112.00');
    expect(bs(a.filas[11].cuota)).toBe('101.00');
    const cero = planDePagos({ monto: 1000, tasaAnual: 0, pagos: 3 });
    expect(cero.filas.map((f) => bs(f.cuota))).toEqual(['333.33', '333.33', '333.34']);
  });
  it('tasa efectiva y monto posible', () => {
    expect(bs(tasaEfectivaAnual(12))).toBe('12.68');
    expect(bs(montoPosible(cuotaFrancesa(10000, '0.01', 12), 12, 12))).toBe('10000.00');
    expect(() => planDePagos({ monto: 0, tasaAnual: 10, pagos: 12 })).toThrow();
  });
});

describe('ahorro', () => {
  it('interés compuesto anual sin depósitos', () => {
    expect(bs(proyectar({ inicial: 1000, deposito: 0, tasaAnual: 10, anos: 2, capitalizacion: 'anual' }).final)).toBe('1210.00');
  });
  it('depósitos mensuales y meta', () => {
    const p = proyectar({ inicial: 0, deposito: 100, tasaAnual: 0, anos: 1 });
    expect(bs(p.final)).toBe('1200.00');
    expect(bs(depositoParaMeta(1200, 0, 0, 1))).toBe('100.00');
    expect(bs(redondo(anosParaDuplicar(8).regla72))).toBe('9.00');
  });
});

describe('monedas, propinas y margen', () => {
  it('convierte con tasas propias', () => {
    expect(bs(convertir(100, { bs: '6.96' }, { bs: '1' }))).toBe('696.00');
    expect(bs(convertir(696, { bs: '1' }, { bs: '6.96' }))).toBe('100.00');
    expect(bs(cruzada({ bs: '7.5' }, { bs: '6.96' }))).toBe('1.08');
  });
  it('divide la cuenta con propina y redondeo', () => {
    const c = dividirCuenta(250, 10, 3, 'entero');
    expect(bs(c.total)).toBe('275.00');
    expect(bs(c.porPersona)).toBe('92.00');
    expect(bs(c.sobrante)).toBe('1.00');
    expect(repartoExacto(100, 3).map((x) => bs(x))).toEqual(['33.34', '33.33', '33.33']);
  });
  it('margen, recargo y precio sugerido', () => {
    const a = analizar(70, 100);
    expect(bs(a.margen)).toBe('30.00');
    expect(bs(a.recargo)).toBe('42.86');
    expect(bs(precioPorMargen(70, 30).precio)).toBe('100.00');
    expect(bs(precioPorRecargo(70, 30).precio)).toBe('91.00');
    expect(bs(precioConFactura(87))).toBe('100.00');
    expect(puntoEquilibrio(3000, 70, 100).toNumber()).toBe(100);
  });
});
