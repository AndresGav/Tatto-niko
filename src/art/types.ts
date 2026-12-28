export type Shape = {
  d: string;
  /** Se rellena de negro cuando la pieza pasa de plantilla a tinta. */
  solid?: boolean;
  /** Línea fina. */
  fine?: boolean;
  /** Solo aparece en la versión con tinta (puntillismo, sombras). */
  inkOnly?: boolean;
  transform?: string;
};

export type Art = {
  viewBox: string;
  /** Trazos únicos, normalmente sobre el eje central. */
  shapes: Shape[];
  /** Trazos de la mitad derecha; la izquierda se refleja sola. */
  mirrored?: Shape[];
};
