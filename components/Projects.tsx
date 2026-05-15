"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

const projects = [
  {
    id: 1,
    title: "Your Beauty Sites",
    description: "Una plataforma de comercio electrónico de alto rendimiento con transacciones ultrarrápidas y una experiencia de usuario impecable.",
    objective: "Aumentar la tasa de conversión en un 40% mejorando el funnel de checkout.",
    image: "https://images.unsplash.com/photo-1661956602116-aa6865609028?q=80&w=1280&auto=format&fit=crop",
    logo: "https://ui-avatars.com/api/?name=EP&background=10b981&color=fff",
    link: "#",
    entrance: "top" 
  },
  {
    id: 2,
    title: "SaaS Dashboard",
    description: "Panel de control analítico con visualización de datos en tiempo real y gestión avanzada de usuarios.",
    objective: "Proveer insights accionables inmediatos para la toma de decisiones ejecutivas.",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1280&auto=format&fit=crop",
    logo: "https://ui-avatars.com/api/?name=SD&background=06b6d4&color=fff",
    link: "#",
    entrance: "right"
  },
  {
    id: 3,
    title: "App Mobile Inmobiliaria",
    description: "Aplicación móvil para la gestión integral de propiedades, visitas y contratos con firmas digitales.",
    objective: "Digitalizar el 100% del proceso de alquiler y venta de inmuebles.",
    image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=1280&auto=format&fit=crop",
    logo: "https://ui-avatars.com/api/?name=AM&background=f43f5e&color=fff",
    link: "#",
    entrance: "left"
  },
  {
    id: 4,
    title: "SaaS Dashboard",
    description: "Panel de control analítico con visualización de datos en tiempo real y gestión avanzada de usuarios.",
    objective: "Proveer insights accionables inmediatos para la toma de decisiones ejecutivas.",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1280&auto=format&fit=crop",
    logo: "https://ui-avatars.com/api/?name=SD&background=06b6d4&color=fff",
    link: "#",
    entrance: "right"
  },
  {
    id: 5,
    title: "App Mobile Inmobiliaria",
    description: "Aplicación móvil para la gestión integral de propiedades, visitas y contratos con firmas digitales.",
    objective: "Digitalizar el 100% del proceso de alquiler y venta de inmuebles.",
    image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=1280&auto=format&fit=crop",
    logo: "https://ui-avatars.com/api/?name=AM&background=f43f5e&color=fff",
    link: "#",
    entrance: "left"
  }
];

export default function Projects() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLElement>(null);
  const mainTitleRef = useRef<HTMLHeadingElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);
  const titlesRef = useRef<(HTMLHeadingElement | null)[]>([]);
  const bgWrapperRef = useRef<HTMLDivElement>(null);
  const particlesRef = useRef<(HTMLDivElement | null)[]>([]);
  const cursorGlowRef = useRef<HTMLDivElement>(null);

  // Función para dividir el texto
  const splitText = (text: string) => {
    return text.split(" ").map((word, wIdx) => (
      <span key={wIdx} className="inline-block whitespace-nowrap">
        {word.split("").map((char, cIdx) => (
          <span key={cIdx} className="char inline-block">
            {char}
          </span>
        ))}
      </span>
    ));
  };

  useGSAP(() => {
    // 1. Animación de toda la sección posicionándose por encima de la anterior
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

    // 3. Timeline vinculada al scroll del wrapper para las tarjetas
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: wrapperRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 1,
      }
    });

    // 2. Animación del título principal (letra por letra) como parte del timeline
    if (mainTitleRef.current) {
      const chars = mainTitleRef.current.querySelectorAll('.char');
      tl.from(chars, {
        opacity: 0,
        y: 10,
        stagger: 0.05,
        ease: "none",
        duration: 1,
      });
    }

    // Configuración inicial
    cardsRef.current.forEach((card, index) => {
      if (!card) return;
      if (index === 0) {
         gsap.set(card, { yPercent: 0, xPercent: 0, opacity: 1, zIndex: index });
      } else {
        const entrance = projects[index].entrance;
        let xVal = 0;
        let yVal = 0;
        if (entrance === 'top') yVal = -100;
        if (entrance === 'left') xVal = -100;
        if (entrance === 'right') xVal = 100;
        
        gsap.set(card, { xPercent: xVal, yPercent: yVal, opacity: 0, scale: 0.9, zIndex: index });
      }
    });

    titlesRef.current.forEach((title, index) => {
       if(!title) return;
       gsap.set(title, { opacity: index === 0 ? 1 : 0, filter: index === 0 ? "blur(0px)" : "blur(15px)", y: index === 0 ? 0 : 20 });
    });

    // Secuencia de entrada
    cardsRef.current.forEach((card, index) => {
      if (!card) return;
      
      const title = titlesRef.current[index];

      // Animamos las tarjetas siguientes
      if (index > 0) {
        tl.to(card, {
          xPercent: 0,
          yPercent: 0,
          opacity: 1,
          scale: 1,
          duration: 1,
          ease: "power3.out",
        }, "+=0.2");
      }

      // Animar título con esfumatura
      if (index > 0 && title) {
        tl.to(title, {
          opacity: 1,
          filter: "blur(0px)",
          y: 0,
          duration: 0.5,
          ease: "power2.out",
        }, "-=0.2");
      } else if (index === 0 && title) {
        tl.fromTo(title, 
          { opacity: 0, filter: "blur(15px)", y: 20 },
          { opacity: 1, filter: "blur(0px)", y: 0, duration: 0.5, ease: "power2.out" },
          0
        );
      }
    });

    // Animación de partículas flotando suavemente en el fondo profundo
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

    // Efecto interactivo del mouse (Glow orb)
    let removeListener: (() => void) | null = null;
    if (cursorGlowRef.current) {
      const xTo = gsap.quickTo(cursorGlowRef.current, "x", { duration: 0.8, ease: "power3" });
      const yTo = gsap.quickTo(cursorGlowRef.current, "y", { duration: 0.8, ease: "power3" });

      const onMouseMove = (e: MouseEvent) => {
        if (!wrapperRef.current) return;
        // Ajustar respecto a la pantalla ya que es fixed/sticky (o usamos offset)
        const rect = wrapperRef.current.getBoundingClientRect();
        // Cuando estamos sticky, el bounding client rect de containerRef es la pantalla.
        xTo(e.clientX);
        yTo(e.clientY);
      };

      window.addEventListener("mousemove", onMouseMove);
      removeListener = () => window.removeEventListener("mousemove", onMouseMove);
    }

    return () => {
      if (removeListener) removeListener();
    };

  }, { scope: wrapperRef });

  return (
    <div  ref={wrapperRef} style={{ height: '400vh', position: 'relative', zIndex: 20 }}>
      <section  
        id="projects" 
        ref={containerRef} 
        className="sticky top-0 h-screen bg-zinc-950 text-white overflow-hidden flex flex-col items-center justify-center pt-24"
      >
        {/* Nuevo Fondo Interactivo Violeta/Cian */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden bg-zinc-950">
          {/* Grid de fondo animado/sutil */}
          <div className="absolute inset-0 opacity-[0.05]"
            style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)', backgroundSize: '40px 40px' }}>
          </div>

          {/* Orbe de luz que sigue el cursor (Violeta/Indigo) */}
          <div ref={cursorGlowRef} className="absolute top-0 left-0 w-[600px] h-[600px] bg-violet-600/15 rounded-full blur-[130px] -translate-x-1/2 -translate-y-1/2"></div>

          {/* Partículas de profundidad flotantes (Cian / Violeta alternadas) */}
          <div ref={bgWrapperRef} className="absolute inset-0">
            {Array.from({ length: 20 }).map((_, i) => {
              const isClose = i % 3 === 0;
              const isCyan = i % 2 === 0;
              return (
                <div
                  key={i}
                  ref={(el) => { if (el) particlesRef.current[i] = el; }}
                  className={`absolute rounded-full ${isCyan ? 'bg-cyan-500' : 'bg-violet-500'}`}
                  style={{
                    width: isClose ? '4px' : '2px',
                    height: isClose ? '4px' : '2px',
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`,
                    opacity: 0, // Animado por GSAP
                  }}
                />
              );
            })}
          </div>
        </div>

        {/* Viñeta oscura */}
        <div className="absolute inset-0 shadow-[inset_0_0_200px_rgba(9,9,11,1)] pointer-events-none z-0"></div>
        <div className="absolute inset-0 bg-zinc-950/20 pointer-events-none z-0"></div>
        <div className="absolute top-28 left-0 w-full z-50 text-center">
          <h2 
            ref={mainTitleRef} 
            className="text-4xl md:text-5xl font-bold tracking-tight flex flex-wrap justify-center gap-x-[0.3em]"
          >
            {splitText("Featured Projects")}
          </h2>
        </div>

      <div className="relative w-full max-w-7xl mx-auto h-[75vh] flex items-center justify-center mt-12">
        {projects.map((project, index) => (
          <div
            key={project.id}
            ref={(el) => { if(el) cardsRef.current[index] = el; }}
            className="absolute w-full h-full p-4 md:p-8 flex items-center justify-center"
          >
            <div className="w-full h-full bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden flex flex-col lg:flex-row shadow-[0_30px_60px_rgba(0,0,0,0.8)] relative">
              
              {/* Imagen Izquierda (4:3 ratio handling) */}
              <div className="w-full lg:w-[55%] h-64 lg:h-full relative overflow-hidden bg-zinc-950">
                {/* CSS Mask para difuminar bordes izquierdo y derecho usando variables de background */}
                <div 
                  className="absolute inset-0 z-10 pointer-events-none"
                  style={{
                    background: 'linear-gradient(90deg, rgba(24,24,27,1) 0%, rgba(24,24,27,0) 20%, rgba(24,24,27,0) 80%, rgba(24,24,27,1) 100%)'
                  }}
                />
                <img 
                  src={project.image} 
                  alt={project.title}
                  className="w-full h-full object-cover object-center opacity-80"
                />
              </div>

              {/* Contenido Derecho */}
              <div className="w-full lg:w-[45%] h-full p-8 md:p-12 flex flex-col justify-center bg-zinc-900 z-20 relative">
                {/* Línea decorativa */}
                <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-emerald-500/0 via-emerald-500/50 to-emerald-500/0 hidden lg:block"></div>

                <div className="flex items-center gap-4 mb-6">
                  <img src={project.logo} alt="Logo" className="w-14 h-14 rounded-xl border border-zinc-700 shadow-lg" />
                  <h3 
                    ref={(el) => { if(el) titlesRef.current[index] = el; }}
                    className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-300"
                  >
                    {project.title}
                  </h3>
                </div>
                
                <p className="text-gray-400 text-lg mb-8 leading-relaxed">
                  {project.description}
                </p>

                <div className="mb-10 p-5 bg-zinc-950/60 rounded-xl border border-zinc-800/50">
                  <h4 className="text-xs text-emerald-500 font-bold uppercase tracking-widest mb-2">Objetivo del Proyecto</h4>
                  <p className="text-gray-300 font-medium">
                    {project.objective}
                  </p>
                </div>

                <div className="mt-auto">
                  <a 
                    href={project.link}
                    className="inline-flex items-center justify-center gap-3 px-8 py-4 bg-white text-zinc-950 font-bold rounded-full hover:bg-emerald-500 hover:text-white transition-all duration-300"
                  >
                    Ver Proyecto
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </a>
                </div>
              </div>

            </div>
          </div>
        ))}
      </div>
    </section>
    </div>
  );
}
