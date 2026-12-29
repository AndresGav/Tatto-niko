import type { Tattoo } from "@/art/tattoo";

type Props = {
  art: Tattoo;
  /** Muestra el boceto violeta debajo de la tinta. */
  stencil?: boolean;
  className?: string;
};

/** Dibujo tatuable. La tinta empieza oculta y TattooStage la descubre paso a paso. */
export function TattooDrawing({ art, stencil = false, className = "" }: Props) {
  const turn = new Map(art.sequence.map((step, position) => [step, position]));
  return (
    <svg
      viewBox={art.viewBox}
      aria-hidden="true"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`text-bone ${className}`}
    >
      {art.steps.map((step, index) => {
        const position = turn.get(index)!;
        const ready = position < art.ready;
        const mask = `${art.id}-${index}`;
        return (
          <g key={index}>
            {step.opaque && !step.more && <path d={step.d} fill="var(--color-night)" />}
            {stencil && !ready && (
              <path data-stencil d={step.d} stroke="var(--color-stencil)" strokeWidth={(step.width ?? 1.8) * 0.6} />
            )}
            {step.sweep && !ready && (
              <mask id={mask} maskUnits="userSpaceOnUse" x="-50%" y="-50%" width="200%" height="200%">
                <path
                  d={step.sweep.d}
                  stroke="#fff"
                  strokeWidth={step.sweep.width}
                  data-trace={position}
                />
              </mask>
            )}
            <g
              fill={step.solid ? "currentColor" : step.more ? "var(--color-night)" : "none"}
              stroke={step.solid ? "none" : "currentColor"}
              strokeWidth={step.width}
              mask={step.sweep && !ready ? `url(#${mask})` : undefined}
              data-step={ready ? undefined : position}
              className={ready ? undefined : "tattoo-step"}
            >
              {[step.d, ...(step.more ?? [])].map((d, piece) => (
                <path key={piece} d={d} />
              ))}
            </g>
          </g>
        );
      })}
    </svg>
  );
}
