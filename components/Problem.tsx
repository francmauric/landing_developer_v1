"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useTranslation } from "@/context/TranslationContext";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}



// Gradientes radiales por tarjeta:
// - Las 3 primeras usan la paleta emerald/cyan del tema
// - La última usa red/rose para la tarjeta de alerta
const glowGradients = [
  // Tarjeta 1 — emerald puro
  "radial-gradient(ellipse at center, rgba(16,185,129,0.28) 0%, rgba(16,185,129,0.10) 40%, transparent 70%)",
  // Tarjeta 2 — emerald→cyan
  "radial-gradient(ellipse at center, rgba(6,182,212,0.28) 0%, rgba(16,185,129,0.10) 40%, transparent 70%)",
  // Tarjeta 3 — cyan→teal
  "radial-gradient(ellipse at center, rgba(20,184,166,0.28) 0%, rgba(6,182,212,0.10) 40%, transparent 70%)",
  // Tarjeta 4 — red/rose (alerta)
  "radial-gradient(ellipse at center, rgba(239,68,68,0.30) 0%, rgba(244,63,94,0.12) 40%, transparent 70%)",
];

export default function Problem() {
  const containerRef = useRef<HTMLElement>(null);
  const stepsRef = useRef<(HTMLDivElement | null)[]>([]);
  const wrappersRef = useRef<(HTMLDivElement | null)[]>([]);
  const numbersRef = useRef<(HTMLSpanElement | null)[]>([]);
  const titlesRef = useRef<(HTMLHeadingElement | null)[]>([]);
  const lineRef = useRef<HTMLDivElement>(null);
  const headerContainerRef = useRef<HTMLDivElement>(null);
  // Refs para las luces de cada tarjeta
  const glowsRef = useRef<(HTMLDivElement | null)[]>([]);
  // Refs para las partículas y el fondo
  const particlesRef = useRef<(HTMLDivElement | null)[]>([]);
  const bgWrapperRef = useRef<HTMLDivElement>(null);
  const { t, language } = useTranslation();
  // Obtenemos las traducciones de los pasos
  const translatedSteps = (t("problem.steps" as any) as unknown) as Array<{ title: string, description: string }>;

  // Reconstruimos la estructura de steps con la traducción actual
  const steps = [
    {
      id: 1,
      title: translatedSteps[0]?.title || "",
      description: translatedSteps[0]?.description || "",
      isAlert: false,
    },
    {
      id: 2,
      title: translatedSteps[1]?.title || "",
      description: translatedSteps[1]?.description || "",
      isAlert: false,
    },
    {
      id: 3,
      title: translatedSteps[2]?.title || "",
      description: translatedSteps[2]?.description || "",
      isAlert: false,
    },
    {
      id: 4,
      title: translatedSteps[3]?.title || "",
      description: translatedSteps[3]?.description || "",
      isAlert: true,
    },
  ];

  useGSAP(() => {
    // Animación de la línea central
    gsap.fromTo(
      lineRef.current,
      { height: "0%" },
      {
        height: "100%",
        ease: "none",
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 40%",
          end: "bottom 70%",
          scrub: 1,
        },
      }
    );

    // Animación de la Cabecera de la Sección
    if (headerContainerRef.current) {
      const h2 = headerContainerRef.current.querySelector('h2');
      const h3 = headerContainerRef.current.querySelector('h3');

      const headerTl = gsap.timeline({
        scrollTrigger: {
          trigger: headerContainerRef.current,
          start: "top 85%",
          toggleActions: "play none none reverse",
        }
      });

      headerTl.from(h2, {
        opacity: 0,
        letterSpacing: "1em",
        duration: 1.2,
        ease: "power4.out",
      })
        .from(h3, {
          y: 50,
          opacity: 0,
          filter: "blur(15px)",
          duration: 1,
          ease: "power3.out",
        }, "-=0.8")
        .to(h3, {
          color: "#ef4444",
          duration: 0.2,
          repeat: 1,
          yoyo: true,
        }, "-=0.2");
    }

    // Aplicamos perspectiva 3D a todas las tarjetas para el efecto Star Wars
    gsap.set(stepsRef.current, { transformPerspective: 1000 });

    // Estado inicial de todas las luces: invisible y pequeña
    gsap.set(glowsRef.current, { scale: 0, opacity: 0 });

    // 1. Animación de ENTRADA (Aplicada al wrapper)
    wrappersRef.current.forEach((wrapper, index) => {
      if (!wrapper) return;

      const glow = glowsRef.current[index];

      // Línea de tiempo que coordina la entrada del wrapper y su luz
      const entryTl = gsap.timeline({
        scrollTrigger: {
          trigger: wrapper,
          start: "top 85%",
          toggleActions: "play none none reverse",
        },
      });

      // Wrapper desliza hacia dentro
      entryTl.from(wrapper, {
        x: index % 2 === 0 ? -40 : 40,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
      });

      // La luz explota desde cero hasta un tamaño ligeramente mayor que la tarjeta
      if (glow) {
        entryTl.fromTo(
          glow,
          { scale: 0, opacity: 0 },
          {
            scale: 1.15,   // un poco más grande que la tarjeta (que ocupa el 100%)
            opacity: 1,
            duration: 1.1,
            ease: "power2.out",
          },
          // Arranca un poco antes del final de la entrada del wrapper
          "-=0.6"
        )
          // Pequeño pulso de "latido" al terminar la expansión
          .to(glow, {
            scale: 1.05,
            duration: 0.35,
            repeat: 1,
            yoyo: true,
            ease: "sine.inOut",
          })
          // Luego se asienta con un brillo suave continuo (respiración)
          .to(glow, {
            scale: 1.1,
            opacity: 0.85,
            duration: 2.5,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
      }
    });

    // 2. Efecto de PROFUNDIDAD (Aplicado solo a la tarjeta interna)
    stepsRef.current.forEach((step, index) => {
      if (!step) return;

      const glow = glowsRef.current[index];

      gsap.to(step, {
        scrollTrigger: {
          trigger: step,
          start: "top 35%",
          end: "bottom -150%",
          scrub: 1,
        },
        rotationX: 60,
        y: 300,
        z: -1000,
        scale: 0.3,
        opacity: 0,
        filter: "blur(12px)",
        transformOrigin: "center top",
        ease: "none",
      });
    });

    // 3. Animación del Número (Pop + Vibración controlado por Scroll)
    numbersRef.current.forEach((number, index) => {
      const wrapper = wrappersRef.current[index];
      if (!number || !wrapper) return;
      gsap.timeline({
        scrollTrigger: {
          trigger: wrapper,
          start: "top 75%",
          end: "top 40%",
          scrub: 1,
        }
      })
        .to(number, {
          scale: 1.4,
          z: 100,
          duration: 0.5,
          ease: "power2.inOut",
          filter: "drop-shadow(0 0 25px rgba(16, 185, 129, 0.7))",
        })
        .to(number, { x: 2, y: -2, duration: 0.05 })
        .to(number, { x: -2, y: 2, duration: 0.05 })
        .to(number, {
          scale: 1,
          z: 0,
          x: 0,
          y: 0,
          duration: 0.4,
          ease: "power2.inOut",
          filter: "drop-shadow(0 0 0px rgba(16, 185, 129, 0))",
        });
    });

    // 4. Animación del Título (Typewriter controlado por Scroll)
    titlesRef.current.forEach((title, index) => {
      const wrapper = wrappersRef.current[index];
      if (!title || !wrapper) return;

      const chars = title.querySelectorAll('.title-char');

      gsap.from(chars, {
        opacity: 0,
        y: 10,
        stagger: 0.05,
        ease: "none",
        scrollTrigger: {
          trigger: wrapper,
          start: "top 75%",
          end: "top 50%",
          scrub: true,
        }
      });
    });

    // 5. Animación de Fondo (Partículas y Grid)
    particlesRef.current.forEach((particle, i) => {
      if (!particle) return;

      // Asignamos una "capa de profundidad" aleatoria para simular 3D real
      const depth = Math.random();
      const isClose = depth > 0.85; // 15% de partículas estarán muy cerca de la cámara

      const size = isClose ? gsap.utils.random(15, 40) : gsap.utils.random(2, 7);
      const blurAmount = isClose ? `blur(${gsap.utils.random(4, 10)}px)` : "blur(0px)";

      // Partículas grandes (cerca) se mueven mucho más rápido en el parallax
      const parallaxSpeed = isClose ? gsap.utils.random(-1000, 1000) : gsap.utils.random(-300, 300);

      // Estado inicial aleatorio
      gsap.set(particle, {
        top: `${gsap.utils.random(-20, 120)}%`,
        left: `${gsap.utils.random(-20, 120)}%`,
        width: size,
        height: size,
        opacity: isClose ? gsap.utils.random(0.1, 0.3) : gsap.utils.random(0.3, 0.9), // Las cercanas más transparentes
        filter: blurAmount,
        backgroundColor: i % 5 === 0 ? "#ef4444" : "#10b981",
        boxShadow: i % 5 === 0 ? `0 0 ${size * 2}px 2px rgba(239,68,68,0.8)` : `0 0 ${size * 2}px 2px rgba(16,185,129,0.8)`,
        zIndex: isClose ? 10 : 0, // Partículas cercanas por encima del texto opcionalmente
      });

      // Animación continua de flotación
      gsap.to(particle, {
        y: `-=${gsap.utils.random(100, isClose ? 500 : 200)}`,
        x: `+=${gsap.utils.random(-100, 100)}`,
        opacity: isClose ? gsap.utils.random(0.05, 0.2) : gsap.utils.random(0.2, 0.8),
        duration: gsap.utils.random(10, 20),
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      });

      // Parallax sutil con el scroll (Más fuerte ahora)
      gsap.to(particle, {
        yPercent: parallaxSpeed,
        ease: "none",
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        }
      });
    });

    // Parallax para el fondo completo (Grid y luces)
    gsap.to(bgWrapperRef.current, {
      y: 300, // Desplaza todo el fondo hacia abajo mientras haces scroll
      ease: "none",
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top bottom",
        end: "bottom top",
        scrub: true,
      }
    });

  }, { scope: containerRef, dependencies: [language] }); // Reinicia las animaciones cuando el DOM se recrea

  // Generamos un array fijo para las partículas (Más cantidad)
  const particles = Array.from({ length: 120 });

  return (
    <section key={language} id="problem" ref={containerRef} className="py-32 bg-zinc-950 text-white relative overflow-hidden z-30 shadow-[0_30px_60px_rgba(0,0,0,0.9)]">
      {/* Elementos de Fondo (Grid y Partículas) */}
      <div className="absolute inset-0 z-0 pointer-events-none">

        {/* Contenedor del fondo animado con parallax */}
        <div ref={bgWrapperRef} className="absolute -inset-y-[50%] inset-x-0">
          {/* Grid de fondo animado/sutil (Más visible) */}
          <div className="absolute inset-0 opacity-[0.08]"
            style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)', backgroundSize: '50px 50px' }}>
          </div>
          {/* Gradientes radiales oscuros para dar profundidad extrema (Más intensos) */}
          <div className="absolute top-1/4 left-1/4 w-[800px] h-[800px] bg-emerald-600/10 rounded-full blur-[150px]"></div>
          <div className="absolute bottom-1/4 right-1/4 w-[800px] h-[800px] bg-red-600/10 rounded-full blur-[150px]"></div>
        </div>

        {/* Viñeta para oscurecer los bordes y el centro para legibilidad */}
        <div className="absolute inset-0 bg-zinc-950/40"></div>

        {/* Partículas */}
        {particles.map((_, i) => (
          <div
            key={i}
            ref={(el) => { if (el) particlesRef.current[i] = el; }}
            className="absolute rounded-full"
          />
        ))}
      </div>

      <div className="container mx-auto px-6 max-w-5xl relative z-10">
        <div ref={headerContainerRef} className="text-center mb-24">
          <h2 className="text-emerald-500 font-bold tracking-widest uppercase text-sm mb-4">{t('problem.title')}</h2>
          <h3 className="text-4xl md:text-6xl font-extrabold tracking-tight">{t('problem.subtitle')}</h3>
        </div>

        <div className="relative">
          {/* Línea de fondo */}
          <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-px bg-zinc-800 transform md:-translate-x-1/2"></div>
          {/* Línea animada */}
          <div ref={lineRef} className="absolute left-8 md:left-1/2 top-0 w-px bg-emerald-500 transform md:-translate-x-1/2 origin-top"></div>

          <div className="flex flex-col">
            {steps.map((step, index) => (
              <div key={step.id} className="relative w-full py-8 md:py-16">
                {/* Punto indicador */}
                <div className="absolute left-8 md:left-1/2 top-16 md:top-1/2 w-5 h-5 bg-zinc-950 border-4 border-emerald-500 rounded-full transform -translate-x-1/2 md:-translate-y-1/2 z-10"></div>

                {/* Contenedor Flex para alinear la tarjeta */}
                <div
                  ref={(el) => { if (el) wrappersRef.current[index] = el; }}
                  className={`flex w-full ${index % 2 === 0 ? 'md:justify-start' : 'md:justify-end'}`}
                >
                  {/* Tarjeta — posición relativa para anclar la luz */}
                  <div
                    ref={(el) => { if (el) stepsRef.current[index] = el; }}
                    className="w-full md:w-[45%] pl-20 md:pl-0 relative"
                  >
                    {/*
                      LUZ CIRCULAR — se posiciona centrada y detrás de la tarjeta.
                      pointer-events-none para no interferir con la interacción.
                    */}
                    <div
                      ref={(el) => { if (el) glowsRef.current[index] = el; }}
                      aria-hidden="true"
                      style={{
                        background: glowGradients[index],
                        position: "absolute",
                        inset: "-30%",          // sobresale ~30% por cada lado → más grande que la tarjeta
                        borderRadius: "50%",
                        pointerEvents: "none",
                        zIndex: 0,
                        filter: "blur(18px)",   // suaviza los bordes del halo
                        willChange: "transform, opacity",
                      }}
                    />

                    <div className={`relative z-10 w-full p-8 rounded-2xl border shadow-xl transition-all duration-300 hover:-translate-y-1 ${step.isAlert
                      ? 'bg-red-500/5 border-red-500/20 hover:border-red-500/40 hover:bg-red-500/10'
                      : 'bg-zinc-900/80 border-zinc-800 hover:border-emerald-500/30 hover:bg-zinc-900'
                      } backdrop-blur-sm`}>
                      <div className="flex items-center gap-4 mb-6">
                        <span
                          ref={(el) => { if (el) numbersRef.current[index] = el; }}
                          className={`flex items-center justify-center w-10 h-10 rounded-full text-base font-bold relative z-10 ${step.isAlert ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'
                            }`}>
                          {step.id}
                        </span>
                        <h4 ref={(el) => { if (el) titlesRef.current[index] = el; }} className="text-2xl font-bold flex flex-wrap gap-x-[0.3em]">
                          {step.title.split(" ").map((word, wIdx) => (
                            <span key={wIdx} className="inline-block whitespace-nowrap">
                              {word.split("").map((char, cIdx) => (
                                <span key={cIdx} className="title-char inline-block">
                                  {char}
                                </span>
                              ))}
                            </span>
                          ))}
                        </h4>
                      </div>

                      {step.isAlert ? (
                        <ul className="space-y-4 text-gray-300">
                          {step.description.split('\n').map((line, i) => (
                            <li key={i} className="flex items-start gap-3">
                              <span className="w-2 h-2 rounded-full bg-red-500/50 mt-2 shrink-0"></span>
                              <span className="text-lg">{line}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-gray-400 text-lg leading-relaxed">{step.description}</p>
                      )}
                    </div>
                  </div>

                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
