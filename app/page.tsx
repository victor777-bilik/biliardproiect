import Navbar from "@/components/Navbar";
import Hero3D from "@/components/Hero3D";
import Despre from "@/components/Despre";
import Preturi from "@/components/Preturi";
import Galerie from "@/components/Galerie";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero3D />
        <Despre />
        <Preturi />
        <Galerie />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
