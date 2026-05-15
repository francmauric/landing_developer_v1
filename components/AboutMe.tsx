"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useTranslation } from "@/context/TranslationContext";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

export default function AboutMe() {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const blockRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imageRef1 = useRef<HTMLDivElement>(null);
  const imageRef2 = useRef<HTMLDivElement>(null);
  const hookRef = useRef<HTMLDivElement>(null);
  const cursorGlowRef = useRef<HTMLDivElement>(null);
  const { t, language } = useTranslation();

  useGSAP(() => {
    // Title typewriter entrance
    if (titleRef.current) {
      const chars = titleRef.current.querySelectorAll(".title-char");
      gsap.from(chars, {
        opacity: 0,
        y: 12,
        stagger: 0.04,
        ease: "none",
        scrollTrigger: {
          trigger: titleRef.current,
          start: "top 85%",
          end: "top 50%",
          scrub: true,
        },
      });
    }

    // Text blocks: staggered fade-blur-up
    blockRefs.current.forEach((block) => {
      if (!block) return;
      gsap.fromTo(
        block,
        { opacity: 0, filter: "blur(10px)", y: 40 },
        {
          opacity: 1,
          filter: "blur(0px)",
          y: 0,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: block,
            start: "top 80%",
            end: "top 45%",
            scrub: 1,
          },
        }
      );
    });

    // Image 1: slides in from left
    if (imageRef1.current) {
      gsap.fromTo(
        imageRef1.current,
        { opacity: 0, x: -80 },
        {
          opacity: 1,
          x: 0,
          ease: "power3.out",
          scrollTrigger: {
            trigger: imageRef1.current,
            start: "top 80%",
            end: "top 40%",
            scrub: 1.2,
          },
        }
      );
    }

    // Image 2: slides in from right with subtle parallax
   /*  if (imageRef2.current) {
      gsap.fromTo(
        imageRef2.current,
        { opacity: 0, x: 80 },
        {
          opacity: 1,
          x: 0,
          ease: "power3.out",
          scrollTrigger: {
            trigger: imageRef2.current,
            start: "top 80%",
            end: "top 40%",
            scrub: 1.2,
          },
        }
      );
    } */

    // Hook phrase: dramatic reveal from below
    if (hookRef.current) {
      gsap.fromTo(
        hookRef.current,
        { opacity: 0, y: 60, filter: "blur(16px)" },
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          ease: "power4.out",
          scrollTrigger: {
            trigger: hookRef.current,
            start: "top 85%",
            end: "top 50%",
            scrub: 1,
            //markers:true,
          },
        }
      );
    }

    // Mouse-following glow orb
    let removeListener: (() => void) | null = null;
    if (cursorGlowRef.current) {
      const xTo = gsap.quickTo(cursorGlowRef.current, "x", { duration: 0.9, ease: "power3" });
      const yTo = gsap.quickTo(cursorGlowRef.current, "y", { duration: 0.9, ease: "power3" });
      const onMouseMove = (e: MouseEvent) => { xTo(e.clientX); yTo(e.clientY); };
      window.addEventListener("mousemove", onMouseMove);
      removeListener = () => window.removeEventListener("mousemove", onMouseMove);
    }

    return () => { if (removeListener) removeListener(); };
  }, { scope: sectionRef, dependencies: [language] });

  const eyebrow = t("aboutme.eyebrow" as any);
  const title = t("aboutme.title" as any);
  const tag1 = t("aboutme.tag1" as any);
  const tag2 = t("aboutme.tag2" as any);
  const tag3 = t("aboutme.tag3" as any);
  const block1 = t("aboutme.block1" as any);
  /* const block2 = t("aboutme.block2" as any); */
  /* const block3 = t("aboutme.block3" as any); */
  const hook = t("aboutme.hook" as any);

  return (
    <section
      key={language}
      ref={sectionRef}
      id="about-me"
      className="relative bg-zinc-950 text-white overflow-hidden"
    >
      {/* Background: interactive glow + grid + vignette */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)",
            backgroundSize: "50px 50px",
          }}
        />
        <div
          ref={cursorGlowRef}
          className="absolute top-0 left-0 w-[650px] h-[650px] bg-emerald-500/10 rounded-full blur-[150px] -translate-x-1/2 -translate-y-1/2"
        />
        <div className="absolute inset-0 shadow-[inset_0_0_180px_rgba(9,9,11,0.95)]" />
      </div>

      {/* ─── INTRO BLOCK ─────────────────────────────────────── */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 pt-28 pb-16">
        {/* Eyebrow */}
        <p className="text-emerald-400 text-sm font-semibold tracking-[0.35em] uppercase mb-5">
          {eyebrow}
        </p>

        {/* Main title — typewriter chars */}
        <h2
          ref={titleRef}
          className="text-5xl md:text-7xl font-black leading-none tracking-tight mb-12 flex flex-wrap gap-x-[0.2em]"
        >
          {title.split(" ").map((word: string, wIdx: number) => (
            <span key={wIdx} className="inline-block whitespace-nowrap">
              {word.split("").map((char: string, cIdx: number) => (
                <span key={cIdx} className="title-char inline-block">
                  {char}
                </span>
              ))}
            </span>
          ))}
        </h2>

        {/* Tags row */}
        <div className="flex flex-wrap gap-3 mb-20">
          {[tag1, tag2, tag3].map((tag, i) => (
            <span
              key={i}
              className="px-4 py-1.5 rounded-full border border-emerald-500/30 text-emerald-400 text-sm font-semibold bg-emerald-500/5 tracking-wide"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* ─── BLOCK 1: text left / image right ─────────────────── */}
      <div className="relative z-20 max-w-7xl mx-auto px-6 md:px-12 pb-24 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div
          ref={(el) => { if (el) blockRefs.current[0] = el; }}
          className="order-2 lg:order-1"
          style={{ opacity: 0 }}
        >
          <div className="h-px w-12 bg-emerald-500 mb-8 shadow-[0_0_12px_rgba(16,185,129,0.8)]" />
          <p className="text-2xl md:text-3xl font-bold text-white leading-relaxed">
            {block1}
          </p>
        </div>

        <div ref={imageRef1} className="order-1 lg:order-2 relative " style={{ opacity: 0 }}>
          <div className="relative rounded-3xl overflow-hidden aspect-[4/3] shadow-[0_30px_80px_-10px_rgba(0,0,0,0.9)]">
            {/* Color overlay on image */}
            <div className="absolute inset-0 z-10 bg-gradient-to-br from-emerald-500/20 to-transparent mix-blend-overlay" />
            <div className="absolute inset-0 z-10"
              style={{ background: "linear-gradient(135deg, rgba(9,9,11,0.3) 0%, rgba(9,9,11,0) 60%, rgba(9,9,11,0.5) 100%)" }} />
            <img
              src="https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=1280&auto=format&fit=crop"
              alt="Developer at work"
              className="w-full h-full object-cover "
            />
          </div>
          {/* Floating accent card */}
          <div className="absolute -bottom-6 -left-6 bg-zinc-900/90 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-xl hidden md:flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,1)]" />
            <span className="text-white text-sm font-semibold">Full-Stack Developer</span>
          </div>
        </div>
      </div>

      {/* ─── BLOCK 2: image left / text right ─────────────────── */}
      {/* <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 pb-24 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div ref={imageRef2} className="relative" style={{ opacity: 0 }}>
          <div className="relative rounded-3xl overflow-hidden aspect-square shadow-[0_30px_80px_-10px_rgba(0,0,0,0.9)]">
            <div className="absolute inset-0 z-10 bg-gradient-to-tr from-violet-500/15 to-transparent mix-blend-overlay" />
            <div className="absolute inset-0 z-10"
              style={{ background: "linear-gradient(45deg, rgba(9,9,11,0.5) 0%, rgba(9,9,11,0) 60%)" }} />
            <img
              src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1280&auto=format&fit=crop"
              alt="Franco — developer portrait"
              className="w-full h-full object-cover object-center"
            />
          </div>

          <div className="absolute -top-5 -right-5 bg-zinc-900/90 backdrop-blur-xl border border-emerald-500/20 rounded-2xl px-5 py-4 shadow-xl hidden md:block">
            <p className="text-3xl font-black text-emerald-400">+3</p>
            <p className="text-xs text-gray-400 font-medium mt-0.5">{t("aboutme.years" as any)}</p>
          </div>
        </div>

        <div
          ref={(el) => { if (el) blockRefs.current[1] = el; }}
          style={{ opacity: 0 }}
        >
          <div className="h-px w-12 bg-emerald-500 mb-8 shadow-[0_0_12px_rgba(16,185,129,0.8)]" />
          <p className="text-2xl md:text-3xl font-bold text-white leading-relaxed mb-8">
            {block2}
          </p>
          <p className="text-lg text-gray-400 leading-relaxed">{block3}</p>
        </div>
      </div> */}

      {/* ─── HOOK PHRASE ─────────────────────────────────────── */}
      <div className="relative z-10 max-w-5xl mx-auto px-6 md:px-12 pt-8 pb-32 text-center">
        {/* Decorative separator */}
        <div className="flex items-center gap-6 justify-center mb-16">
          <div className="flex-1 h-px bg-gradient-to-r from-transparent to-emerald-500/40" />
          <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]" />
          <div className="flex-1 h-px bg-gradient-to-l from-transparent to-emerald-500/40" />
        </div>

        <div ref={hookRef} style={{ opacity: 0 }}>
          <p className="text-sm font-semibold tracking-[0.3em] uppercase text-emerald-400 mb-6">
            {t("aboutme.hookLabel" as any)}
          </p>
          <p className="text-3xl md:text-5xl font-black text-white leading-tight">
            {hook}
          </p>

          {/* Scroll cue */}
          <div className="mt-14 flex flex-col items-center gap-2 text-gray-500 text-sm">
            <svg
              className="w-6 h-6 animate-bounce text-emerald-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>

      {/* Fade out bottom */}
      <div className="relative z-10 h-24 bg-gradient-to-b from-transparent to-zinc-950 pointer-events-none" />
    </section>
  );
}
