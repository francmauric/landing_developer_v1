"use client";

import { useRef, useState, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useTranslation } from "@/context/TranslationContext";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

export default function Hero() {
  const containerRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const scrollIndicatorRef = useRef<HTMLDivElement>(null);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const { t } = useTranslation();

  // Si el video se carga desde caché, es posible que el evento onLoadedMetadata
  // no se dispare. Este useEffect asegura que capturemos el estado correcto.
  useEffect(() => {
    if (videoRef.current && videoRef.current.readyState >= 1) {
      setVideoLoaded(true);
    }
  }, []);

  // Animación del video atada al scroll
  useGSAP(() => {
    if (!videoLoaded || !videoRef.current) return;

    const video = videoRef.current;

    // Nos aseguramos de que el video esté pausado para que solo GSAP lo controle
    video.pause();
    video.currentTime = 0;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top top",
        end: "bottom 50%", // Cambiado de "bottom bottom" a "bottom top"
        scrub: 2.5,
        // markers:true, 
      }
    });

    // Usamos un objeto proxy para no sobrecargar el decodificador
    const proxy = { time: 0 };

    tl.to(proxy, {
      time: video.duration || 1,
      duration: 1, // Esto indica que el video debe tomar el 100% del tiempo de la línea de tiempo
      ease: "none",
      onUpdate: () => {
        if (video) {
          try {
            video.currentTime = proxy.time;
          } catch (e) {
            // Ignorar errores si el video aún no está listo
          }
        }
      }
    }, 0); // El ", 0" asegura que empiece al inicio del scroll

    // Añadimos perspectiva al contenedor para efectos 3D
    gsap.set(contentRef.current, { perspective: 1000 });

    // Efecto Premium de Salida (Desvanece, difumina y empuja el texto hacia atrás en cascada)
    // Usamos .hero-scroll-wrapper para evitar conflictos con la animación de entrada
    tl.to(".hero-scroll-wrapper", {
      y: -150,
      z: -200,
      rotationX: 15,
      opacity: 0,
      filter: "blur(20px)",
      stagger: 0.1,
      ease: "power2.in",
      duration: 0.4,
    }, 0);

    // Desaparecer el indicador de scroll
    if (scrollIndicatorRef.current) {
      tl.to(scrollIndicatorRef.current, {
        opacity: 0,
        y: 30,
        filter: "blur(10px)",
        ease: "power2.in",
        duration: 0.2,
      }, 0);
    }

  }, { scope: containerRef, dependencies: [videoLoaded] });

  // Animación inicial del texto al cargar la página (Efecto Cinemático Premium)
  useGSAP(() => {
    // Usamos .hero-intro-element para aislar esta animación de la del scroll
    gsap.from(".hero-intro-element", {
      y: 60,
      z: -100,
      rotationX: -20,
      opacity: 0,
      filter: "blur(15px)",
      duration: 2,
      stagger: 0.3,
      ease: "power4.out"
    });

    // Animar entrada del indicador de scroll (immediateRender:false para no conflictar)
    if (scrollIndicatorRef.current) {
      gsap.fromTo(
        scrollIndicatorRef.current,
        { y: 20, opacity: 0, filter: "blur(6px)" },
        { y: 0, opacity: 0.8, filter: "blur(0px)", duration: 1.2, delay: 1.8, ease: "power3.out", immediateRender: false }
      );
    }
  }, { scope: containerRef });

  return (
    <section
      id="hero"
      ref={containerRef}
      // Hacemos el contenedor muy alto para tener espacio de scroll
      className="relative h-[400vh] bg-zinc-950 text-white z-20"
    >
      {/* Contenedor pegajoso que se mantiene en pantalla */}
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center">

        {/* Video de fondo */}
        <video
          ref={videoRef}
          src="/video_optimizado.mp4"
          className="absolute top-0 left-0 w-full h-full object-cover opacity-50"
          muted
          playsInline
          preload="auto"
          onLoadedMetadata={() => setVideoLoaded(true)}
        />

        {/* Contenido (Textos) */}
        <div ref={contentRef} className="container mx-auto px-6 text-center z-10 relative flex flex-col " style={{ fontFamily: 'Helvetica, Arial, sans-serif' }}>
          <div className="hero-scroll-wrapper">
            <p className="hero-intro-element font-bold tracking-widest uppercase text-sm md:text-base mb-6 drop-shadow-lg">
              {t("hero.subtitle")}
            </p>
          </div>
          <div className="hero-scroll-wrapper">
            <h1 className="hero-intro-element text-5xl md:text-7xl lg:text-8xl font-bold mb-8 drop-shadow-2xl text-white leading-tight tracking-tight">
              {t("hero.title_1")}<br />
              <span
                className="text-transparent bg-clip-text bg-gradient-to-b from-violet-400 to-violet-950"
                style={{ WebkitTextStroke: '1px rgba(255, 255, 255, 0.4)' }}
              >
                {t("hero.title_2")}
              </span>
            </h1>
          </div>
          <div className="hero-scroll-wrapper">
            <p className="hero-intro-element text-xl md:text-3xl text-gray-200 max-w-3xl mx-auto drop-shadow-lg mb-12 leading-relaxed font-light">
              {t("hero.description")}
            </p>
          </div>
        </div>

        {/* Scroll Indicator Premium */}
        <div ref={scrollIndicatorRef} className="absolute bottom-12 md:bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center z-20 opacity-0 hover:opacity-100 transition-opacity">
          <span className="text-[10px] uppercase tracking-[0.3em] text-gray-400 mb-4 font-semibold">{t("hero.scroll")}</span>
          {/* Icono de ratón animado */}
          <div className="w-6 h-10 border-[1.5px] border-white/30 rounded-full flex justify-center pt-1.5 relative backdrop-blur-sm bg-black/10 shadow-[0_0_15px_rgba(216,180,254,0.1)]">
            <div className="w-1 h-2.5 bg-purple-300 rounded-full animate-bounce shadow-[0_0_8px_rgba(216,180,254,0.5)]"></div>
          </div>
        </div>

        {/* Gradiente inferior para transición suave a la siguiente sección */}
        <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-zinc-950 to-transparent pointer-events-none z-20"></div>
      </div>
    </section>
  );
}
