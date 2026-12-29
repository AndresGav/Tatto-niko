import { koi } from "@/art/koi";
import { site } from "@/config/site";
import { whatsappLink } from "@/config/whatsapp";
import { TattooDrawing } from "./tattoo-drawing";

const word =
  "absolute bottom-[23svh] left-[3vw] font-display text-[48vw] leading-[0.72] font-semibold md:bottom-[9svh] md:text-[min(31vw,56svh)]";

/** Portada: el boceto está a la vista desde el principio y la máquina lo entinta. */
export function Hero() {
  return (
    <section data-scene className="relative h-[190svh] motion-reduce:h-svh">
      <div className="sticky top-0 h-svh overflow-hidden">
        <h1 className={`stencil-text ${word}`}>{site.name}</h1>
        <div aria-hidden="true" data-word className={`ink-text ${word}`}>
          {site.name}
        </div>
        <TattooDrawing
          art={koi}
          stencil
          className="absolute top-[11svh] left-1/2 w-[94vw] -translate-x-1/2 md:top-[8svh] md:right-[2vw] md:left-auto md:w-[min(52vw,82svh)] md:translate-x-0"
        />

        <div className="absolute inset-x-5 bottom-6 flex flex-col gap-4 md:inset-x-auto md:right-[3vw] md:bottom-[9svh] md:w-[24rem]">
          <p className="text-lg leading-snug text-balance md:text-xl">
            Estudio de tatuaje. Cada pieza empieza como una plantilla violeta y termina en tinta.
          </p>
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noopener"
            className="button self-start bg-blood text-bone hover:bg-bone hover:text-night"
          >
            Pedir cita
          </a>
        </div>
      </div>
    </section>
  );
}
