import { notFound } from "next/navigation";
import { Workbench } from "./workbench";

/** Solo en desarrollo: genera la imagen de la máquina que usan los celulares. */
export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return <Workbench />;
}
