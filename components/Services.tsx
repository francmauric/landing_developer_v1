"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useTranslation } from "@/context/TranslationContext";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

// Directions for each card's image parallax movement
const imageDirections = [
  { x: 60, y: -40 },   // Service 1: right-up
  { x: -50, y: 60 },   // Service 2: left-down
  { x: 40, y: 50 },    // Service 3: right-down
  { x: -60, y: -30 },  // Service 4: left-up
];

// Image for each service (Unsplash)
const serviceImages = [
  "https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=1280&auto=format&fit=crop",   // Web design/dev
  "/app_mvp2.png",   // Web apps
  "/automation.jpeg",   // Automations (circuits/tech) 
  "/sistema_reserva.jpeg",   // Booking / calendar / schedule
]; 

export default function Services() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null); 
  const titleRef = useRef<HTMLHeadingElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const textRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cursorGlowRef = useRef<HTMLDivElement>(null);
  const particlesRef = useRef<(HTMLDivElement | null)[]>([]);

  const { t, language } = useTranslation();
  const services = (t("services.items" as any) as unknown) as Array<{ title: string; description: string }>;

  useGSAP(() => {
    // Title: split into chars for typewriter effect
    if (titleRef.current) {
      const chars = titleRef.current.querySelectorAll(".title-char");
      gsap.from(chars, {
        opacity: 0,
        y: 10,
        stagger: 0.05,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          end: "top 40%",
          scrub: true,
        },
      });
    }

    // Each service card: image parallax + text fade/blur
    cardRefs.current.forEach((card, i) => {
      if (!card) return;

      const img = imageRefs.current[i];
      const text = textRefs.current[i];
      const dir = imageDirections[i] ?? { x: 50, y: -30 };

      // Image: moves in its unique direction on scroll (parallax)
      if (img) {
        gsap.fromTo(
          img,
          { x: 0, y: 0 },
          {
            x: dir.x,
            y: dir.y,
            ease: "none",
            scrollTrigger: {
              trigger: card,
              start: "top bottom",
              end: "bottom top",
              scrub: 1.5,
            },
          }
        );
      }

      // Text: fade-in on enter, fade-out on exit
      if (text) {
        // Fade in
        gsap.fromTo(
          text,
          { opacity: 0, filter: "blur(12px)", y: 30 },
          {
            opacity: 1,
            filter: "blur(0px)",
            y: 0,
            ease: "power2.out",
            scrollTrigger: {
              trigger: card,
              start: "top 70%",
              end: "top 30%",
              scrub: 1,
            },
          }
        );

        // Fade out
        gsap.fromTo(
          text,
          { opacity: 1, filter: "blur(0px)", y: 0 },
          {
            opacity: 0,
            filter: "blur(12px)",
            y: -30,
            ease: "power2.in",
            scrollTrigger: {
              trigger: card,
              start: "bottom 70%",
              end: "bottom 20%",
              scrub: 1,
            },
          }
        );
      }
    });

    // Floating particles
    particlesRef.current.forEach((particle) => {
      if (!particle) return;
      gsap.to(particle, {
        y: `-=${gsap.utils.random(60, 150)}`,
        x: `+=${gsap.utils.random(-60, 60)}`,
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

      const onMouseMove = (e: MouseEvent) => {
        xTo(e.clientX);
        yTo(e.clientY);
      };

      window.addEventListener("mousemove", onMouseMove);
      removeListener = () => window.removeEventListener("mousemove", onMouseMove);
    }

    return () => {
      if (removeListener) removeListener();
    };
  }, { scope: wrapperRef, dependencies: [language] });

  return (
    <div ref={wrapperRef} className="relative" style={{ zIndex: 15 }}>
      <section
        key={language}
        ref={sectionRef}
        id="services"
        className="relative bg-zinc-950 text-white"
      >
        {/* Interactive Background */}
        <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
          {/* Subtle grid */}
          <div
            className="absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)",
              backgroundSize: "50px 50px",
            }}
          />
          {/* Mouse-following glow (teal) */}
          <div
            ref={cursorGlowRef}
            className="absolute top-0 left-0 w-[700px] h-[700px] bg-teal-500/10 rounded-full blur-[140px] -translate-x-1/2 -translate-y-1/2"
          />
          {/* Floating particles */}
          <div className="absolute inset-0">
            {Array.from({ length: 18 }).map((_, i) => {
              const isClose = i % 3 === 0;
              const isTeal = i % 2 === 0;
              return (
                <div
                  key={i}
                  ref={(el) => { if (el) particlesRef.current[i] = el; }}
                  className={`absolute rounded-full ${isTeal ? "bg-teal-500" : "bg-emerald-500"}`}
                  style={{
                    width: isClose ? "4px" : "2px",
                    height: isClose ? "4px" : "2px",
                    left: `${(i * 7 + 5) % 100}%`,
                    top: `${(i * 11 + 10) % 100}%`,
                    opacity: 0,
                  }}
                />
              );
            })}
          </div>
          {/* Vignette */}
          <div className="absolute inset-0 shadow-[inset_0_0_200px_rgba(9,9,11,0.9)]" />
        </div>

        {/* Section header */}
        <div className="relative z-10 flex flex-col items-center justify-center py-24 px-6 text-center">
          <p className="text-emerald-400 text-sm font-semibold tracking-[0.3em] uppercase mb-4">
            {t("services.eyebrow" as any)}
          </p>
          <h2
            ref={titleRef}
            className="text-4xl md:text-5xl font-bold flex flex-wrap justify-center gap-x-[0.3em]"
          >
            {t("services.title" as any)
              .split(" ")
              .map((word: string, wIdx: number) => (
                <span key={wIdx} className="inline-block whitespace-nowrap">
                  {word.split("").map((char: string, cIdx: number) => (
                    <span key={cIdx} className="title-char inline-block">
                      {char}
                    </span>
                  ))}
                </span>
              ))}
          </h2>
        </div>

        {/* Service cards — each 100vh */}
        {services?.map((service, i) => (
          <div
            key={i}
            ref={(el) => { if (el) cardRefs.current[i] = el; }}
            className="relative z-10 w-full h-screen flex flex-col lg:flex-row overflow-hidden"
          >
            {/* Mobile image (top half) — hidden on desktop */}
            <div className="block lg:hidden w-full flex-shrink-0" style={{ height: '45%' }}>
              <div className="relative w-full h-full overflow-hidden">
                {/* Fade: all 4 edges, stronger at bottom to blend into text */}
                <div
                  className="absolute inset-0 z-10 pointer-events-none"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(9,9,11,0.5) 0%, rgba(9,9,11,0) 20%, rgba(9,9,11,0) 60%, rgba(9,9,11,1) 100%)",
                  }}
                />
                <div
                  className="absolute inset-0 z-10 pointer-events-none"
                  style={{
                    background:
                      "linear-gradient(90deg, rgba(9,9,11,0.8) 0%, rgba(9,9,11,0) 20%, rgba(9,9,11,0) 80%, rgba(9,9,11,0.8) 100%)",
                  }}
                />
                <div
                  ref={(el) => {
                    // On mobile only — share the same imageRef slot
                    // imageRefs are only driven by GSAP on lg+ (parallax) so it's safe
                    if (el && !imageRefs.current[i]) imageRefs.current[i] = el;
                  }}
                  className="absolute inset-[-30px]"
                >
                  <img
                    src={serviceImages[i]}
                    alt={service?.title}
                    className="w-full h-full object-cover object-center opacity-80"
                  />
                </div>
              </div>
            </div>

            {/* Text content — full width on mobile, half on desktop */}
            <div className="w-full lg:w-1/2 flex-1 lg:h-full flex items-center px-6 md:px-12 xl:px-24 py-8 lg:py-16">
              <div
                ref={(el) => { if (el) textRefs.current[i] = el; }}
                className="max-w-xl w-full"
                style={{ opacity: 0 }}
              >
                {/* Service number */}
                <div className="mb-5 flex items-center gap-4">
                  <div className="w-11 h-11 rounded-full bg-zinc-950 border border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.2)] flex items-center justify-center relative overflow-hidden shrink-0">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-transparent" />
                    <span className="text-emerald-400 font-bold text-base relative z-10">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="h-px flex-1 bg-gradient-to-r from-emerald-500/50 to-transparent" />
                </div>

                <h3 className="text-2xl md:text-4xl xl:text-5xl font-bold text-white leading-tight mb-4 lg:mb-6">
                  {service?.title}
                </h3>
                <p className="text-gray-400 text-base lg:text-lg leading-relaxed">
                  {service?.description}
                </p>

                {/* Decorative line glow */}
                <div className="mt-8 h-px w-28 bg-gradient-to-r from-emerald-500/80 to-transparent shadow-[0_0_12px_rgba(16,185,129,0.6)]" />
              </div>
            </div>

            {/* Right: parallax image — desktop only */}
            <div className="hidden lg:block w-1/2 h-full relative overflow-hidden">
              {/* Horizontal fade — strong on left edge to blend with text, lighter on right */}
              <div
                className="absolute inset-0 z-10 pointer-events-none"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(9,9,11,1) 0%, rgba(9,9,11,0) 30%, rgba(9,9,11,0) 70%, rgba(9,9,11,1) 100%)",
                }}
              />
              {/* Vertical fade — top and bottom */}
              <div
                className="absolute inset-0 z-10 pointer-events-none"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(9,9,11,0.8) 0%, rgba(9,9,11,0) 25%, rgba(9,9,11,0) 75%, rgba(9,9,11,0.8) 100%)",
                }}
              />
              {/* The image element that moves with parallax */}
              <div
                ref={(el) => { if (el) imageRefs.current[i] = el; }}
                className="absolute inset-[-60px]"
              >
                <img
                  src={serviceImages[i]}
                  alt={service?.title}
                  className="w-full h-full object-cover object-center opacity-70"
                />
              </div>
            </div>

            {/* Separator line between cards */}
            {i < (services?.length ?? 0) - 1 && (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-px h-16 bg-gradient-to-b from-emerald-500/30 to-transparent z-20" />
            )}
          </div>
        ))}

        {/* Bottom fade-out into next section */}
        <div className="relative z-10 h-24 bg-gradient-to-b from-transparent to-zinc-950 pointer-events-none" />
      </section>
    </div>
  );
}
