import { compose, curve, polar, xy, type Point, type Step } from "./tattoo";

const center: Point = [250, 235];

/** Pétalo alargado con punta, girado `deg` y un poco curvado por `lean`. */
function petal(deg: number, inner: number, outer: number, width: number, lean: number) {
  const at = (along: number, across: number): Point => {
    const radius = inner + (outer - inner) * along;
    const p = polar(center, deg + lean * along * along, radius);
    return polar(p, deg + lean * along + 90, across * width);
  };
  return `M${xy(at(0, -0.35))}C${xy(at(0.3, -1.05))} ${xy(at(0.72, -1.15))} ${xy(at(1, 0))}C${xy(at(0.72, 1.15))} ${xy(at(0.3, 1.05))} ${xy(at(0, 0.35))}`;
}

/** Nervadura del pétalo. */
function vein(deg: number, inner: number, outer: number, lean: number) {
  const at = (along: number) => polar(center, deg + lean * along * along, inner + (outer - inner) * along);
  return curve([at(0.5), at(0.65), at(0.82)]);
}

const layers = [
  { count: 18, inner: 104, outer: 205, width: 19, lean: 9, offset: 4 },
  { count: 15, inner: 76, outer: 162, width: 18, lean: -8, offset: 10 },
  { count: 12, inner: 46, outer: 120, width: 17, lean: 9, offset: 0 },
  { count: 9, inner: 18, outer: 80, width: 14, lean: -10, offset: 12 },
  { count: 6, inner: 4, outer: 44, width: 10, lean: 14, offset: 30 },
].map((layer) => ({
  ...layer,
  angles: Array.from({ length: layer.count }, (_, i) => layer.offset + (360 / layer.count) * i),
}));

/** Una vuelta completa, con un poco de más para cerrar el último pétalo. */
const ring = (radius: number) =>
  curve(Array.from({ length: 14 }, (_, i) => polar(center, i * 30 - 90, radius)));

/** Hoja lobulada, rellena, con la nervadura hueca. */
function leaf(root: Point, deg: number, size: number): Step[] {
  const at = (along: number, across: number): Point =>
    polar(polar(root, deg + along * 12, along * size), deg + 90 + along * 12, across * size);
  const lobes: Point[] = [[0, 0.03], [0.22, 0.2], [0.34, 0.13], [0.52, 0.3], [0.62, 0.17], [0.8, 0.2], [1, 0]];
  const half = (sign: number) => {
    let d = `M${xy(at(0.05, sign * 0.025))}`;
    for (let i = 1; i < lobes.length; i++) {
      const [a, b] = [lobes[i - 1], lobes[i]];
      const bulge = i % 2 ? 0.07 : 0.03;
      d += `Q${xy(at((a[0] + b[0]) / 2 - (i % 2 ? 0.04 : -0.06), sign * ((a[1] + b[1]) / 2 + bulge)))} ${xy(at(b[0], sign * b[1]))}`;
    }
    return `${d}Q${xy(at(0.6, sign * 0.045))} ${xy(at(0.05, sign * 0.025))}Z`;
  };
  return [
    { d: half(1) + half(-1), solid: true, sweep: { d: `M${xy(at(0, 0))}L${xy(at(1.02, 0))}`, width: size * 0.8 } },
  ];
}

/* Cada corona se tatúa en una sola vuelta de la aguja, para que el movimiento se entienda. */
const [outer, fourth, third, second, heart] = layers.map(({ angles, inner, outer: reach, width, lean }): Step[] => {
  const [first, ...more] = angles.map((deg) => petal(deg, inner, reach, width, lean) + vein(deg, inner, reach, lean));
  return [
    { d: first, more, width: 2.4, opaque: true, sweep: { d: ring((inner + reach) / 2), width: (reach - inner) * 1.35 } },
  ];
});

/** Crisantemo que la máquina dibuja desde cero. */
export const chrysanthemum = compose(
  "crisantemo",
  "0 0 500 480",
  {
    leaves: [...leaf([112, 352], 142, 122), ...leaf([376, 366], 38, 124), ...leaf([376, 96], -46, 112)],
    outer,
    fourth,
    third,
    second,
    heart,
  },
  ["heart", "second", "third", "fourth", "outer", "leaves"],
);
