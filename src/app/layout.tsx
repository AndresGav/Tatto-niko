import type { Metadata, Viewport } from "next";
import { Familjen_Grotesk, Grenze_Gotisch } from "next/font/google";
import { site } from "@/config/site";
import "./globals.css";

const display = Grenze_Gotisch({ variable: "--font-grenze", subsets: ["latin"] });
const body = Familjen_Grotesk({ variable: "--font-familjen", subsets: ["latin"] });

export const metadata: Metadata = {
  title: site.title,
  description: site.description,
};

export const viewport: Viewport = { themeColor: "#0b0b0c", colorScheme: "dark" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${display.variable} ${body.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
