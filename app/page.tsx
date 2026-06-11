import Navbar from "@/components/Navbar";
import Hero3D from "@/components/Hero3D";
import Despre from "@/components/Despre";
import Preturi from "@/components/Preturi";
import Galerie from "@/components/Galerie";
import Instructori from "@/components/Instructori";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import { AmbientController } from "@/components/Ambient";

export default function Home() {
  return (
    <>
      <AmbientController />
      <Navbar />
      <main>
        <Hero3D />
        <Despre />
        <Preturi />
        <Galerie />
        <Instructori />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
