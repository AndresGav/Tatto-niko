import { bloom } from "@/art/flash";
import { steps } from "@/config/site";
import { Inked } from "./inked";

export function Process() {
  return (
    <section
      id="proceso"
      className="grid gap-12 px-5 py-24 md:grid-cols-2 md:px-[3vw] md:py-32"
    >
      <div className="self-start md:sticky md:top-28">
        <h2 className="heading">De la idea a la piel</h2>
        <Inked art={bloom} className="mt-10 hidden aspect-square w-[min(30vw,55svh)] md:block" />
      </div>
      <ol className="flex flex-col">
        {steps.map((step, index) => (
          <li
            key={step.title}
            className="grid grid-cols-[4rem_1fr] border-t-2 border-ink py-8 md:grid-cols-[7rem_1fr] md:py-12"
          >
            <span aria-hidden="true" className="font-display text-6xl leading-none font-semibold text-stencil md:text-8xl">
              {index + 1}
            </span>
            <div>
              <h3 className="font-display text-4xl leading-none font-semibold md:text-5xl">{step.title}</h3>
              <p className="mt-3 max-w-[42ch] text-lg">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
