import { planDePagos } from '../../calc/prestamo';
import { proyectar } from '../../calc/ahorro';
import { escapar, htmlAhorro, htmlPrestamo } from '../documentos';

describe('PDF', () => {
  it('escapa el texto de la persona', () => expect(escapar('<b>"Moto" & casa</b>')).toBe('&lt;b&gt;&quot;Moto&quot; &amp; casa&lt;/b&gt;'));
  it('la tabla del préstamo tiene una fila por cuota y el total', () => {
    const plan = planDePagos({ monto: 10000, tasaAnual: 12, pagos: 12 });
    const html = htmlPrestamo({ titulo: 'Moto <nueva>', monto: 'Bs 10.000', tasa: '12 %', plazo: '12 meses', sistema: 'francés', frecuencia: 'mensuales', tea: '12,68 %' }, plan, '2026-12-26');
    expect(html.match(/<tr><td>\d+<\/td>/g)).toHaveLength(12);
    expect(html).toContain('Moto &lt;nueva&gt;');
    expect(html).toContain('Bs 888,49');
    expect(html).toContain('Bs 10.661,86');
  });
  it('la proyección de ahorro tiene una fila por año', () => {
    const p = proyectar({ inicial: 1000, deposito: 100, tasaAnual: 5, anos: 3 });
    const html = htmlAhorro('Viaje', [{ etiqueta: 'Final', valor: 'Bs 1' }], p.filas, '2026-12-26');
    expect(html.match(/<td>Año \d+<\/td>/g)).toHaveLength(3);
  });
});
