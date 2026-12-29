import { chrysanthemum } from "@/art/chrysanthemum";
import { TattooDrawing } from "./tattoo-drawing";

/** Segunda escena: no hay boceto, la máquina dibuja desde cero. */
export function FromScratch() {
  return (
    <section data-scene className="relative h-[200svh] motion-reduce:h-auto">
      <div className="sticky top-0 flex h-svh flex-col justify-end gap-6 overflow-hidden px-5 pt-20 pb-8 md:grid md:grid-cols-[1.15fr_1fr] md:items-center md:gap-[5vw] md:px-[3vw] md:pt-14 md:pb-0">
        <TattooDrawing
          art={chrysanthemum}
          className="min-h-0 w-full flex-1 md:h-[84svh] md:flex-none"
        />
        <div>
          <h2 className="heading">Hecho desde cero</h2>
          <p className="mt-5 max-w-[34ch] text-lg md:mt-6 md:text-xl">
            Tu diseño se dibuja para ti y para la parte del cuerpo donde va a vivir.
          </p>
        </div>
      </div>
    </section>
  );
}
