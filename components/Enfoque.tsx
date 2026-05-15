"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useTranslation } from "@/context/TranslationContext";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

export default function Enfoque() {
  const containerRef = useRef<HTMLElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const { t, language } = useTranslation();
  /* const videoRef = useRef<HTMLVideoElement>(null);
  const [videoLoaded, setVideoLoaded] = useState(false);
 */
  /* useGSAP(() => {
    if (!videoLoaded || !videoRef.current) return;

    const video = videoRef.current;

    // Nos aseguramos de que el video esté pausado para que solo GSAP lo controle
    video.pause();
    video.currentTime = 0;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top 70%",
        end: "bottom 10%", // Cambiado de "bottom bottom" a "bottom top"
        scrub: 2.5,
        markers: true,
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
          video.currentTime = proxy.time;
        }
      }
    }, 0); // El ", 0" asegura que empiece al inicio del scroll


  }, {
    scope: containerRef,
    dependencies: [videoLoaded]
  }) */

  useGSAP(() => {
    // 0. Efecto de Revelado (Layered Parallax)
    // Esto hace que la sección parezca quedarse quieta mientras "Problem" se desliza por encima
    if (wrapperRef.current) {
      gsap.fromTo(wrapperRef.current,
        { yPercent: -50 }, // Inicia desplazado hacia arriba (escondido bajo Problem)
        {
          yPercent: 0,     // Termina en su posición normal
          ease: "none",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top bottom", // Empieza cuando la sección toca la base de la pantalla
            end: "top top",      // Termina cuando la sección llega arriba
            scrub: true,
            //markers: true,
          }
        }
      );
    }

    const textTl = gsap.timeline({
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top top",
        end: "+=3500", // Aumentamos un poco más para que la secuencia completa respire
        scrub: 1,
        pin: wrapperRef.current,
        pinSpacing: true,
      }
    });

    // 1. Título aparece PRIMERO QUE TODO
    if (titleRef.current) {
      gsap.set(titleRef.current.children, { transformPerspective: 1000 });

      textTl.from(titleRef.current.children, {
        y: 100,
        z: -200,
        opacity: 0,
        rotationX: -90,
        scale: 0.5,
        filter: "blur(20px)",
        stagger: 0.1,
        duration: 1, // Toma aproximadamente 1s relativo
        ease: "back.out(2)"
      });
    }

    // Marca temporal: el scroll horizontal empieza DESPUÉS del título
    textTl.add("startScroll");

    // Seleccionamos los elementos para el scroll horizontal
    const cards = textRef.current?.querySelectorAll('.card-wrapper');
    const path = textRef.current?.querySelector('.timeline-path') as SVGPathElement;

    // 2. Mover todo el contenedor horizontalmente
    textTl.to(textRef.current, {
      xPercent: -75, // Mueve el contenedor 300vw a la izquierda
      ease: "none",
      duration: 4 // Representa el tiempo total del scroll horizontal
    }, "startScroll");

    // La línea SVG ahora es estática y brilla continuamente, 
    // resolviendo los problemas de desincronización y cortes por el escalado vectorial.

    // 4. Aparición de las tarjetas (sincronizadas para ser legibles justo en el centro)
    if (cards) {
      cards.forEach((card, index) => {
        const centerTime = index * (4 / 3);
        const innerCard = card.querySelector('.card-item');

        if (innerCard) {
          // Empezamos la animación 0.6s ANTES de que llegue al centro,
          // para que cuando esté exactamente en el centro, ya sea 100% visible.
          const animationStart = Math.max(0, centerTime - 0.6);

          textTl.from(innerCard, {
            y: index % 2 === 0 ? 50 : -50,
            opacity: 0,
            scale: 0.8,
            filter: "blur(10px)",
            duration: 0.6,
            ease: "back.out(1.5)"
          }, index === 0 ? 0.2 : `startScroll+=${animationStart}`); // Tarjeta 1 aparece junto con el título
        }
      });
    }
  }, { scope: containerRef });


  return (
    <section id="about" ref={containerRef} className="relative min-h-screen bg-zinc-950 z-25  text-white">

      {/* Wrapper interno que se anima para el efecto parallax */}
      <div ref={wrapperRef} className="relative w-full h-screen overflow-hidden">

        {/* Video de fondo */}
        <video
          // ref={videoRef}
          src="/video_optimizado_about.mp4"
          className="absolute top-0 left-0 w-full h-full object-cover opacity-60"
          muted
          /* playsInline
          preload="auto" */
          autoPlay
          loop
        //onLoadedMetadata={() => setVideoLoaded(true)}
        />

        {/* Capa oscura (Overlay) para que el texto resalte sobre el video */}
        <div className="absolute inset-0 bg-gradient-to-b from-zinc-950/80 via-zinc-950/40 to-zinc-950/80 z-0 pointer-events-none"></div>

        {/* Título Fijo */}
        <div className="absolute top-[12vh] left-0 w-full z-20 pointer-events-none">
          <h2 className="text-4xl md:text-5xl font-bold text-center flex justify-center" ref={titleRef}>
            {t("enfoque.title").split("").map((char, index) => (
              <span key={index} className="inline-block">
                {char === " " ? "\u00A0" : char}
              </span>
            ))}
          </h2>
        </div>

        {/* Contenedor del Scroll Horizontal (400vw) */}
        <div className="relative w-full h-full flex items-center z-10">
          <div ref={textRef} className="flex w-[400vw] h-full items-center relative">

            {/* SVG Line (Onda a lo largo de los 400vw) */}
            <svg className="absolute top-0 left-0 w-[400vw] shrink-0 h-full pointer-events-none" viewBox="0 0 400 100" preserveAspectRatio="none">
              <path
                className="timeline-path"
                d="M 0 50 C 5 50, 5 40, 10 40 L 90 40 C 100 40, 100 60, 110 60 L 190 60 C 200 60, 200 40, 210 40 L 290 40 C 300 40, 300 60, 310 60 L 390 60 C 395 60, 395 50, 400 50"
                fill="none"
                stroke="#10b981"
                strokeWidth="3"
                vectorEffect="non-scaling-stroke"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ filter: "drop-shadow(0 0 6px rgba(16, 185, 129, 0.5))" }}
              />
            </svg>

            {/* Card 1 */}
            <div className="card-wrapper shrink-0 w-[100vw] h-full relative z-10">
              <div className="absolute top-[40vh] left-1/2 -translate-x-1/2 -translate-y-1/2 w-auto">
                <div className="card-item w-[85vw] md:w-[50vw] lg:w-[40vw] xl:w-[30vw] bg-gradient-to-br from-zinc-900/80 to-zinc-950/80 backdrop-blur-xl border border-white/10 rounded-[2rem] p-6 md:p-8 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.7)] relative overflow-hidden">
                  {/* Línea brillosa sutil */}
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400/80 to-transparent shadow-[0_0_12px_rgba(52,211,153,0.8)]"></div>

                  {/* Container del número (Paso) */}
                  <div className="mb-6 w-12 h-12 rounded-full bg-zinc-950 border border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.2)] relative overflow-hidden flex items-center justify-center">
                    {/* Reflejo */}
                    <div className="absolute inset-0 bg-gradient-to-br from-white/30 via-transparent to-transparent opacity-60"></div>
                    <span className="text-emerald-400 font-bold text-xl relative z-10">01</span>
                  </div>

                  <p className="text-lg md:text-2xl font-bold text-gray-100 leading-relaxed text-left" style={{ fontFamily: 'Helvetica, Arial, sans-serif' }}>
                    {t("enfoque.cards.card1.text_1")}<span className="text-emerald-400 font-extrabold drop-shadow-[0_0_8px_rgba(52,211,153,0.3)]">{t("enfoque.cards.card1.highlight_1")}</span>{t("enfoque.cards.card1.text_2")}<span className="text-emerald-400 font-extrabold drop-shadow-[0_0_8px_rgba(52,211,153,0.3)]">{t("enfoque.cards.card1.highlight_2")}</span>{t("enfoque.cards.card1.text_3")}<span className="text-emerald-400 font-extrabold drop-shadow-[0_0_8px_rgba(52,211,153,0.3)]">{t("enfoque.cards.card1.highlight_3")}</span>{t("enfoque.cards.card1.text_4")}
                  </p>
                </div>
              </div>
            </div>

            {/* Card 2 */}
            <div className="card-wrapper shrink-0 w-[100vw] h-full relative z-10">
              <div className="absolute top-[60vh] left-1/2 -translate-x-1/2 -translate-y-1/2 w-auto">
                <div className="card-item w-[85vw] md:w-[50vw] lg:w-[40vw] xl:w-[30vw] bg-gradient-to-br from-zinc-900/80 to-zinc-950/80 backdrop-blur-xl border border-white/10 rounded-[2rem] p-6 md:p-8 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.7)] relative overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400/80 to-transparent shadow-[0_0_12px_rgba(52,211,153,0.8)]"></div>

                  <div className="mb-6 w-12 h-12 rounded-full bg-zinc-950 border border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.2)] relative overflow-hidden flex items-center justify-center">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/30 via-transparent to-transparent opacity-60"></div>
                    <span className="text-emerald-400 font-bold text-xl relative z-10">02</span>
                  </div>

                  <p className="text-lg md:text-2xl font-bold text-gray-100 leading-relaxed text-left" style={{ fontFamily: 'Helvetica, Arial, sans-serif' }}>
                    {t("enfoque.cards.card2.text_1")}<span className="text-emerald-400 font-extrabold drop-shadow-[0_0_8px_rgba(52,211,153,0.3)]">{t("enfoque.cards.card2.highlight_1")}</span>{t("enfoque.cards.card2.text_2")}<span className="text-emerald-400 font-extrabold drop-shadow-[0_0_8px_rgba(52,211,153,0.3)]">{t("enfoque.cards.card2.highlight_2")}</span>{t("enfoque.cards.card2.text_3")}<span className="text-emerald-400 font-extrabold drop-shadow-[0_0_8px_rgba(52,211,153,0.3)]">{t("enfoque.cards.card2.highlight_3")}</span>{t("enfoque.cards.card2.text_4")}
                  </p>
                </div>
              </div>
            </div>

            {/* Card 3 */}
            <div className="card-wrapper shrink-0 w-[100vw] h-full relative z-10">
              <div className="absolute top-[40vh] left-1/2 -translate-x-1/2 -translate-y-1/2 w-auto">
                <div className="card-item w-[85vw] md:w-[50vw] lg:w-[40vw] xl:w-[30vw] bg-gradient-to-br from-zinc-900/80 to-zinc-950/80 backdrop-blur-xl border border-white/10 rounded-[2rem] p-6 md:p-8 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.7)] relative overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400/80 to-transparent shadow-[0_0_12px_rgba(52,211,153,0.8)]"></div>

                  <div className="mb-6 w-12 h-12 rounded-full bg-zinc-950 border border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.2)] relative overflow-hidden flex items-center justify-center">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/30 via-transparent to-transparent opacity-60"></div>
                    <span className="text-emerald-400 font-bold text-xl relative z-10">03</span>
                  </div>

                  <p className="text-lg md:text-2xl font-bold text-gray-100 leading-relaxed text-left" style={{ fontFamily: 'Helvetica, Arial, sans-serif' }}>
                    {t("enfoque.cards.card3.text_1")}<span className="text-emerald-400 font-extrabold drop-shadow-[0_0_8px_rgba(52,211,153,0.3)]">{t("enfoque.cards.card3.highlight_1")}</span>{t("enfoque.cards.card3.text_2")}
                  </p>
                </div>
              </div>
            </div>

            {/* Card 4 */}
            <div className="card-wrapper shrink-0 w-[100vw] h-full relative z-10">
              <div className="absolute top-[60vh] left-1/2 -translate-x-1/2 -translate-y-1/2 w-auto">
                <div className="card-item w-[85vw] md:w-[50vw] lg:w-[40vw] xl:w-[30vw] bg-gradient-to-br from-zinc-900/80 to-zinc-950/80 backdrop-blur-xl border border-white/10 rounded-[2rem] p-6 md:p-8 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.7)] relative overflow-hidden flex flex-col justify-between">
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400/80 to-transparent shadow-[0_0_12px_rgba(52,211,153,0.8)]"></div>

                  <div className="mb-6 w-12 h-12 rounded-full bg-zinc-950 border border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.2)] relative overflow-hidden flex items-center justify-center">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/30 via-transparent to-transparent opacity-60"></div>
                    <span className="text-emerald-400 font-bold text-xl relative z-10">04</span>
                  </div>

                  <p className="mb-8 text-lg md:text-2xl font-bold text-gray-100 leading-relaxed text-left" style={{ fontFamily: 'Helvetica, Arial, sans-serif' }}>
                    {t("enfoque.cards.card4.text_1")}<span className="text-emerald-400 font-extrabold drop-shadow-[0_0_8px_rgba(52,211,153,0.3)]">{t("enfoque.cards.card4.highlight_1")}</span>{t("enfoque.cards.card4.text_2")}<span className="text-emerald-400 font-extrabold drop-shadow-[0_0_8px_rgba(52,211,153,0.3)]">{t("enfoque.cards.card4.highlight_2")}</span>{t("enfoque.cards.card4.text_3")}
                  </p>
                  <div className="flex justify-start">
                    <a href="#contact" className="inline-flex items-center justify-center px-8 py-3 text-base font-bold text-zinc-950 bg-emerald-500 rounded-full hover:bg-emerald-400 transition-colors shadow-[0_0_20px_rgba(16,185,129,0.4)] hover:shadow-[0_0_30px_rgba(16,185,129,0.6)]">
                      {t("enfoque.cards.card4.btn" as any)}
                    </a>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div> {/* Fin del wrapper parallax */}
    </section>
  );
}
