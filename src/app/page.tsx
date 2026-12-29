import { Booking } from "@/components/booking";
import { FlashSheet } from "@/components/flash-sheet";
import { Footer } from "@/components/footer";
import { FromScratch } from "@/components/from-scratch";
import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { Process } from "@/components/process";
import { TattooStage } from "@/components/tattoo-stage";

export default function Home() {
  return (
    <>
      <Header />
      <main id="inicio">
        <TattooStage>
          <Hero />
          <FromScratch />
        </TattooStage>
        <FlashSheet />
        <Process />
        <Booking />
      </main>
      <Footer />
    </>
  );
}
