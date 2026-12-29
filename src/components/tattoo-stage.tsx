"use client";

import Image from "next/image";
import { type ReactNode, useEffect, useRef } from "react";
import type { createMachine } from "@/machine/machine";
import sprite from "@/machine/machine.webp";
import { createScene, type Scene, type Spot } from "@/machine/scene";
import { TIP } from "@/machine/tip";

/**
 * El scroll marca hasta dónde llegar y la máquina avanza hacia ahí sin pasar de
 * este ritmo, en segundos por tramo. Así se entiende aunque se deslice rápido.
 */
const PACE = { enter: 0.7, draw: 3.8, travel: 0.9, leave: 0.7 };

/** Fracción del scroll de cada escena que se reserva al principio y al final. */
const LEAD = 0.1;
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

    let scenes: { scene: Scene; start: number; end: number; from: number; to: number }[] = [];
    /** Tramos seguidos del recorrido, en píxeles de scroll. */
    let legs: { from: number; to: number; seconds: number; spot: (t: number) => Spot }[] = [];
    let size = 0;
    let vw = 0;
    let vh = 0;
    let position = scrollY;
    let speed = 0;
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
        const end = top + element.offsetHeight - vh;
        return { scene, start: top, end, from: mix(top, end, LEAD), to: mix(top, end, 1 - REST) };
      });
      const waiting: Spot =
        vw < 768 ? { x: vw * 0.84, y: vh * 0.6, lift: 1 } : { x: vw * 0.44, y: vh * 0.65, lift: 1 };
      const gone: Spot = { x: -size * 0.2, y: -size * 0.1, lift: 1 };
      legs = [];
      scenes.forEach(({ scene, from, to }, i) => {
        const before = scenes[i - 1];
        legs.push({
          from: before?.to ?? 0,
          to: from,
          seconds: before ? PACE.travel : PACE.enter,
          spot: (t) => between(before?.scene.spot(1) ?? waiting, scene.spot(0), t),
        });
        legs.push({ from, to, seconds: PACE.draw, spot: scene.spot });
      });
      const last = scenes[scenes.length - 1];
      legs.push({
        from: last.to,
        to: last.end + vh * 0.5,
        seconds: PACE.leave,
        spot: (t) => between(last.scene.spot(1), gone, t),
      });
      wake();
    }

    /** Acerca `position` al scroll y devuelve el tramo en el que queda, si hay alguno. */
    function advance(dt: number) {
      const finish = legs[legs.length - 1].to;
      if (position > finish) position = Math.max(finish, scrollY);
      // Lo que ya salió de la pantalla se completa (o se deshace) sin esperar.
      for (const { start, end } of scenes) {
        if (scrollY > end + vh * 0.75) position = Math.max(position, end);
        if (scrollY < start - vh * 0.75) position = Math.min(position, start);
      }
      const gap = scrollY - position;
      const leg = legs.find(({ to }) => position < to || (position === to && gap < 0));
      if (!leg || Math.abs(gap) < 0.5) {
        position = scrollY;
        speed = 0;
      } else {
        const limit = (leg.to - leg.from) / leg.seconds;
        const wanted = Math.min(limit, Math.max(-limit, gap * 9));
        speed = mix(speed, wanted, 1 - Math.exp(-dt * 12));
        // Al cambiar de sentido la inercia no debe alejarla del destino.
        const step = Math.sign(speed) === Math.sign(gap) ? Math.min(Math.abs(speed) * dt, Math.abs(gap)) : 0;
        position += Math.sign(gap) * step;
      }
      return legs.find(({ to }) => position <= to);
    }

    function tick(now: number) {
      frame = 0;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      const leg = advance(dt);
      for (const { scene, from, to } of scenes) scene.ink(clamp((position - from) / (to - from)));

      const spot = leg?.spot(clamp((position - leg.from) / (leg.to - leg.from)));
      const moving = position !== scrollY;
      const working = moving && spot !== undefined && spot.lift < 0.5;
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
