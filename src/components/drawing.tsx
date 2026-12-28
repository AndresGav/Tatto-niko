import type { Art, Shape } from "@/art/types";

type Props = {
  art: Art;
  /** "stencil": solo línea. "ink": línea, negros sólidos y puntillismo. */
  variant: "stencil" | "ink";
  /** Traza las líneas al cargar la página. */
  draw?: boolean;
  className?: string;
};

export function Drawing({ art, variant, draw = false, className }: Props) {
  const ink = variant === "ink";

  const render = (shape: Shape, index: number) => {
    if (shape.inkOnly && !ink) return null;
    return (
      <path
        key={index}
        d={shape.d}
        transform={shape.transform}
        fill={ink && shape.solid ? "currentColor" : "none"}
        stroke={shape.inkOnly ? "none" : "currentColor"}
        strokeWidth={shape.fine ? 1.3 : 2.6}
        pathLength={draw ? 1 : undefined}
        className={draw ? "draw-line" : undefined}
        style={draw ? { animationDelay: `${index * 70}ms` } : undefined}
      />
    );
  };

  const half = art.mirrored?.map(render);

  return (
    <svg
      viewBox={art.viewBox}
      aria-hidden="true"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {half && <g>{half}</g>}
      {half && <g transform="scale(-1 1)">{half}</g>}
      <g>{art.shapes.map(render)}</g>
    </svg>
  );
}
