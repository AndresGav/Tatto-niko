"use client";

import Image from "next/image";
import { type ReactNode, useEffect, useRef } from "react";
import type { createMachine } from "@/machine/machine";
import sprite from "@/machine/machine.webp";
import { createScene, type Scene, type Spot } from "@/machine/scene";
import { TIP } from "@/machine/tip";

/** Fracción del scroll de cada escena que se reserva al principio y al final. */
const LEAD = 0.05;
const REST = 0.1;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const ease = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const between = (a: Spot, b: Spot, t: number): Spot => ({
  x: mix(a.x, b.x, ease(t)),
  y: mix(a.y, b.y, ease(t)),
  lift: Math.max(mix(a.lift, b.lift, t), Math.sin(t * Math.PI)),
});

/**
 * Lleva la máquina por las secciones marcadas con `data-scene` y entinta sus
 * dibujos con el scroll. En pantallas grandes la máquina es 3D; en celulares, o
 * si no hay WebGL, es una imagen del mismo modelo.
 */
export function TattooStage({ children }: { children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const holder = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = stage.current!;
    const box = holder.current!;
    const surface = canvas.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let scenes: { scene: Scene; start: number; end: number }[] = [];
    let size = 0;
    let vw = 0;
    let vh = 0;
    let position = scrollY;
    let power = 0;
    let frame = 0;
    let last = 0;
    let lastX = 0;
    let lean = 0;
    let machine: ReturnType<typeof createMachine> | undefined;
    let closed = false;

    const parts = [...root.querySelectorAll<HTMLElement>("[data-scene]")].map((element) => ({
      element,
      scene: createScene(element),
    }));

    function measure() {
      vw = document.documentElement.clientWidth;
      // La altura de la escena fija no cambia cuando el celular esconde su barra.
      vh = (parts[0].element.firstElementChild as HTMLElement).offsetHeight;
      size = vw < 768 ? Math.min(vw * 0.62, vh * 0.36) : Math.min(vh * 0.68, vw * 0.44);
      box.style.width = box.style.height = `${size}px`;
      machine?.resize(size, Math.min(devicePixelRatio, 2));
      scenes = parts.map(({ element, scene }) => {
        const top = element.getBoundingClientRect().top + scrollY;
        return { scene, start: top, end: top + element.offsetHeight - vh };
      });
      wake();
    }

    /** Dónde va la aguja para una posición de scroll. */
    function locate(at: number): Spot | null {
      const waiting: Spot =
        vw < 768 ? { x: vw * 0.84, y: vh * 0.6, lift: 1 } : { x: vw * 0.44, y: vh * 0.65, lift: 1 };
      for (let i = 0; i < scenes.length; i++) {
        const { scene, start, end } = scenes[i];
        const from = start + (end - start) * LEAD;
        const to = end - (end - start) * REST;
        if (at < from) {
          if (i === 0) return between(waiting, scene.spot(0), clamp(at / from));
          const previous = scenes[i - 1];
          const left = previous.end - (previous.end - previous.start) * REST;
          return between(previous.scene.spot(1), scene.spot(0), clamp((at - left) / (from - left)));
        }
        if (at <= to) return scene.spot((at - from) / (to - from));
      }
      const { scene, start, end } = scenes[scenes.length - 1];
      const t = (at - (end - (end - start) * REST)) / (vh * 0.7);
      if (t >= 1) return null;
      return between(scene.spot(1), { x: -size * 0.2, y: -size * 0.1, lift: 1 }, t);
    }

    function tick(now: number) {
      frame = 0;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      const gap = scrollY - position;
      position = Math.abs(gap) < 0.5 ? scrollY : position + gap * (1 - Math.exp(-dt * 9));

      for (const { scene, start, end } of scenes) {
        const from = start + (end - start) * LEAD;
        const to = end - (end - start) * REST;
        scene.ink(clamp((position - from) / (to - from)));
      }

      const spot = locate(position);
      const moving = Math.abs(gap) > 0.5;
      const working = moving && spot !== null && spot.lift < 0.5;
      power = mix(power, working ? 1 : 0, 1 - Math.exp(-dt * 10));
      if (power < 0.01) power = 0;

      box.style.visibility = spot ? "visible" : "hidden";
      if (spot) {
        const pull = clamp((spot.x - lastX) / (size * 0.2) / 2 + 0.5) - 0.5;
        lean = mix(lean, moving ? -pull * 0.3 : 0, 1 - Math.exp(-dt * 5));
        if (Math.abs(lean) < 0.001) lean = 0;
        lastX = spot.x;
        const buzz = power * Math.random();
        // En reposo la aguja se separa un poco de la piel.
        const raise = Math.max(spot.lift, (1 - power) * 0.35) * size * 0.05;
        const x = spot.x - size * TIP.x - raise * 0.5;
        const y = spot.y - size * TIP.y - raise + buzz * 1.2;
        const turn = machine ? 0 : lean;
        box.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${turn.toFixed(3)}rad)`;
        machine?.render({ yaw: mix(0.95, 0.3, clamp(spot.x / vw)), lean, stroke: buzz });
      }
      if (moving || power > 0 || lean !== 0) wake();
    }

    function wake() {
      if (!frame) frame = requestAnimationFrame(tick);
    }

    async function load3d() {
      const { createMachine } = await import("@/machine/machine");
      if (closed) return;
      try {
        machine = createMachine(surface);
      } catch {
        return; // Sin WebGL se queda la imagen.
      }
      surface.addEventListener("webglcontextlost", () => {
        machine = undefined;
        delete box.dataset.live;
      });
      measure();
      box.dataset.live = "";
    }

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    addEventListener("scroll", wake, { passive: true });
    // Safari no tiene requestIdleCallback.
    const timer = matchMedia("(min-width: 768px) and (pointer: fine)").matches
      ? setTimeout(load3d, 200)
      : undefined;

    return () => {
      closed = true;
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      observer.disconnect();
      removeEventListener("scroll", wake);
      machine?.dispose();
    };
  }, []);

  return (
    <div ref={stage}>
      {children}
      <div
        ref={holder}
        aria-hidden="true"
        className="machine group pointer-events-none invisible fixed top-0 left-0 z-10 motion-reduce:hidden"
        style={{ transformOrigin: `${TIP.x * 100}% ${TIP.y * 100}%` }}
      >
        <Image src={sprite} alt="" unoptimized loading="eager" className="size-full group-data-live:hidden" />
        <canvas ref={canvas} className="hidden size-full group-data-live:block" />
      </div>
    </div>
  );
}
