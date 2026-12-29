/** Punto de la pantalla donde está la aguja. `lift`: 0 toca la piel, 1 en el aire. */
export type Spot = { x: number; y: number; lift: number };

type Item = {
  from: number;
  to: number;
  /** Descubre la fracción `t` del trazo. */
  show: (t: number) => void;
  at: (t: number) => { x: number; y: number };
};

/** Cuánto tarda mover la aguja en el aire frente a trazar la misma distancia. */
const HOP = 0.9;
/** Las pasadas de sombra cubren mucho en poco recorrido: van más lentas. */
const SWEEP = 2.2;

function traceItem(step: SVGGElement, trace: SVGPathElement): Item & { length: number } {
  const length = trace.getTotalLength();
  const width = Number(trace.getAttribute("stroke-width"));
  const sweep = width > 0;
  const mask = step.getAttribute("mask");
  const stencil = step.parentElement!.querySelector<SVGPathElement>("[data-stencil]");
  trace.style.strokeDasharray = `${length} ${length + 1}`;
  return {
    from: 0,
    to: 0,
    length: length * (sweep ? SWEEP : 1),
    show(t) {
      step.style.visibility = t > 0 ? "visible" : "hidden";
      trace.style.strokeDashoffset = `${length * (1 - t)}`;
      if (stencil) stencil.style.visibility = t < 1 ? "visible" : "hidden";
      // Terminada la pasada, la máscara sobra y solo gasta.
      if (mask) step.setAttribute("mask", t < 1 ? mask : "none");
    },
    at(t) {
      const point = trace.getPointAtLength(length * t);
      if (sweep && t > 0 && t < 1) {
        // Vaivén de la mano al sombrear.
        const swing = Math.sin((t * length * 5) / width) * width * 0.15;
        point.x += swing * 0.6;
        point.y += swing;
      }
      // El trazo de una máscara no se pinta en pantalla: la matriz es la del dibujo.
      return point.matrixTransform(step.getScreenCTM()!);
    },
  };
}

function wordItem(word: HTMLElement): Item {
  return {
    from: 0,
    to: 0,
    show(t) {
      word.style.clipPath = t >= 1 ? "none" : `inset(-20% ${100 - t * 104}% -20% -4%)`;
    },
    at(t) {
      const box = word.getBoundingClientRect();
      return {
        x: box.left + box.width * t,
        y: box.top + box.height * (0.55 + 0.33 * Math.sin(t * Math.PI * 8)),
      };
    },
  };
}

/** Línea de tiempo de una sección: sus trazos, en orden, y los saltos entre ellos. */
export function createScene(section: HTMLElement) {
  const steps = [...section.querySelectorAll<SVGGElement>("[data-step]")].sort(
    (a, b) => Number(a.dataset.step) - Number(b.dataset.step),
  );
  const items: Item[] = [];
  let clock = 0;
  let previous: SVGPoint | undefined;
  for (const step of steps) {
    const trace =
      step.ownerSVGElement!.querySelector<SVGPathElement>(`[data-trace="${step.dataset.step}"]`) ??
      step.querySelector("path")!;
    const { length, ...item } = traceItem(step, trace);
    const start = trace.getPointAtLength(0);
    if (previous) clock += Math.hypot(start.x - previous.x, start.y - previous.y) * HOP;
    items.push({ ...item, from: clock, to: (clock += length) });
    previous = trace.getPointAtLength(trace.getTotalLength());
  }
  const word = section.querySelector<HTMLElement>("[data-word]");
  if (word) {
    clock *= 1.05;
    items.push({ ...wordItem(word), from: clock, to: (clock *= 1.4) });
  }

  const shown = items.map(() => -1);
  return {
    /** Deja el dibujo entintado hasta `progress` (0 a 1). También deshace. */
    ink(progress: number) {
      const now = progress * clock;
      items.forEach((item, i) => {
        const t = Math.min(1, Math.max(0, (now - item.from) / (item.to - item.from)));
        if (t !== shown[i]) item.show((shown[i] = t));
      });
    },
    spot(progress: number): Spot {
      const now = progress * clock;
      const next = items.findIndex((item) => now <= item.to);
      const item = items[next];
      if (!item) return { ...pick(items[items.length - 1].at(1)), lift: 0 };
      if (now >= item.from) return { ...pick(item.at((now - item.from) / (item.to - item.from))), lift: 0 };
      const before = items[next - 1];
      const t = (now - before.to) / (item.from - before.to);
      const [a, b] = [before.at(1), item.at(0)];
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        lift: Math.sin(t * Math.PI) * Math.min(1, Math.hypot(b.x - a.x, b.y - a.y) / 120),
      };
    },
  };
}

const pick = ({ x, y }: { x: number; y: number }) => ({ x, y });

export type Scene = ReturnType<typeof createScene>;
