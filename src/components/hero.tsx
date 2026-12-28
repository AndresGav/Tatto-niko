"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { moth } from "@/art/moth";
import { site } from "@/config/site";
import { Drawing } from "./drawing";

/** La misma composición se pinta dos veces: plantilla violeta debajo, tinta negra encima. */
function Composition({ variant }: { variant: "stencil" | "ink" }) {
  const stencil = variant === "stencil";
  const Word = stencil ? "h1" : "div";
  return (
    <>
      <Word
        className={`absolute bottom-[21svh] left-[3vw] font-display text-[50vw] leading-[0.72] font-semibold md:bottom-[9svh] md:text-[min(36vw,74svh)] ${
          stencil ? "stencil-text" : ""
        }`}
      >
        {site.name}
      </Word>
      <Drawing
        art={moth}
        variant={variant}
        draw={stencil}
        className="absolute top-[13svh] left-1/2 w-[92vw] -translate-x-1/2 md:top-[10svh] md:right-[3vw] md:left-auto md:w-[min(50vw,96svh)] md:translate-x-0"
      />
    </>
  );
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const hidden = useTransform(scrollYProgress, [0, 0.9], [100, 0], { clamp: true });
  const clipPath = useTransform(hidden, (value) => `inset(0 0 ${value}% 0)`);
  const needle = useTransform(hidden, (value) => `${100 - value}%`);
  const needleOpacity = useTransform(scrollYProgress, [0, 0.04, 0.86, 0.9], [0, 1, 1, 0]);

  return (
    <section ref={ref} className="relative h-[200svh] motion-reduce:h-svh">
      <div className="sticky top-0 h-svh overflow-hidden">
        <div className="absolute inset-0 text-stencil">
          <Composition variant="stencil" />
        </div>
        <motion.div
          aria-hidden="true"
          style={{ clipPath }}
          className="absolute inset-0 bg-paper text-ink motion-reduce:[clip-path:none]!"
        >
          <Composition variant="ink" />
        </motion.div>
        <motion.div
          aria-hidden="true"
          style={{ top: needle, opacity: needleOpacity }}
          className="absolute inset-x-0 h-px bg-stencil motion-reduce:hidden"
        />

        <div className="absolute inset-x-5 bottom-6 flex flex-col gap-4 md:inset-x-auto md:right-[3vw] md:bottom-[9svh] md:w-[24rem]">
          <p className="text-lg leading-snug text-balance md:text-xl">
            Estudio de tatuaje. Cada pieza empieza como una plantilla violeta y termina en tinta.
          </p>
          <a href="#cita" className="button self-start bg-ink text-paper hover:bg-stencil">
            Pedir cita
          </a>
        </div>
      </div>
    </section>
  );
}
