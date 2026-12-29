import type { Art, Shape } from "@/art/types";

type Props = {
  art: Art;
  /** "stencil": solo línea. "ink": línea, negros sólidos y puntillismo. */
  variant: "stencil" | "ink";
  className?: string;
};

export function Drawing({ art, variant, className }: Props) {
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
