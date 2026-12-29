# Niko · Estudio de tatuaje

Sitio web hecho con Next.js (App Router), TypeScript, Tailwind CSS 4, Motion y Three.js.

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
| `src/machine/` | Máquina de tatuar 3D y recorrido de la aguja |
| `src/components/` | Secciones de la página |
| `src/app/globals.css` | Colores, tipografías y estilos compartidos |

## Animaciones

- `components/tattoo-stage.tsx`: lleva la máquina de tatuar por las secciones con `data-scene` y entinta sus dibujos según el scroll. Al subir, la tinta se deshace.
- El scroll marca hasta dónde llegar y la máquina avanza a un ritmo máximo (`PACE` en `tattoo-stage.tsx`). Lo que ya salió de la pantalla se completa solo.
- `components/hero.tsx` y `from-scratch.tsx`: las dos escenas, el koi sobre su boceto y el crisantemo desde cero.
- `art/koi.ts` y `art/chrysanthemum.ts`: los dibujos y el orden en que se tatúan.
- `machine/machine.ts`: el modelo 3D (Three.js). Solo se descarga en pantallas grandes con ratón. En celulares se usa `machine/machine.webp`, una imagen del mismo modelo. Si cambias el modelo, vuelve a generarla en http://localhost:3000/taller (esa página solo existe en desarrollo).
- `components/inked.tsx`: plantilla que pasa a tinta al entrar en pantalla. Se usa con `<Inked art={...} />`.

Con la opción de "reducir movimiento" del sistema, los dibujos aparecen ya terminados y sin máquina.

## Pendiente

- Añadir el número de WhatsApp en `site.ts` (el formulario está desactivado hasta entonces).
- Sustituir los diseños de `src/art/flash.ts` por trabajos reales del estudio.
