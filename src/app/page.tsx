import { Booking } from "@/components/booking";
import { FlashSheet } from "@/components/flash-sheet";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { Process } from "@/components/process";

export default function Home() {
  return (
    <>
      <Header />
      <main id="inicio">
        <Hero />
        <FlashSheet />
        <Process />
        <Booking />
      </main>
      <Footer />
    </>
  );
}
