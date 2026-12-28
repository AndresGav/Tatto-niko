/** Datos del estudio y textos que se repiten. Edita aquí, no en los componentes. */
export const site = {
  name: "Niko",
  title: "Niko · Estudio de tatuaje",
  description:
    "Estudio de tatuaje Niko. Diseños propios, plantilla a medida y citas personalizadas.",
  /** Solo dígitos, con código de país. Ejemplo: "5215512345678". Vacío = formulario desactivado. */
  whatsapp: "",
  /** URL completa. Vacío = no se muestra el enlace. */
  instagram: "",
  /** Vacío = no se muestra. */
  address: "",
};

export const nav = [
  { href: "#flash", label: "Flash" },
  { href: "#proceso", label: "Proceso" },
  { href: "#cita", label: "Cita" },
];

export const steps = [
  {
    title: "Idea",
    text: "Nos cuentas qué quieres, en qué parte del cuerpo y de qué tamaño. Las referencias ayudan, aunque sean de otro estilo.",
  },
  {
    title: "Plantilla",
    text: "Dibujamos la pieza y la pasamos a la piel en violeta. Se mueve, se agranda o se repite hasta que te guste en el espejo.",
  },
  {
    title: "Tinta",
    text: "Primero la línea, después las sombras. Paramos cuando lo necesites.",
  },
  {
    title: "Cuidado",
    text: "Te vas con la pieza cubierta y con instrucciones claras para curarla en casa.",
  },
];
