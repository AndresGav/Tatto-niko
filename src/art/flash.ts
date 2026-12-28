import { around, circle, dotwork, ray } from "./helpers";
import type { Art } from "./types";

const dagger: Art = {
  viewBox: "-110 -250 220 500",
  shapes: [
    { d: circle(0, -214, 15) },
    { d: circle(0, -214, 7), solid: true },
    { d: "M-11 -198H11L14 -118H-14Z" },
    { d: "M-12 -186L12 -174V-162L-12 -174ZM-13 -160L13 -148V-136L-13 -148Z", solid: true },
    { d: "M-24 -88H24L15 120L0 236L-15 120Z" },
    { d: "M0 -88V236" },
    { d: "M0 -88H24L15 120L0 236Z", solid: true },
  ],
  mirrored: [
    { d: "M0 -118H42C58 -118 62 -132 78 -132C94 -132 98 -112 84 -106C92 -92 70 -84 58 -90C44 -96 34 -88 0 -88" },
    { d: circle(79, -118, 5), solid: true },
    { d: "M42 -40C62 -28 62 0 42 14C52 -4 52 -22 42 -40Z", solid: true },
    { d: "M36 44C52 54 52 78 36 90C44 74 44 60 36 44Z", solid: true },
    { d: circle(68, -13, 3) + circle(58, 67, 2.5) + circle(32, 130, 2.5) + circle(26, 156, 2), solid: true },
  ],
};

const eye: Art = {
  viewBox: "-215 -165 430 330",
  shapes: [
    { d: "M-170 0C-110 -76 110 -76 170 0C110 76 -110 76 -170 0Z" },
    { d: "M-142 0C-92 -54 92 -54 142 0C92 54 -92 54 -142 0Z", fine: true },
    { d: circle(0, 0, 43) },
    { d: circle(0, 0, 21), solid: true },
    ...around(24, { d: ray(26, 39), fine: true }),
    ...[-60, -40, -20, 0, 20, 40, 60].flatMap((deg, i) => [
      { d: i % 2 ? "M0 -84L6 -112L0 -148L-6 -112Z" : ray(84, 128), solid: i % 2 === 1, transform: `rotate(${deg})` },
    ]),
    { d: "M0 72C15 96 17 108 0 122C-17 108 -15 96 0 72Z", solid: true },
    { d: circle(0, 138, 3) + circle(0, 150, 2), solid: true },
  ],
  mirrored: [
    { d: circle(190, 0, 5), solid: true },
    { d: "M46 72C66 92 92 94 112 78C104 104 62 110 46 72Z", solid: true },
    dotwork({ x: 0, y: 0, from: -24, to: 24, inner: 50, outer: 118, rows: 10, size: 1.8 }),
  ],
};

/** Se usa en la sección Proceso. */
export const bloom: Art = {
  viewBox: "-200 -200 400 400",
  shapes: [
    ...around(8, { d: "M0 -92C42 -112 44 -152 0 -188C-44 -152 -42 -112 0 -92Z" }),
    ...around(8, { d: "M0 -104C20 -120 20 -144 0 -166C-20 -144 -20 -120 0 -104Z", solid: true }),
    ...around(8, { d: "M0 -46C38 -64 38 -96 0 -122C-38 -96 -38 -64 0 -46Z" }, 22.5),
    ...around(8, { d: ray(56, 104), fine: true }, 22.5),
    ...around(12, { d: "M0 -22C15 -32 15 -44 0 -56C-15 -44 -15 -32 0 -22Z", solid: true }),
    ...around(8, { d: circle(0, -172, 3), solid: true }, 22.5),
    { d: circle(0, 0, 18) },
    { d: circle(0, 0, 9), solid: true },
  ],
};

const moon: Art = {
  viewBox: "-165 -205 330 410",
  shapes: [
    { d: "M42 -120A122 122 0 1 0 42 120A96 122 0 0 1 42 -120Z" },
    { d: "M-8 -100A110 110 0 0 0 -8 100A124 124 0 0 1 -8 -100Z", solid: true },
    { d: "M66 -46L74 -10L108 0L74 10L66 46L58 10L24 0L58 -10Z", solid: true },
    { d: circle(66, 0, 58), fine: true },
    { d: circle(66, -74, 4) + circle(66, 74, 4) + circle(126, -34, 2.6) + circle(126, 34, 2.6), solid: true },
    { d: "M-20 122V160M10 126V176M40 120V150", fine: true },
    { d: "M-20 160L-14 172L-20 188L-26 172ZM10 176L15 186L10 200L5 186ZM40 150L46 162L40 178L34 162Z", solid: true },
    { d: "M-40 -186L-36 -170L-20 -166L-36 -162L-40 -146L-44 -162L-60 -166L-44 -170Z", solid: true },
    { d: circle(6, -156, 3) + circle(34, -172, 2.2), solid: true },
  ],
};

const beetle: Art = {
  viewBox: "-165 -205 330 410",
  shapes: [
    { d: "M0 -132C30 -132 44 -112 42 -92H-42C-44 -112 -30 -132 0 -132Z", solid: true },
    { d: "M-52 -88H52C68 -70 70 -48 64 -34H-64C-70 -48 -68 -70 -52 -88Z" },
    { d: "M0 -78L13 -61L0 -44L-13 -61Z", solid: true },
    { d: "M0 -28V148" },
  ],
  mirrored: [
    { d: "M0 -28H62C92 16 84 104 0 148" },
    { d: "M12 -14H54C74 18 68 82 12 122Z", fine: true },
    { d: "M54 -14C74 18 68 82 12 122C44 78 58 34 54 -14Z", solid: true },
    { d: circle(30, 14, 9), solid: true },
    { d: "M12 -124C16 -160 44 -178 52 -194C62 -166 46 -146 26 -128", solid: true },
    { d: "M60 -76L104 -100L118 -142M118 -142L128 -150M78 14L122 4L146 40M146 40L156 40M72 74L112 88L122 142M122 142L132 150" },
    { d: circle(36, -61, 5), solid: true },
    dotwork({ x: 6, y: 0, from: 20, to: 84, inner: 24, outer: 92, rows: 9, size: 1.8 }),
  ],
};

const candle: Art = {
  viewBox: "-130 -230 260 460",
  shapes: [
    { d: "M0 -196C32 -150 34 -118 0 -98C-34 -118 -32 -150 0 -196Z" },
    { d: "M0 -158C16 -134 16 -118 0 -106C-16 -118 -16 -134 0 -158Z", solid: true },
    { d: "M0 -98V-76" },
    { d: "M-36 -68C-20 -82 20 -82 36 -68V120H-36Z" },
    { d: "M36 -68V120H14C20 60 18 0 22 -70Z", solid: true },
    { d: "M-36 -64C-30 -40 -28 -14 -22 -14C-14 -14 -18 -44 -8 -44C2 -44 0 16 8 16C16 16 12 -40 22 -52" },
    { d: "M-84 122H84C80 152 46 162 24 164V188H-24V164C-46 162 -80 152 -84 122Z" },
    { d: "M-66 134H66C58 148 34 152 0 152C-34 152 -58 148 -66 134Z", solid: true },
    { d: "M-48 188H48L58 206H-58Z", solid: true },
    ...[-75, -50, -25, 25, 50, 75].map((deg) => ({
      d: "M0 -62V-86",
      fine: true,
      transform: `translate(0 -138) rotate(${deg})`,
    })),
  ],
  mirrored: [
    { d: "M84 132C116 124 118 168 82 158", },
    { d: circle(84, -138, 3) + circle(66, -92, 2.4), solid: true },
  ],
};

/** Diseños de muestra. Se sustituyen por los del estudio (o por fotos). */
export const flash: { name: string; art: Art; className: string }[] = [
  { name: "Daga", art: dagger, className: "md:col-span-3 md:row-span-2" },
  { name: "Ojo", art: eye, className: "order-first col-span-2 md:order-none md:col-span-6" },
  { name: "Vela", art: candle, className: "md:col-span-3 md:row-span-2" },
  { name: "Luna", art: moon, className: "md:col-span-3" },
  { name: "Escarabajo", art: beetle, className: "md:col-span-3" },
];
