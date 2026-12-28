"use client";

import type { FormEvent } from "react";
import { site } from "@/config/site";

export function Booking() {
  const ready = site.whatsapp !== "";

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const message = [
      `Hola, soy ${data.get("nombre")} y quiero pedir una cita.`,
      `Idea: ${data.get("idea")}`,
      `Zona: ${data.get("zona")}`,
      `Tamaño: ${data.get("tamano")}`,
    ].join("\n");
    window.open(
      `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener",
    );
  }

  return (
    <section id="cita" className="bg-stencil px-5 py-24 text-paper md:px-[3vw] md:py-32">
      <div className="grid gap-12 md:grid-cols-2">
        <div>
          <h2 className="heading">Cuéntanos tu idea</h2>
          <p className="mt-6 max-w-[38ch] text-lg">
            Con estos datos preparamos el mensaje de WhatsApp. Lo revisas y lo envías tú.
          </p>
        </div>
        <form onSubmit={send} className="grid gap-7 sm:grid-cols-2">
          <label className="field sm:col-span-2">
            Nombre
            <input name="nombre" autoComplete="name" required />
          </label>
          <label className="field sm:col-span-2">
            Idea
            <textarea name="idea" rows={3} required />
          </label>
          <label className="field">
            Zona del cuerpo
            <input name="zona" required />
          </label>
          <label className="field">
            Tamaño aproximado
            <select name="tamano" defaultValue="Mediano (5 a 15 cm)">
              <option>Pequeño (hasta 5 cm)</option>
              <option>Mediano (5 a 15 cm)</option>
              <option>Grande (más de 15 cm)</option>
            </select>
          </label>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={!ready}
              className="button bg-paper text-ink enabled:hover:bg-ink enabled:hover:text-paper disabled:cursor-not-allowed disabled:opacity-60"
            >
              Abrir WhatsApp
            </button>
            {!ready && <p className="mt-3">Las citas por WhatsApp estarán disponibles pronto.</p>}
          </div>
        </form>
      </div>
    </section>
  );
}
