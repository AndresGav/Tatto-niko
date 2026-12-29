"use client";

import type { FormEvent } from "react";
import { whatsappLink } from "@/config/whatsapp";

export function Booking() {
  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const read = (field: string) => String(data.get(field) ?? "").trim();
    window.open(
      whatsappLink({
        name: read("nombre"),
        idea: read("idea"),
        placement: read("zona"),
        size: read("tamano"),
      }),
      "_blank",
      "noopener",
    );
  }

  return (
    <section id="cita" className="bg-coal px-5 py-24 md:px-[3vw] md:py-32">
      <div className="grid gap-12 md:grid-cols-2">
        <div>
          <h2 className="heading">Cuéntanos tu idea</h2>
          <p className="mt-6 max-w-[38ch] text-lg">
            Completa lo que ya tengas claro y preparamos el mensaje de WhatsApp. Lo revisas y lo envías tú.
          </p>
        </div>
        <form onSubmit={send} className="grid gap-7 sm:grid-cols-2">
          <label className="field sm:col-span-2">
            Nombre
            <input name="nombre" autoComplete="name" />
          </label>
          <label className="field sm:col-span-2">
            Idea
            <textarea name="idea" rows={3} />
          </label>
          <label className="field">
            Zona del cuerpo
            <input name="zona" />
          </label>
          <label className="field">
            Tamaño aproximado
            <select name="tamano" defaultValue="">
              <option value="">Aún no lo sé</option>
              <option>Pequeño (hasta 5 cm)</option>
              <option>Mediano (5 a 15 cm)</option>
              <option>Grande (más de 15 cm)</option>
            </select>
          </label>
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="button bg-blood text-bone hover:bg-bone hover:text-night"
            >
              Abrir WhatsApp
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
