import { Hoja, FilaDato, TituloSeccion } from '../ui';

export type FilaDesglose = { etiqueta: string; valor: string; destacado?: boolean; color?: string };

/** Detalle del cálculo en filas (etiqueta y valor), con título de sección. */
export function Desglose({ titulo, subtitulo, filas }: { titulo: string; subtitulo?: string; filas: FilaDesglose[] }) {
  if (!filas.length) return null;
  return (
    <Hoja className="gap-xs">
      <TituloSeccion titulo={titulo} subtitulo={subtitulo} />
      {filas.map((f, i) => (
        <FilaDato key={f.etiqueta} etiqueta={f.etiqueta} valor={f.valor} destacado={f.destacado} color={f.color} separador={i < filas.length - 1} />
      ))}
    </Hoja>
  );
}
