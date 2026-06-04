"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useTranslation } from "@/context/TranslationContext";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

// ─── Constantes ───────────────────────────────────────────────────────────────
const FRAME_COUNT = 155;
const FRAME_BASE_PATH = "/hero-frames/frame-";

// Precarga todos los frames en paralelo y devuelve un array de ImageBitmap.
// ImageBitmap está ya decodificado y listo para GPU → drawImage es O(1).
async function preloadFrames(
  onProgress: (loaded: number, total: number) => void
): Promise<ImageBitmap[]> {
  const loadFrame = async (index: number): Promise<ImageBitmap> => {
    const num = String(index + 1).padStart(4, "0");
    const url = `${FRAME_BASE_PATH}${num}.jpg`;
    const res = await fetch(url);
    const blob = await res.blob();
    const bitmap = await createImageBitmap(blob);
    onProgress(index + 1, FRAME_COUNT);
    return bitmap;
  };

  // Cargamos en lotes de 20 para no saturar la conexión HTTP/2
  const BATCH = 20;
  const bitmaps: ImageBitmap[] = new Array(FRAME_COUNT);
  for (let i = 0; i < FRAME_COUNT; i += BATCH) {
    const end = Math.min(i + BATCH, FRAME_COUNT);
    const batch = await Promise.all(
      Array.from({ length: end - i }, (_, k) => loadFrame(i + k))
    );
    batch.forEach((bmp, k) => { bitmaps[i + k] = bmp; });
  }
  return bitmaps;
}

// Equivalente a object-fit: cover + object-position (focal 0–1)
function drawImageCover(
  ctx: CanvasRenderingContext2D,
  image: ImageBitmap,
  destW: number,
  destH: number,
  focalX = 0.5,
  focalY = 0.5
) {
  const scale = Math.max(destW / image.width, destH / image.height);
  const drawW = image.width * scale;
  const drawH = image.height * scale;
  const x = (destW - drawW) * focalX;
  const y = (destH - drawH) * focalY;

  ctx.clearRect(0, 0, destW, destH);
  ctx.drawImage(image, x, y, drawW, drawH);
}

export default function Hero() {
  const containerRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const scrollIndicatorRef = useRef<HTMLDivElement>(null);

  // Estado de carga
  const [loadProgress, setLoadProgress] = useState(0); // 0-100
  const [framesReady, setFramesReady] = useState(false);

  // Referencia mutable para los bitmaps (no necesita re-render)
  const bitmapsRef = useRef<ImageBitmap[]>([]);
  const currentFrameRef = useRef(0);

  const { t } = useTranslation();

  // ── Dibuja un frame concreto en el canvas ──────────────────────────────────
  const drawFrame = useCallback((index: number) => {
    const canvas = canvasRef.current;
    const bitmaps = bitmapsRef.current;
    if (!canvas || !bitmaps[index]) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Escala DPR para pantallas Retina
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.offsetWidth;
    const h = canvas.offsetHeight;

    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.scale(dpr, dpr);
    }

    const isMobile = window.matchMedia("(max-width: 768px)").matches;
    drawImageCover(ctx, bitmaps[index], w, h, 0.5, isMobile ? 0.4 : 0.5);

    currentFrameRef.current = index;
  }, []);

  // ── Preload de frames al montar ────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;

    preloadFrames((loaded, total) => {
      if (!cancelled) {
        setLoadProgress(Math.round((loaded / total) * 100));
      }
    }).then((bitmaps) => {
      if (cancelled) return;
      bitmapsRef.current = bitmaps;
      setFramesReady(true);
      // Dibujamos el primer frame inmediatamente
      drawFrame(0);
    });

    return () => { cancelled = true; };
  }, [drawFrame]);

  // ── Redimensionamiento del canvas ──────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ro = new ResizeObserver(() => {
      drawFrame(currentFrameRef.current);
    });
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [drawFrame]);

  // ── ScrollTrigger: scroll → frame ─────────────────────────────────────────
  useGSAP(() => {
    if (!framesReady) return;

    const proxy = { frame: 0 };

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top top",
        end: "bottom 50%",
        scrub: 1,
      },
    });

    // Frame scrubbing — puro O(1), sin decodificador de video
    tl.to(proxy, {
      frame: FRAME_COUNT - 1,
      duration: 1,
      ease: "none",
      snap: { frame: 1 },         // asegura índices enteros
      onUpdate() {
        drawFrame(Math.round(proxy.frame));
      },
    }, 0);

    // Perspectiva 3D para el texto
    gsap.set(contentRef.current, { perspective: 1000 });

    // Texto se aleja en paralelo con el video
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

    // Scroll indicator desaparece
    if (scrollIndicatorRef.current) {
      tl.to(scrollIndicatorRef.current, {
        opacity: 0,
        y: 30,
        filter: "blur(10px)",
        ease: "power2.in",
        duration: 0.2,
      }, 0);
    }

  }, { scope: containerRef, dependencies: [framesReady] });

  // ── Animación de entrada del texto ─────────────────────────────────────────
  useGSAP(() => {
    gsap.from(".hero-intro-element", {
      y: 60,
      z: -100,
      rotationX: -20,
      opacity: 0,
      filter: "blur(15px)",
      duration: 2,
      stagger: 0.3,
      ease: "power4.out",
    });

    if (scrollIndicatorRef.current) {
      gsap.fromTo(
        scrollIndicatorRef.current,
        { y: 20, opacity: 0, filter: "blur(6px)" },
        {
          y: 0,
          opacity: 0.8,
          filter: "blur(0px)",
          duration: 1.2,
          delay: 1.8,
          ease: "power3.out",
          immediateRender: false,
        }
      );
    }
  }, { scope: containerRef });

  return (
    <section
      id="hero"
      ref={containerRef}
      className="relative h-[400vh] bg-zinc-950 text-white z-20"
    >
      {/* Contenedor pegajoso */}
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center">

        {/* Poster — visible durante la carga, desaparece al terminar */}
        <div
          className="absolute top-0 left-0 w-full h-full"
          style={{
            backgroundImage: "url('/hero_poster.jpg')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            opacity: framesReady ? 0 : 0.5,
            transition: "opacity 0.6s ease",
          }}
        />

        {/* Canvas de frames — capa independiente sobre el poster */}
        <canvas
          ref={canvasRef}
          className="absolute top-0 left-0 w-full h-full"
          style={{ opacity: framesReady ? 0.5 : 0, transition: "opacity 0.4s ease" }}
        />

        {/* Barra de progreso de carga */}
        <div
          className="absolute bottom-0 left-0 h-[2px] bg-violet-500 z-30 transition-all duration-300"
          style={{
            width: `${loadProgress}%`,
            opacity: framesReady ? 0 : 1,
            boxShadow: "0 0 8px rgba(139,92,246,0.8)",
            transition: "width 0.15s ease, opacity 0.6s ease",
          }}
        />

        {/* Contenido (Textos) */}
        <div
          ref={contentRef}
          className="container mx-auto px-6 text-center z-10 relative flex flex-col"
          style={{ fontFamily: "Helvetica, Arial, sans-serif" }}
        >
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
                style={{ WebkitTextStroke: "1px rgba(255, 255, 255, 0.4)" }}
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
        <div
          ref={scrollIndicatorRef}
          className="absolute bottom-12 md:bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center z-20 opacity-0 hover:opacity-100 transition-opacity"
        >
          <span className="text-[10px] uppercase tracking-[0.3em] text-gray-400 mb-4 font-semibold">
            {t("hero.scroll")}
          </span>
          <div className="w-6 h-10 border-[1.5px] border-white/30 rounded-full flex justify-center pt-1.5 relative backdrop-blur-sm bg-black/10 shadow-[0_0_15px_rgba(216,180,254,0.1)]">
            <div className="w-1 h-2.5 bg-purple-300 rounded-full animate-bounce shadow-[0_0_8px_rgba(216,180,254,0.5)]"></div>
          </div>
        </div>

        {/* Gradiente inferior para transición suave */}
        <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-zinc-950 to-transparent pointer-events-none z-20"></div>
      </div>
    </section>
  );
}
