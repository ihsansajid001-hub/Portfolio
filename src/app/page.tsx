import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import StackStrip from "@/components/StackStrip";
import About from "@/components/About";
import Work from "@/components/Work";
import Approach from "@/components/Approach";
import Lately from "@/components/Lately";
import Contact from "@/components/Contact";
import SandLayer from "@/components/SandLayer";
import Reveals from "@/components/Reveals";

export default function Home() {
  return (
    <>
      <div className="atmo" aria-hidden />
      <SandLayer />
      <div className="grain" aria-hidden />
      <div className="flash" aria-hidden />
      <div className="stage">
      <Nav />
      <main className="relative z-10">
        <Hero />
        <StackStrip />
        <About />
        <Work />
        <Approach />
        <Lately />
        <Contact />
      </main>
      </div>
      <Reveals />
    </>
  );
}
