import type { Shape } from "./types";

// Redondear evita diferencias de decimales entre el servidor y el navegador.
const n = (value: number) => Number(value.toFixed(1));
const rad = (deg: number) => (deg * Math.PI) / 180;

export const circle = (x: number, y: number, r: number) =>
  `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 0 ${n(r * 2)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-r * 2)} 0Z`;

/** Repite una figura girándola alrededor del centro. */
export const around = (count: number, shape: Shape, offset = 0): Shape[] =>
  Array.from({ length: count }, (_, i) => ({
    ...shape,
    transform: `rotate(${n(offset + (360 / count) * i)})`,
  }));

/** Abanico de puntos que se afinan al alejarse: la sombra clásica de puntillismo. */
export function dotwork(options: {
  x: number;
  y: number;
  from: number;
  to: number;
  inner: number;
  outer: number;
  rows?: number;
  size?: number;
}): Shape {
  const { x, y, from, to, inner, outer, rows = 10, size = 2 } = options;
  let d = "";
  for (let row = 0; row < rows; row++) {
    const t = row / (rows - 1);
    const radius = inner + (outer - inner) * t;
    const step = 4.5 + t * 5;
    const count = Math.max(2, Math.round((rad(to - from) * radius) / step));
    for (let i = 0; i < count; i++) {
      const angle = rad(from + ((to - from) * (i + (row % 2) / 2)) / count);
      d += circle(
        x + Math.cos(angle) * radius,
        y + Math.sin(angle) * radius,
        size * (1 - t * 0.7),
      );
    }
  }
  return { d, solid: true, inkOnly: true };
}

/** Rayos rectos entre dos radios. */
export const ray = (inner: number, outer: number) => `M0 ${-inner}V${-outer}`;
