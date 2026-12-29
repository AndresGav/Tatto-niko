import { site } from "@/config/site";

export function Footer() {
  return (
    <footer className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-bone/20 px-5 py-10 md:px-[3vw]">
      <p className="font-display text-4xl font-semibold">{site.name}</p>
      {site.address && <p>{site.address}</p>}
      {site.instagram && (
        <a href={site.instagram} className="underline underline-offset-4">
          Instagram
        </a>
      )}
      <a href="#inicio" className="underline underline-offset-4">
        Volver arriba
      </a>
    </footer>
  );
}
