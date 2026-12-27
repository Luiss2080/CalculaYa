import { proyectar } from '../../calc/ahorro';
import { conMiles } from '../../calc/decimal';
import { evaluar } from '../../calc/expresion';
import { planDePagos } from '../../calc/prestamo';
import { HISTORIAL_DEMO } from '../demo';

/** Los resultados de la demostración deben coincidir con lo que calcula la app. */
describe('datos de demostración', () => {
  const todos = Object.values(HISTORIAL_DEMO).flat().map(([, , r]) => r);
  const buscar = (titulo: string) => todos.find((r) => r.titulo === titulo)!;

  it('préstamos', () => {
    expect(buscar('Crédito para la moto').resultado).toBe(`Bs ${conMiles(planDePagos({ monto: 12000, tasaAnual: 14, pagos: 24 }).cuotaInicial)} por mes`);
    expect(buscar('Crédito para mercadería').resultado).toBe(`Bs ${conMiles(planDePagos({ monto: 30000, tasaAnual: 18, pagos: 12 }).cuotaInicial)} por mes`);
  });
  it('ahorro', () => {
    expect(buscar('Ahorro para el viaje').resultado).toBe(`Bs ${conMiles(proyectar({ inicial: 0, deposito: 300, tasaAnual: 4, anos: 2 }).final)}`);
  });
  it('calculadora básica', () => {
    expect(conMiles(evaluar('45,5+32+18×2'), 1)).toBe('113,5');
    expect(conMiles(evaluar('1250+830,5+412−150'), 1)).toBe('2.342,5');
  });
});
