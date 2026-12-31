"use client";

import { Footer } from "@/components/layout/Footer";
import { MobileNav, Navbar } from "@/components/layout/Navbar";
import { SpaceBackground } from "@/components/layout/SpaceBackground";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { CurrentlyExploring } from "@/components/sections/CurrentlyExploring";
import { Education } from "@/components/sections/Education";
import { Experience } from "@/components/sections/Experience";
import { Hero } from "@/components/sections/Hero";
import { AcademicProjects, OpenSource } from "@/components/sections/OpenSource";
import { Projects } from "@/components/sections/Projects";
import { Skills } from "@/components/sections/Skills";
import { initScrollReveal } from "@/lib/scrollReveal";
import { initSmoothScroll } from "@/lib/smoothScroll";
import { useEffect } from "react";

export default function App() {
  useEffect(() => initSmoothScroll(), []);
  useEffect(() => initScrollReveal(), []);

  return (
    <>
      <SpaceBackground />
      <Navbar />
      <MobileNav />
      <main className="relative z-10">
        <Hero />
        <About />
        <Projects />
        <Experience />
        <Skills />
        <OpenSource />
        <AcademicProjects />
        <Education />
        <CurrentlyExploring />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
