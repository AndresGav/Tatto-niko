# Niko · Estudio de tatuaje

Sitio web hecho con Next.js (App Router), TypeScript, Tailwind CSS 4 y Motion.

## Empezar

```bash
npm install
npm run dev
```

Abre http://localhost:3000. Otros comandos: `npm run build`, `npm start`, `npm run lint`.

## Dónde está cada cosa

| Ruta | Contenido |
| --- | --- |
| `src/config/site.ts` | WhatsApp, Instagram, dirección, menú y pasos del proceso |
| `src/art/` | Dibujos en SVG, definidos como datos |
| `src/components/` | Secciones de la página |
| `src/app/globals.css` | Colores, tipografías y estilos compartidos |

## Animaciones

- `components/hero.tsx`: el scroll convierte la plantilla violeta en tinta negra.
- `components/inked.tsx`: el mismo efecto al entrar en pantalla. Se usa con `<Inked art={...} />`.
- `.draw-line` en `globals.css`: traza las líneas de un dibujo al cargar.

Todas respetan la opción de "reducir movimiento" del sistema.

## Pendiente

- Añadir el número de WhatsApp en `site.ts` (el formulario está desactivado hasta entonces).
- Sustituir los diseños de `src/art/flash.ts` por trabajos reales del estudio.
