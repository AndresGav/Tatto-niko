import { flash } from "@/art/flash";
import { Inked } from "./inked";

export function FlashSheet() {
  return (
    <section id="flash" className="px-5 pt-24 pb-24 md:px-[3vw] md:pt-32">
      <div className="mb-10 flex flex-col gap-4 md:mb-14 md:flex-row md:items-end md:justify-between">
        <h2 className="heading">Hoja de flash</h2>
        <p className="max-w-[38ch] text-lg">
          Diseños listos para tatuar. Elige uno tal cual o úsalo como punto de partida para el tuyo.
        </p>
      </div>
      <ul className="grid grid-cols-2 border border-bone/40 md:grid-cols-12 md:grid-rows-[24rem_26rem]">
        {flash.map(({ name, art, className }) => (
          <li
            key={name}
            className={`flex flex-col p-4 outline-1 outline-bone/40 md:p-6 ${className}`}
          >
            <Inked art={art} className="h-56 md:h-auto md:min-h-0 md:flex-1" />
            <h3 className="mt-4 font-display text-2xl font-medium">{name}</h3>
          </li>
        ))}
      </ul>
    </section>
  );
}
