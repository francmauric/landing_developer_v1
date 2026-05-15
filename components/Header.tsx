"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useTranslation } from "@/context/TranslationContext";
import LanguageSwitcher from "./LanguageSwitcher";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

export default function Header() {
  const headerRef = useRef<HTMLElement>(null);
  const { t } = useTranslation();

  useGSAP(() => {
    gsap.to(headerRef.current, {
      scrollTrigger: {
        trigger: document.body,
        start: "top -50",
        end: "+=1",
        toggleActions: "play none none reverse",
      },
      backgroundColor: "rgba(0, 0, 0, 0.6)",
      backdropFilter: "blur(12px)",
      boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.5)",
      borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
      paddingTop: "1rem",
      paddingBottom: "1rem",
      duration: 0.3,
      ease: "power2.inOut",
    });
  });

  return (
    <header
      ref={headerRef}
      className="fixed top-0 left-0 w-full z-50 py-6 bg-transparent"
    >
      <div className="container mx-auto px-6 flex justify-between items-center">
        <Link href="/" className="text-white text-2xl font-bold tracking-tighter">
          FRAM_CODE<span className="text-emerald-400">.</span>
        </Link> 
        <div className="flex items-center gap-6">
          <nav className="hidden md:flex gap-8">
            <Link href="#about-me" className="text-gray-300 hover:text-white transition-colors">
              {t("header.about")}
            </Link>
            <Link href="#services" className="text-gray-300 hover:text-white transition-colors">
              {t("header.services")}
            </Link>
            <Link href="#projects" className="text-gray-300 hover:text-white transition-colors">
              {t("header.projects")}
            </Link>
            <Link href="#contact" className="text-gray-300 hover:text-white transition-colors">
              {t("header.contact")}
            </Link>
          </nav>
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
}
