"use client";

import { motion } from "motion/react";
import type { Art } from "@/art/types";
import { Drawing } from "./drawing";

/** Plantilla que se entinta de arriba abajo al entrar en pantalla. */
export function Inked({ art, className = "" }: { art: Art; className?: string }) {
  return (
    <motion.div
      initial="stencil"
      whileInView="ink"
      viewport={{ once: true, amount: 0.6 }}
      className={`relative ${className}`}
    >
      <Drawing art={art} variant="stencil" className="size-full text-stencil" />
      <motion.div
        variants={{
          stencil: { clipPath: "inset(0% 0% 100% 0%)" },
          ink: { clipPath: "inset(0% 0% 0% 0%)" },
        }}
        transition={{ duration: 1.8, delay: 0.3, ease: [0.65, 0, 0.35, 1] }}
        className="absolute inset-0 text-bone motion-reduce:[clip-path:none]!"
      >
        <Drawing art={art} variant="ink" className="size-full" />
      </motion.div>
    </motion.div>
  );
}
