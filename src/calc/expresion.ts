/**
 * Evaluador de expresiones con precedencia y paréntesis, todo con decimales exactos.
 * Precedencia: paréntesis y funciones → «!» y «%» → potencia (de derecha a izquierda) → signo →
 * × ÷ mod (y multiplicación implícita: 2π, 3(4+1)) → + −.
 * Porcentaje como en las calculadoras de bolsillo: 200 + 10% = 220, 200 − 10% = 180, 50 × 10% = 5.
 */
import { D, dec, ErrorCalculo, finito, type Dec } from './decimal';
import { aplicarFuncion, factorial, type Angulo } from './funciones';
import { dividir, modulo, potencia } from './operaciones';
import { separar, type Token } from './tokens';

export type Opciones = { angulo?: Angulo; ans?: Dec | null };
type Valor = { v: Dec; pct: boolean };

class Lector {
  private i = 0;
  constructor(
    private readonly tokens: Token[],
    private readonly op: Required<Opciones>,
  ) {}

  private ver = () => this.tokens[this.i];
  private avanzar = () => this.tokens[this.i++];
  fin = () => this.i >= this.tokens.length;

  suma(): Valor {
    let izq = this.producto();
    for (let t = this.ver(); t?.tipo === 'op' && (t.valor === '+' || t.valor === '-'); t = this.ver()) {
      this.avanzar();
      const der = this.producto();
      const parte = der.pct ? izq.v.times(der.v) : der.v;
      izq = { v: t.valor === '+' ? izq.v.plus(parte) : izq.v.minus(parte), pct: false };
    }
    return izq;
  }

  private empiezaPrimario(t: Token | undefined): boolean {
    return !!t && (t.tipo === 'num' || t.tipo === 'abre' || t.tipo === 'const' || t.tipo === 'fn');
  }

  private producto(): Valor {
    let izq = this.signo();
    for (;;) {
      const t = this.ver();
      if (t?.tipo === 'op' && (t.valor === '*' || t.valor === '/' || t.valor === 'mod')) {
        this.avanzar();
        const der = this.signo();
        const v = t.valor === '*' ? izq.v.times(der.v) : t.valor === '/' ? dividir(izq.v, der.v) : modulo(izq.v, der.v);
        izq = { v, pct: false };
      } else if (this.empiezaPrimario(t)) {
        izq = { v: izq.v.times(this.signo().v), pct: false };
      } else return izq;
    }
  }

  private signo(): Valor {
    const t = this.ver();
    if (t?.tipo === 'op' && (t.valor === '-' || t.valor === '+')) {
      this.avanzar();
      const r = this.signo();
      return t.valor === '-' ? { v: r.v.neg(), pct: r.pct } : r;
    }
    return this.potencia();
  }

  private potencia(): Valor {
    const base = this.posfijo();
    const t = this.ver();
    if (t?.tipo === 'op' && t.valor === '^') {
      this.avanzar();
      const exp = this.signo();
      return { v: potencia(base.v, exp.v), pct: false };
    }
    return base;
  }

  private posfijo(): Valor {
    let r = this.primario();
    for (let t = this.ver(); t?.tipo === 'post'; t = this.ver()) {
      this.avanzar();
      r = t.valor === '!' ? { v: factorial(r.v), pct: false } : { v: r.v.div(100), pct: true };
    }
    return r;
  }

  private primario(): Valor {
    const t = this.avanzar();
    if (!t) throw new ErrorCalculo('Expresión incompleta');
    switch (t.tipo) {
      case 'num':
        return { v: new D(t.valor), pct: false };
      case 'const':
        if (t.valor === 'pi') return { v: D.acos(-1), pct: false };
        if (t.valor === 'e') return { v: D.exp(1), pct: false };
        if (!this.op.ans) throw new ErrorCalculo('Todavía no hay un resultado anterior');
        return { v: this.op.ans, pct: false };
      case 'abre': {
        const r = this.suma();
        // Los paréntesis que quedan abiertos al final se cierran solos.
        if (this.ver()?.tipo === 'cierra') this.avanzar();
        else if (!this.fin()) throw new ErrorCalculo('Falta cerrar un paréntesis');
        return { v: r.v, pct: false };
      }
      case 'fn': {
        const arg = this.ver()?.tipo === 'abre' ? this.primario() : this.posfijo();
        return { v: aplicarFuncion(t.valor, arg.v, this.op.angulo), pct: false };
      }
      default:
        throw new ErrorCalculo('Expresión incompleta');
    }
  }
}

/** Evalúa la expresión; lanza ErrorCalculo con un mensaje claro si no se puede. */
export function evaluar(texto: string, opciones: Opciones = {}): Dec {
  const tokens = separar(texto);
  if (!tokens.length) throw new ErrorCalculo('Escribe una operación');
  const lector = new Lector(tokens, { angulo: opciones.angulo ?? 'grados', ans: opciones.ans ?? null });
  const r = lector.suma();
  if (!lector.fin()) throw new ErrorCalculo('Hay un paréntesis de más');
  return finito(r.v);
}

/** Igual que evaluar, pero sin lanzar: para la vista previa mientras se escribe. */
export function intentar(texto: string, opciones: Opciones = {}): Dec | null {
  try {
    return evaluar(texto, opciones);
  } catch {
    return null;
  }
}

export { dec };
