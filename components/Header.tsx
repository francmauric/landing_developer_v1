"use client";

import { useRef, useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useTranslation } from "@/context/TranslationContext";
import LanguageSwitcher from "./LanguageSwitcher";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

export default function Header() {
  const headerRef = useRef<HTMLElement>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { t } = useTranslation();

  const navItems = [
    { href: "#about-me", label: t("header.about") },
    { href: "#services", label: t("header.services") },
    { href: "#projects", label: t("header.projects") },
    { href: "#contact", label: t("header.contact") },
  ];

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

  // Bloquea el scroll del body cuando el menú móvil está abierto y cierra con Escape / resize a desktop
  useEffect(() => {
    if (!isMenuOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMenuOpen(false);
    };

    const handleResize = () => {
      if (window.innerWidth >= 768) setIsMenuOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
    };
  }, [isMenuOpen]);

  const handleMobileNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    e.preventDefault();
    setIsMenuOpen(false);
    document.body.style.overflow = "";

    // Espera un frame para que el scroll vuelva a habilitarse antes de navegar a la sección
    requestAnimationFrame(() => {
      const target = document.querySelector(href);
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
      }
    });
  };

  return (
    <>
      <header
        ref={headerRef}
        className="fixed top-0 left-0 w-full z-50 py-5 md:py-6 bg-transparent"
      >
        <div className="container mx-auto px-5 sm:px-6 flex justify-between items-center">
          <Link
            href="/"
            onClick={() => setIsMenuOpen(false)}
            aria-label="FRAM_CODE — Home"
            className="group inline-flex items-center gap-2.5 text-white text-xl sm:text-2xl font-bold tracking-tighter relative z-50"
          >
            <Image
              src="/logo_blanco.png"
              alt="FRAM_CODE logo"
              width={44}
              height={44}
              priority
              className="w-10 h-10 sm:w-11 sm:h-11 object-contain transition-all duration-300 group-hover:scale-105 group-hover:drop-shadow-[0_0_10px_rgba(255,255,255,0.35)]"
            />
            <span>
              FRAM_CODE<span className="text-emerald-400">.</span>
            </span>
          </Link>

          <div className="flex items-center gap-3 md:gap-6 relative z-50">
            {/* Navegación Desktop */}
            <nav className="hidden md:flex gap-8">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <LanguageSwitcher />

            {/* Botón Burger Moderno (solo móvil) */}
            <motion.button
              type="button"
              onClick={() => setIsMenuOpen((prev) => !prev)}
              aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-menu"
              whileTap={{ scale: 0.92 }}
              className={`md:hidden relative w-10 h-10 rounded-full border backdrop-blur-md flex items-center justify-center transition-colors duration-300 ${
                isMenuOpen
                  ? "bg-emerald-500/15 border-emerald-400/40 shadow-[0_0_20px_rgba(52,211,153,0.25)]"
                  : "bg-white/5 border-white/10 hover:bg-white/10"
              }`}
            >
              <div className="w-[18px] h-3.5 relative flex flex-col justify-between items-end">
                <motion.span
                  animate={
                    isMenuOpen
                      ? { rotate: 45, y: 6, width: "18px" }
                      : { rotate: 0, y: 0, width: "18px" }
                  }
                  transition={{ type: "spring", stiffness: 360, damping: 28 }}
                  className="block h-[2px] rounded-full bg-white origin-center"
                />
                <motion.span
                  animate={
                    isMenuOpen
                      ? { opacity: 0, x: 8 }
                      : { opacity: 1, x: 0 }
                  }
                  transition={{ duration: 0.18 }}
                  className="block h-[2px] w-3 rounded-full bg-emerald-400"
                />
                <motion.span
                  animate={
                    isMenuOpen
                      ? { rotate: -45, y: -6, width: "18px" }
                      : { rotate: 0, y: 0, width: "14px" }
                  }
                  transition={{ type: "spring", stiffness: 360, damping: 28 }}
                  className="block h-[2px] rounded-full bg-white origin-center"
                />
              </div>
            </motion.button>
          </div>
        </div>
      </header>

      {/* Menú Overlay Full-Screen Responsive */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, clipPath: "inset(0% 0% 100% 0%)" }}
            animate={{ opacity: 1, clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ opacity: 0, clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-40 md:hidden bg-zinc-950/95 backdrop-blur-2xl flex flex-col justify-between px-6 pt-24 pb-8 overflow-y-auto font-sans"
          >
            {/* Fondo ambiental coherente con la landing (grid + glows emerald/violet) */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
              <div
                className="absolute inset-0 opacity-[0.04]"
                style={{
                  backgroundImage:
                    "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)",
                  backgroundSize: "48px 48px",
                }}
              />
              <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-violet-500/20 blur-[110px]" />
              <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-emerald-500/15 blur-[110px]" />
            </div>

            {/* Navegación editorial numerada */}
            <nav className="relative z-10 flex flex-col mt-2 border-t border-white/10">
              {navItems.map((item, idx) => (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: 12, filter: "blur(6px)" }}
                  transition={{
                    duration: 0.38,
                    delay: 0.08 + idx * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <a
                    href={item.href}
                    onClick={(e) => handleMobileNavClick(e, item.href)}
                    className="group flex items-center justify-between py-5 border-b border-white/[0.08] active:bg-white/[0.03] transition-colors"
                  >
                    <div className="flex items-baseline gap-4">
                      <span className="font-mono text-xs text-emerald-400/80 tracking-[0.2em]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="text-3xl font-bold tracking-tight text-white group-hover:text-violet-200 transition-colors">
                        {item.label}
                      </span>
                    </div>
                    <span className="w-9 h-9 rounded-full border border-white/10 bg-white/[0.03] flex items-center justify-center text-zinc-400 group-hover:text-emerald-400 group-hover:border-emerald-400/40 transition-all">
                      <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </a>
                </motion.div>
              ))}
            </nav>

            {/* Bloque inferior: CTA principal + estado de disponibilidad */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.35, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 mt-8 flex flex-col gap-5"
            >
              <a
                href="#contact"
                onClick={(e) => handleMobileNavClick(e, "#contact")}
                className="group w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-white text-zinc-950 font-semibold text-sm tracking-tight hover:bg-violet-100 transition-all shadow-[0_0_30px_rgba(167,139,250,0.22)]"
              >
                <span>{t("hero.cta_primary")}</span>
                <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>

              <div className="flex items-center justify-center gap-2.5 pt-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400 text-center">
                  {t("hero.subtitle")}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
