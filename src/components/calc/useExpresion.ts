import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import type { Dec } from '../../calc/decimal';
import { evaluar, intentar } from '../../calc/expresion';
import { guardarRegistro } from '../../db/historial';
import type { ClaveCalc } from '../../lib/catalogo';
import { useNumeros } from '../../ui/numeros';
import { usePreferencias } from '../../ui/preferencias';

export type Linea = { expresion: string; resultado: string };

const FUNCION_FINAL = /(asin|acos|atan|sin|cos|tan|log|ln|√|∛|abs|exp)\($/;
const OPERADOR = /[+−×÷^]$|mod$/;

/**
 * Estado de la calculadora de expresiones: lo que se escribe, la vista previa, el resultado
 * con «=», el último resultado (Ans) y la cinta de cuentas de esta sesión.
 */
export function useExpresion(calc: ClaveCalc) {
  const db = useSQLiteContext();
  const prefs = usePreferencias();
  const { num } = useNumeros();
  const [expr, setExpr] = useState('');
  const [resultado, setResultado] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ans, setAns] = useState<Dec | null>(null);
  const [cinta, setCinta] = useState<Linea[]>([]);
  const opciones = { angulo: prefs.angulo, ans };

  const insertar = useCallback(
    (t: string) => {
      setError(null);
      setExpr((e) => {
        // Tras «=»: un operador sigue desde el resultado; un número empieza una cuenta nueva.
        if (resultado !== null) {
          setResultado(null);
          return /^[+−×÷^%!]|^mod/.test(t) ? `Ans${t}` : t;
        }
        if (OPERADOR.test(e) && /^[+×÷^]/.test(t)) return e.replace(OPERADOR, '') + t;
        return (e + t).slice(0, 300);
      });
    },
    [resultado],
  );

  const borrar = useCallback(() => {
    setError(null);
    setResultado(null);
    setExpr((e) => {
      const f = FUNCION_FINAL.exec(e) ?? /(mod|Ans|π)$/.exec(e);
      return f ? e.slice(0, -f[0].length) : e.slice(0, -1);
    });
  }, []);

  const limpiar = useCallback(() => {
    setExpr('');
    setResultado(null);
    setError(null);
  }, []);

  const igual = useCallback(async () => {
    if (!expr.trim()) return;
    try {
      const v = evaluar(expr, opciones);
      const texto = num(v);
      setResultado(texto);
      setAns(v);
      setCinta((c) => [{ expresion: expr, resultado: texto }, ...c].slice(0, 30));
      if (prefs.guardarAlIgual) {
        await guardarRegistro(db, { calculadora: calc, titulo: calc === 'cientifica' ? 'Cálculo científico' : 'Cálculo', expresion: expr, resultado: texto }).catch(() => undefined);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo calcular');
    }
    // opciones cambia con ans y el ángulo; num con el separador.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expr, ans, prefs.angulo, prefs.guardarAlIgual, num, db, calc]);

  const previa = resultado === null && expr ? intentar(expr, opciones) : null;

  return {
    expr,
    setExpr: (t: string) => {
      setExpr(t);
      setResultado(null);
      setError(null);
    },
    resultado,
    error,
    previa: previa ? num(previa) : null,
    ans,
    cinta,
    insertar,
    borrar,
    limpiar,
    igual,
  };
}
