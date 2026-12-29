import { nav, site } from "@/config/site";

export function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-20 bg-night/90 backdrop-blur-sm">
      <div className="flex h-14 items-center justify-between px-5 md:px-[3vw]">
        <a href="#inicio" className="font-display text-3xl font-semibold">
          {site.name}
        </a>
        <nav aria-label="Principal" className="flex gap-1">
          {nav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="flex h-11 items-center px-2.5 font-medium underline decoration-transparent decoration-2 underline-offset-8 transition-colors hover:decoration-blood md:px-4"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
