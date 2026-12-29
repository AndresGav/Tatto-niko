/** Dibujos que la máquina tatúa con el scroll (ver components/tattoo-stage.tsx). */

export type Step = {
  d: string;
  /** Más piezas del mismo paso: cada una tapa a la anterior. */
  more?: string[];
  width?: number;
  /** Tapa lo que queda detrás, para que las piezas se superpongan sin transparentarse. */
  opaque?: boolean;
  /** Relleno sólido en vez de línea. */
  solid?: boolean;
  /**
   * Sin barrido, la aguja recorre `d`. Con barrido, recorre esta otra ruta y va
   * descubriendo `d` a su paso: sirve para sombras y para muchos trazos pequeños.
   */
  sweep?: { d: string; width: number };
};

export type Tattoo = {
  id: string;
  viewBox: string;
  /** En orden de profundidad: lo primero queda al fondo. */
  steps: Step[];
  /** Orden en que se tatúan, como índices de `steps`. */
  sequence: number[];
  /** Cuántos pasos de `sequence` ya están entintados al abrir la página. */
  ready: number;
};

export type Point = [number, number];

// Redondear evita diferencias de decimales entre el servidor y el navegador.
const n = (value: number) => Number(value.toFixed(1));
export const xy = ([x, y]: Point) => `${n(x)} ${n(y)}`;

/** Curva suave que pasa por todos los puntos. */
export function curve(points: Point[], move = true): string {
  let d = move ? `M${xy(points[0])}` : "";
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i - 1] ?? points[i];
    const b = points[i];
    const c = points[i + 1];
    const e = points[i + 2] ?? c;
    d += `C${xy([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6])} ${xy([
      c[0] - (e[0] - b[0]) / 6,
      c[1] - (e[1] - b[1]) / 6,
    ])} ${xy(c)}`;
  }
  return d;
}

export const polar = ([x, y]: Point, deg: number, radius: number): Point => [
  x + Math.cos((deg * Math.PI) / 180) * radius,
  y + Math.sin((deg * Math.PI) / 180) * radius,
];

/** Junta las piezas por nombre. El orden de `pieces` es la profundidad y `turns`, el del tatuado;
    `ready` son las que ya vienen tatuadas. */
export function compose(
  id: string,
  viewBox: string,
  pieces: Record<string, Step[]>,
  turns: string[],
  ready: string[] = [],
): Tattoo {
  const steps: Step[] = [];
  const indexes: Record<string, number[]> = {};
  for (const [name, list] of Object.entries(pieces)) {
    indexes[name] = list.map((step) => steps.push(step) - 1);
  }
  const order = (names: string[]) => names.flatMap((name) => indexes[name]);
  return { id, viewBox, steps, sequence: order([...ready, ...turns]), ready: order(ready).length };
}
