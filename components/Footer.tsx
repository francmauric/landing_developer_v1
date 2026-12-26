"use client";

import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useTranslation } from "@/context/TranslationContext";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

// ── Social link data ──────────────────────────────────────────────────────────
const socials = [
  {
    id: "instagram",
    label: "Instagram",
    href: "https://www.instagram.com/francomauriciocuello/",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    id: "tiktok",
    label: "TikTok",
    href: "https://www.tiktok.com/@francocuello.dev",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.75a4.85 4.85 0 0 1-1.01-.06z" />
      </svg>
    ),
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/francocuellodeveloper/",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
  },
];

export default function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const topRef    = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const { t } = useTranslation();

  // ── Scroll-triggered entrance ─────────────────────────────────────────────
  useGSAP(() => {
    if (topRef.current) {
      gsap.fromTo(
        topRef.current.children,
        { opacity: 0, y: 40, filter: "blur(10px)" },
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          stagger: 0.12,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: footerRef.current,
            start: "top 85%",
            toggleActions: "play none none none",
          },
        }
      );
    }

    if (bottomRef.current) {
      gsap.fromTo(
        bottomRef.current,
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: {
            trigger: footerRef.current,
            start: "top 75%",
            toggleActions: "play none none none",
          },
        }
      );
    }
  }, { scope: footerRef });

  const navLinks = [
    { label: t("header.about"   as any) as string, href: "#about-me" },
    { label: t("header.services" as any) as string, href: "#services" },
    { label: t("header.projects" as any) as string, href: "#projects" },
    { label: t("header.contact" as any)  as string, href: "#contact"  },
  ];

  const footerCopy   = t("footer.copy"    as any) as string;
  const footerTagline = t("footer.tagline" as any) as string;

  return (
    <footer
      ref={footerRef}
      className="relative bg-black text-white overflow-hidden border-t border-zinc-900"
    >
      {/* ── Top glow line ───────────────────────────────────────────────────── */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent shadow-[0_0_20px_rgba(52,211,153,0.4)] pointer-events-none" />

      {/* ── Subtle grid ─────────────────────────────────────────────────────── */}
      {/* <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)",
          backgroundSize: "50px 50px",
        }}
      /> */}

      {/* ── Main content ────────────────────────────────────────────────────── */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 pt-16 pb-8">

        {/* Top section */}
        <div ref={topRef} className="flex flex-col lg:flex-row items-center lg:items-start justify-between gap-10 pb-12">

          {/* Logo + tagline */}
          <div className="flex flex-col items-center lg:items-start gap-3">
            <Link
              href="/"
              aria-label="FRAM_CODE — Home"
              className="group inline-flex items-center gap-3 text-white text-2xl font-bold tracking-tighter hover:opacity-90 transition-opacity"
            >
              <Image
                src="/logo_blanco.png"
                alt="FRAM_CODE logo"
                width={48}
                height={48}
                className="w-11 h-11 sm:w-12 sm:h-12 object-contain transition-transform duration-300 group-hover:scale-105"
              />
              <span>
                FRAM_CODE<span className="text-emerald-400">.</span>
              </span>
            </Link>
            <p className="text-gray-500 text-sm max-w-[240px] text-center lg:text-left leading-relaxed">
              {footerTagline}
            </p>
            {/* Decorative glow accent */}
            <div className="h-px w-16 bg-gradient-to-r from-emerald-500 to-transparent shadow-[0_0_10px_rgba(16,185,129,0.7)] mt-1" />
          </div>

          {/* Nav links */}
          <nav className="flex flex-wrap justify-center gap-x-8 gap-y-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-gray-400 hover:text-white text-sm font-medium transition-colors duration-200 relative group"
              >
                {link.label}
                <span className="absolute -bottom-0.5 left-0 w-0 h-px bg-emerald-400 group-hover:w-full transition-all duration-300" />
              </Link>
            ))}
          </nav>

          {/* Social links */}
          <div className="flex items-center gap-4">
            {socials.map((social) => (
              <a
                key={social.id}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                className="group relative w-11 h-11 flex items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/60 text-gray-400 hover:text-emerald-400 hover:border-emerald-500/40 hover:bg-emerald-500/5 hover:shadow-[0_0_20px_rgba(52,211,153,0.15)] transition-all duration-300"
              >
                {social.icon}
              </a>
            ))}
          </div>

        </div>

        {/* Divider */}
        <div className="h-px bg-zinc-900" />

        {/* Bottom section */}
        <div ref={bottomRef} className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 opacity-0">
          <p className="text-gray-600 text-xs font-mono tracking-wide">
            {footerCopy}
          </p>
          <p className="text-gray-700 text-xs font-mono">
            Built with{" "}
            <span className="text-emerald-600">Next.js</span>
            {" · "}
            <span className="text-violet-600">GSAP</span>
          </p>
        </div>

      </div>
    </footer>
  );
}
