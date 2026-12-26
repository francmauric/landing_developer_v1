"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useTranslation } from "@/context/TranslationContext";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

// Static (non-translatable) project config
const projectsConfig = [
  {
    id: 1,
    image: "/app1.png",
    image_responsive: "/app1_responsive.png",
    logo: "/logo-beauty.png",
    link: "https://www.yourbeautysites.com",
    entrance: "top"
  },
  {
    id: 2,
    image: "/housekeeping.png",
    image_responsive: "/housekeeping.png",
    logo: "https://ui-avatars.com/api/?name=HK&background=06b6d4&color=fff",
    link: "https://hotel-housekeeping-app.vercel.app/marketing",
    entrance: "right"
  },
  {
    id: 3,
    image: "/annaproject1.png",
    image_responsive: "/anna_responsive.png",
    logo: "https://ui-avatars.com/api/?name=AP&background=f43f5e&color=fff",
    link: "https://www.annaphotography.it/",
    entrance: "left"
  },
  {
    id: 4,
    image: "/facial_autentication.jpeg",
    image_responsive: "/facial_autentication_responsive.jpeg",
    logo: "https://ui-avatars.com/api/?name=FA&background=f43f5e&color=fff",
    link: null,
    entrance: "bottom"
  },
];

export default function Projects() {
  const wrapperRef    = useRef<HTMLDivElement>(null);
  const containerRef  = useRef<HTMLElement>(null);
  const mainTitleRef  = useRef<HTMLHeadingElement>(null);
  const cardsRef      = useRef<(HTMLDivElement | null)[]>([]);
  const titlesRef     = useRef<(HTMLHeadingElement | null)[]>([]);
  const bgWrapperRef  = useRef<HTMLDivElement>(null);
  const particlesRef  = useRef<(HTMLDivElement | null)[]>([]);
  const cursorGlowRef = useRef<HTMLDivElement>(null);

  const { t, language } = useTranslation();

  // Merge static config with translated text
  const translatedItems = (t("projects.items" as any) as unknown) as { title: string; description: string; objective: string }[];
  const projects = projectsConfig.map((cfg, i) => ({
    ...cfg,
    title:       translatedItems?.[i]?.title       ?? "",
    description: translatedItems?.[i]?.description ?? "",
    objective:   translatedItems?.[i]?.objective   ?? "",
  }));

  const sectionEyebrow = t("projects.eyebrow" as any) as string;
  const sectionTitle   = t("projects.title"   as any) as string;
  const ctaLabel       = t("projects.cta"     as any) as string;

  // Split text into char spans for typewriter effect
  const splitText = (text: string) =>
    text.split(" ").map((word, wIdx) => (
      <span key={wIdx} className="inline-block whitespace-nowrap">
        {word.split("").map((char, cIdx) => (
          <span key={cIdx} className="char inline-block">{char}</span>
        ))}
      </span>
    ));

  useGSAP(() => {
    // 1. Section slides up from below on scroll-enter
    gsap.fromTo(containerRef.current,
      { yPercent: 100 },
      {
        yPercent: 0,
        ease: "none",
        scrollTrigger: {
          trigger: wrapperRef.current,
          start: "top bottom",
          end: "top top",
          scrub: 1,
        }
      }
    );

    // 2. Main pinned timeline for title + card sequence
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: wrapperRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 1,
      }
    });

    // Title typewriter
    if (mainTitleRef.current) {
      const chars = mainTitleRef.current.querySelectorAll('.char');
      tl.from(chars, { opacity: 0, y: 10, stagger: 0.05, ease: "none", duration: 1 });
    }

    // Set initial card positions
    cardsRef.current.forEach((card, index) => {
      if (!card) return;
      if (index === 0) {
        gsap.set(card, { yPercent: 0, xPercent: 0, autoAlpha: 1, zIndex: index + 1 });
      } else {
        const entrance = projects[index].entrance;
        let xVal = 0, yVal = 0;
        if (entrance === 'top')    yVal = -100;
        if (entrance === 'bottom') yVal = 100;
        if (entrance === 'left')   xVal = -100;
        if (entrance === 'right')  xVal = 100;
        gsap.set(card, { xPercent: xVal, yPercent: yVal, autoAlpha: 0, scale: 0.95, zIndex: index + 1 });
      }
    });

    // Set initial title blur states
    titlesRef.current.forEach((title, index) => {
      if (!title) return;
      gsap.set(title, {
        opacity: index === 0 ? 1 : 0,
        filter: index === 0 ? "blur(0px)" : "blur(20px)",
        y: index === 0 ? 0 : 30,
      });
    });

    // Sequence cards in
    cardsRef.current.forEach((card, index) => {
      if (!card) return;
      const title = titlesRef.current[index];

      if (index > 0) {
        tl.to(card, {
          xPercent: 0, yPercent: 0, autoAlpha: 1, scale: 1,
          duration: 1, ease: "power3.out",
        }, "+=0.2");
      }

      if (index > 0 && title) {
        tl.to(title, {
          opacity: 1, filter: "blur(0px)", y: 0,
          duration: 0.5, ease: "power2.out",
        }, "-=0.3");
      } else if (index === 0 && title) {
        tl.fromTo(title,
          { opacity: 0, filter: "blur(20px)", y: 30 },
          { opacity: 1, filter: "blur(0px)", y: 0, duration: 0.5, ease: "power2.out" },
          0
        );
      }
    });

    // Floating particles
    particlesRef.current.forEach((particle) => {
      if (!particle) return;
      gsap.to(particle, {
        y: `-=${gsap.utils.random(50, 150)}`,
        x: `+=${gsap.utils.random(-50, 50)}`,
        opacity: gsap.utils.random(0.1, 0.4),
        duration: gsap.utils.random(10, 20),
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      });
    });

    // Mouse-following glow orb
    let removeListener: (() => void) | null = null;
    if (cursorGlowRef.current) {
      const xTo = gsap.quickTo(cursorGlowRef.current, "x", { duration: 0.8, ease: "power3" });
      const yTo = gsap.quickTo(cursorGlowRef.current, "y", { duration: 0.8, ease: "power3" });
      const onMouseMove = (e: MouseEvent) => { xTo(e.clientX); yTo(e.clientY); };
      window.addEventListener("mousemove", onMouseMove);
      removeListener = () => window.removeEventListener("mousemove", onMouseMove);
    }

    return () => { if (removeListener) removeListener(); };

  }, { scope: wrapperRef });

  return (
    <div ref={wrapperRef} id="projects" style={{ height: '400vh', position: 'relative', zIndex: 20 }}>
      <section
        
        ref={containerRef}
        className="sticky top-0 h-screen bg-zinc-950 text-white overflow-hidden"
      >
        {/* ── Ambient background (particles + cursor glow) ─────────────────── */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          {/* Subtle grid */}
          <div className="absolute inset-0 opacity-[0.04]"
            style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
          {/* Cursor glow orb */}
          <div ref={cursorGlowRef} className="absolute top-0 left-0 w-[600px] h-[600px] bg-violet-600/15 rounded-full blur-[130px] -translate-x-1/2 -translate-y-1/2" />
          {/* Floating particles */}
          <div ref={bgWrapperRef} className="absolute inset-0">
            {Array.from({ length: 20 }).map((_, i) => {
              const isClose = i % 3 === 0;
              const isCyan  = i % 2 === 0;
              return (
                <div
                  key={i}
                  ref={(el) => { if (el) particlesRef.current[i] = el; }}
                  className={`absolute rounded-full ${isCyan ? 'bg-cyan-500' : 'bg-violet-500'}`}
                  style={{
                    width: isClose ? '4px' : '2px',
                    height: isClose ? '4px' : '2px',
                    left: `${(i * 7 + 5) % 100}%`,
                    top: `${(i * 11 + 10) % 100}%`,
                    opacity: 0,
                  }}
                />
              );
            })}
          </div>
        </div>

        {/* ── Section label + title ─────────────────────────────────────────── */}
        <div className="absolute top-[80px] left-0 w-full z-50 text-center pointer-events-none">
          <p className="text-violet-400/60 text-xs font-semibold tracking-[0.4em] uppercase mb-2">{sectionEyebrow}</p>
          <h2
            ref={mainTitleRef}
            className="text-3xl md:text-4xl font-bold tracking-tight flex flex-wrap justify-center gap-x-[0.3em]"
          >
            {splitText(sectionTitle)}
          </h2>
        </div>

        {/* ── Full-screen stacking cards ────────────────────────────────────── */}
        <div className="absolute inset-0 z-10">
          {projects.map((project, index) => (
            <div
              key={project.id}
              ref={(el) => { if (el) cardsRef.current[index] = el; }}
              className="absolute inset-0 bg-zinc-950"
            >
              {/* Full-bleed project image (desktop + responsive) */}
              <div className="absolute inset-0 overflow-hidden">
                <picture className="block w-full h-full">
                  <source
                    media="(max-width: 767px), (max-width: 1023px) and (orientation: portrait)"
                    srcSet={project.image_responsive}
                  />
                  <img
                    src={project.image}
                    alt={project.title}
                    className="w-full h-full object-cover object-top md:object-center"
                    style={{ opacity: 0.6 }}
                  />
                </picture>
              </div>

              {/* ── Gradient overlays ─────────────────────────────────────── */}
              {/* Radial vignette */}
              <div className="absolute inset-0 pointer-events-none"
                style={{ background: 'radial-gradient(ellipse at 60% 50%, rgba(9,9,11,0) 25%, rgba(9,9,11,0.75) 100%)' }} />
              {/* Bottom fade for mobile text */}
              <div className="absolute inset-0 pointer-events-none"
                style={{ background: 'linear-gradient(180deg, rgba(9,9,11,0.15) 0%, rgba(9,9,11,0) 25%, rgba(9,9,11,0.65) 60%, rgba(9,9,11,0.98) 100%)' }} />
              {/* Left panel fade (desktop) */}
              <div className="absolute inset-0 hidden lg:block pointer-events-none"
                style={{ background: 'linear-gradient(90deg, rgba(9,9,11,0.97) 0%, rgba(9,9,11,0.7) 30%, rgba(9,9,11,0) 58%)' }} />

              {/* ── Content panel ─────────────────────────────────────────── */}
              <div className="absolute inset-0 flex items-end lg:items-center">
                <div className="w-full lg:w-[46%] xl:w-[40%] px-8 md:px-14 pb-14 lg:pb-0 pt-28 lg:pt-0">

                  {/* Index counter */}
                  <div className="mb-5 flex items-center gap-4">
                    <span className="text-violet-400/50 font-mono text-xs font-bold tracking-[0.3em]">
                      {String(index + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
                    </span>
                    <div className="flex-1 h-px bg-gradient-to-r from-violet-500/35 to-transparent" />
                  </div>

                  {/* Logo + Title */}
                  <div className="flex items-center gap-4 mb-4">
                    <img
                      src={project.logo}
                      alt={`${project.title} logo`}
                      className="w-11 h-11 rounded-xl border border-white/10 shadow-2xl shrink-0"
                    />
                    <h3
                      ref={(el) => { if (el) titlesRef.current[index] = el; }}
                      className="text-3xl md:text-4xl xl:text-5xl font-black text-white leading-tight"
                    >
                      {project.title}
                    </h3>
                  </div>

                  {/* Description */}
                  <p className="text-gray-300 text-base md:text-lg leading-relaxed mb-5">
                    {project.description}
                  </p>

                  {/* Objective */}
                  <div className="mb-8 flex items-start gap-3">
                    <div className="mt-1.5 w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)] shrink-0" />
                    <p className="text-emerald-300/90 text-sm leading-relaxed font-medium">
                      {project.objective}
                    </p>
                  </div>

                  {/* CTA */}
                  {project.link ? <a
                    href={project.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative z-20 inline-flex items-center gap-3 px-7 py-3.5 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 hover:border-white/40 text-white font-bold rounded-full transition-all duration-300 shadow-xl"
                  >
                    {ctaLabel}
                    <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </a> : null}
                </div>
              </div>

            </div>
          ))}
        </div>

        {/* Scroll progress dots (desktop) */}
        <div className="absolute right-6 top-1/2 -translate-y-1/2 z-50 flex-col gap-2.5 hidden lg:flex pointer-events-none">
          {projects.map((_, i) => (
            <div key={i} className="w-1.5 h-1.5 rounded-full bg-white/25" />
          ))}
        </div>

      </section>
    </div>
  );
}
