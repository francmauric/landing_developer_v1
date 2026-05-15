import Hero from "@/components/Hero";
import Markesina from "@/components/Markesina";
import Problem from "@/components/Problem";
import AboutMe from "@/components/AboutMe";
import Enfoque from "@/components/Enfoque";
import Services from "@/components/Services";
import Projects from "@/components/Projects";
import Contact from "@/components/Contact";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col">
      <Hero />
      <Markesina />
      <AboutMe />
      <Problem />
      <Enfoque />
      <Services />
      <Projects />
      <Contact />
    </main>
  );
}
