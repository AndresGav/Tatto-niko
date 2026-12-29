"use client";

import { useEffect, useRef, useState } from "react";
import { createMachine } from "@/machine/machine";

const SIZE = 900;

export function Workbench() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [url, setUrl] = useState("");

  useEffect(() => {
    const element = canvas.current!;
    const machine = createMachine(element);
    machine.resize(SIZE, 1);
    machine.render({ yaw: 0.6, lean: 0, stroke: 0 });
    element.toBlob((blob) => blob && setUrl(URL.createObjectURL(blob)), "image/webp", 0.86);
    return () => machine.dispose();
  }, []);

  return (
    <main className="p-6">
      <canvas ref={canvas} width={SIZE} height={SIZE} />
      <a href={url} download="machine.webp" className="underline">
        Descargar machine.webp (va en src/machine/)
      </a>
    </main>
  );
}
