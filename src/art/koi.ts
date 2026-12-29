import { circle } from "./helpers";
import { compose, curve, polar, xy, type Point, type Step } from "./tattoo";

/* El pez se construye sobre su columna: `on(t, v)` da un punto del cuerpo, con
   t de la nariz (0) a la cola (1) y v de un costado (-1) al otro (1). */
const spine: Point[] = [
  [92, 176], [150, 122], [228, 104], [306, 136], [366, 204], [432, 252], [506, 244],
];

const samples: Point[] = [];
for (let i = 0; i < spine.length - 1; i++) {
  const [a, b, c, e] = [spine[i - 1] ?? spine[i], spine[i], spine[i + 1], spine[i + 2] ?? spine[i + 1]];
  for (let s = 0; s < 40; s++) {
    const t = s / 40;
    const axis = (k: 0 | 1) =>
      0.5 *
      (2 * b[k] +
        (c[k] - a[k]) * t +
        (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * t * t +
        (3 * b[k] - a[k] - 3 * c[k] + e[k]) * t * t * t);
    samples.push([axis(0), axis(1)]);
  }
}
samples.push(spine[spine.length - 1]);

/** Mitad del ancho del cuerpo a lo largo de la columna. */
const profile: Point[] = [
  [0, 0], [0.012, 14], [0.04, 26], [0.1, 39], [0.2, 52], [0.34, 59], [0.5, 54], [0.68, 40], [0.84, 25], [0.94, 17], [1, 18],
];
function half(t: number) {
  const i = Math.max(1, profile.findIndex(([at]) => at >= t));
  const [[t0, w0], [t1, w1]] = [profile[i - 1], profile[i]];
  const k = (t - t0) / (t1 - t0);
  return w0 + (w1 - w0) * (t < 0.05 ? k : k * k * (3 - 2 * k) * 0.35 + k * 0.65);
}

function heading(t: number) {
  const i = Math.min(samples.length - 4, Math.max(3, Math.round(t * (samples.length - 1))));
  const [a, b] = [samples[i - 3], samples[i + 3]];
  return (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
}

function on(t: number, v: number): Point {
  const f = Math.min(1, Math.max(0, t)) * (samples.length - 1);
  const i = Math.min(samples.length - 2, Math.floor(f));
  const [a, b] = [samples[i], samples[i + 1]];
  const p: Point = [a[0] + (b[0] - a[0]) * (f - i), a[1] + (b[1] - a[1]) * (f - i)];
  return polar(p, heading(t) + 90, v * half(t));
}

const side = (v: number, stops = [0, 0.012, 0.04, 0.1, 0.2, 0.34, 0.5, 0.68, 0.84, 0.94, 1]) =>
  stops.map((t) => on(t, v));

/** Aleta en abanico: contorno con borde ondulado y radios finos. */
function fin(
  root: Point,
  options: { from: number; to: number; length: (k: number) => number; bend: number; rays: number; base?: Point },
): Step[] {
  const { from, to, length, bend, rays, base = root } = options;
  const ribs = Array.from({ length: rays + 1 }, (_, i) => {
    const k = i / rays;
    const start: Point = [root[0] + (base[0] - root[0]) * k, root[1] + (base[1] - root[1]) * k];
    const angle = from + (to - from) * k;
    const reach = length(k);
    return [start, polar(start, angle, reach * 0.5), polar(start, angle + bend, reach)] as const;
  });
  const first = ribs[0];
  const last = ribs[rays];
  let edge = "";
  for (let i = 1; i <= rays; i++) {
    const [a, b] = [ribs[i - 1][2], ribs[i][2]];
    const [, knee, tip] = ribs[i];
    const mid: Point = [(a[0] + b[0]) / 2 + (tip[0] - knee[0]) * 0.13, (a[1] + b[1]) / 2 + (tip[1] - knee[1]) * 0.13];
    edge += `Q${xy(mid)} ${xy(b)}`;
  }
  return [
    {
      d: `M${xy(first[0])}Q${xy(first[1])} ${xy(first[2])}${edge}Q${xy(last[1])} ${xy(last[0])}`,
      width: 2.8,
      opaque: true,
    },
    {
      d: ribs
        .slice(1, -1)
        .map(([a, b, c]) => {
          const cut = (k: number): Point => [
            (1 - k) ** 2 * a[0] + 2 * k * (1 - k) * b[0] + k * k * c[0],
            (1 - k) ** 2 * a[1] + 2 * k * (1 - k) * b[1] + k * k * c[1],
          ];
          return curve([cut(0.14), cut(0.5), cut(0.86)]);
        })
        .join(""),
      width: 1.4,
      sweep: {
        d: curve(ribs.map(([, b, c]) => [(b[0] * 1.2 + c[0] * 0.8) / 2, (b[1] * 1.2 + c[1] * 0.8) / 2])),
        width: Math.max(length(0), length(0.5), length(1)) * 1.15,
      },
    },
  ];
}

/* Escamas en filas alternadas. Las que caen en una mancha se rellenan. */
const rows = 5;
const pitch = 0.041;
const stains = [
  { t: 0.36, v: -0.25, rt: 0.085, rv: 0.85 },
  { t: 0.6, v: 0.35, rt: 0.09, rv: 0.95 },
  { t: 0.82, v: -0.2, rt: 0.045, rv: 0.8 },
];
let scaleLines = "";
let scaleFills = "";
for (let column = 0; column < 18; column++) {
  const t = 0.235 + column * pitch;
  const odd = column % 2;
  for (let row = 0; row < rows + odd; row++) {
    const v = ((row + (odd ? 0 : 0.5)) / rows) * 2 - 1;
    const h = 1 / rows;
    const at = (dt: number, dv: number) => on(t + dt * pitch, Math.max(-1, Math.min(1, v + dv * h)));
    scaleLines += `M${xy(at(0, -1))}C${xy(at(1.3, -1))} ${xy(at(1.3, 1))} ${xy(at(0, 1))}`;
    if (Math.abs(v) < 0.95 && stains.some((s) => ((t - s.t) / s.rt) ** 2 + ((v - s.v) / s.rv) ** 2 < 1)) {
      scaleFills += `M${xy(at(-0.02, -0.8))}C${xy(at(1, -0.8))} ${xy(at(1, 0.8))} ${xy(at(-0.02, 0.8))}Q${xy(at(-0.4, 0.5))} ${xy(at(-0.7, 0))}Q${xy(at(-0.4, -0.5))} ${xy(at(-0.02, -0.8))}Z`;
    }
  }
}

const eye = (v: number) => on(0.088, v);
const line = (d: string, width = 2.8): Step => ({ d, width });
const back = Array.from({ length: 12 }, (_, i) => on(0.24 + (i / 11) * 0.74, 0));

/** Ola que se enrosca, con una segunda línea que la acompaña por dentro. */
const wave = (x: number, y: number, size: number, flip = 1): Step => {
  const at = (points: Point[]) => curve(points.map(([a, b]) => [x + a * size * flip, y + b * size]));
  const crest = at([[-190, 34], [-110, 30], [-46, 4], [-14, -40], [34, -58], [72, -34], [70, 4], [38, 18], [16, -2], [26, -24], [44, -20]]);
  const inner = at([[-150, 48], [-84, 42], [-28, 16], [0, -24], [34, -40], [54, -24]]);
  const short = at([[-96, 58], [-40, 40], [-8, 14]]);
  return { d: crest + inner + short, width: 2.2, sweep: { d: crest, width: 76 * size } };
};

const tailRoot = on(1, -0.9);
const tailBase = on(1, 0.9);

/** Koi de la portada. */
export const koi = compose(
  "koi",
  "10 -30 630 460",
  {
    water: [
      wave(236, 350, 0.95),
      wave(420, 384, 0.72),
      wave(420, 74, 0.8, -1),
      { d: circle(330, 300, 4.5) + circle(346, 284, 2.6) + circle(326, 40, 4) + circle(340, 24, 2.4), solid: true, sweep: { d: "M330 300L346 284L326 40L340 24", width: 16 } },
    ],
    leftFin: fin(on(0.2, -0.86), { base: on(0.27, -0.94), from: -118, to: -50, bend: 24, rays: 7, length: (k) => 92 - 40 * k * k }),
    rightFin: fin(on(0.19, 0.86), { base: on(0.26, 0.94), from: 128, to: 58, bend: -22, rays: 8, length: (k) => 116 - 50 * k * k }),
    leftPelvic: fin(on(0.56, -0.9), { base: on(0.61, -0.92), from: -34, to: 16, bend: 18, rays: 4, length: (k) => 60 - 22 * k }),
    rightPelvic: fin(on(0.54, 0.9), { base: on(0.59, 0.92), from: 118, to: 66, bend: -20, rays: 5, length: (k) => 66 - 24 * k }),
    tail: [
      ...fin(tailBase, { base: on(1, 0), from: 34, to: -6, bend: 26, rays: 6, length: (k) => 118 - 58 * k }),
      ...fin(tailRoot, { base: on(1, 0.1), from: -62, to: -14, bend: 20, rays: 7, length: (k) => 138 - 78 * k }),
    ],
    body: [
      { d: `${curve(side(-1))}L${xy(on(1, 1))}${curve(side(1).reverse(), false)}`, width: 3.4, opaque: true },
    ],
    scales: [{ d: scaleLines, width: 1.5, sweep: { d: curve(back), width: 134 } }],
    stains: [{ d: scaleFills, solid: true, sweep: { d: curve([...back].reverse()), width: 134 } }],
    head: [
      { d: `M${xy(on(0.2, -1))}Q${xy(on(0.275, -0.5))} ${xy(on(0.235, 0))}Q${xy(on(0.275, 0.5))} ${xy(on(0.2, 1))}`, width: 2.8 },
      line(`M${xy(on(0.115, -0.78))}Q${xy(on(0.17, -0.62))} ${xy(on(0.19, -0.3))}M${xy(on(0.115, 0.78))}Q${xy(on(0.17, 0.62))} ${xy(on(0.19, 0.3))}`, 1.6),
      line(curve([on(0.022, -0.6), on(0.036, 0), on(0.022, 0.6)]), 1.8),
    ],
    eyes: [
      line(circle(...eye(-0.72), 5.4), 2.2),
      line(circle(...eye(0.72), 5.4), 2.2),
      { d: circle(...eye(-0.72), 2.6) + circle(...eye(0.72), 2.6) + circle(...on(0.045, -0.34), 1.3) + circle(...on(0.045, 0.34), 1.3), solid: true, sweep: { d: `M${xy(eye(-0.72))}L${xy(eye(0.72))}`, width: 30 } },
    ],
    crown: [
      {
        d: `${curve([on(0.095, 0), on(0.115, -0.36), on(0.16, -0.36), on(0.195, 0), on(0.16, 0.36), on(0.115, 0.36), on(0.095, 0)])}Z`,
        solid: true,
        sweep: { d: `M${xy(on(0.085, 0))}L${xy(on(0.205, 0))}`, width: 44 },
      },
    ],
    whiskers: [
      line(curve([on(0.02, -0.9), polar(on(0.02, -0.9), 196, 22), polar(on(0.02, -0.9), 214, 42), polar(on(0.02, -0.9), 236, 50)]), 2.2),
      line(curve([on(0.02, 0.9), polar(on(0.02, 0.9), 112, 20), polar(on(0.02, 0.9), 100, 40), polar(on(0.02, 0.9), 78, 52)]), 2.2),
    ],
    dorsal: [
      { d: `${curve([on(0.34, 0), on(0.42, -0.3), on(0.56, -0.42), on(0.72, 0.04)])}${curve([on(0.72, 0.04), on(0.6, 0.06), on(0.46, 0.08), on(0.34, 0)], false)}Z`, width: 2.4, opaque: true },
      { d: [0.42, 0.47, 0.52, 0.57, 0.62].map((t) => `M${xy(on(t, 0.03))}L${xy(on(t + 0.035, -0.28))}`).join(""), width: 1.3, sweep: { d: `M${xy(on(0.38, 0))}L${xy(on(0.68, 0))}`, width: 34 } },
    ],
  },
  [
    "scales", "leftPelvic", "rightPelvic", "tail", "stains", "dorsal", "crown", "water",
  ],
  ["body", "whiskers", "eyes", "head", "leftFin", "rightFin"],
);
