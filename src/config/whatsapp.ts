import { site } from "./site";

type Request = { name?: string; idea?: string; placement?: string; size?: string };

/** Enlace que abre WhatsApp con el mensaje escrito. Los datos vacíos no aparecen. */
export function whatsappLink({ name, idea, placement, size }: Request = {}) {
  // En WhatsApp, *texto* se ve en negrita.
  const details = [
    idea && `✨ *Mi idea:* ${idea}`,
    placement && `📍 *Zona del cuerpo:* ${placement}`,
    size && `📏 *Tamaño:* ${size}`,
  ].filter(Boolean);

  const message = [
    `¡Hola, ${site.name}! 👋`,
    `${name ? `Soy *${name}* y quiero` : "Quiero"} pedir una cita para un tatuaje.`,
    details.join("\n"),
    "¿Qué fechas tienes disponibles? 🖤",
  ]
    .filter(Boolean)
    .join("\n\n");

  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}
