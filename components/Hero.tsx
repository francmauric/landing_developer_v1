"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "lucide-react";
import { useTranslation } from "@/context/TranslationContext";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
  ScrollTrigger.config({ ignoreMobileResize: true });
}

// ─── Constantes ───────────────────────────────────────────────────────────────
const FRAME_COUNT = 155;
const FRAME_BASE_PATH = "/hero-frames/frame-";

async function fetchFrameBitmap(index: number): Promise<ImageBitmap | null> {
  try {
    const num = String(index + 1).padStart(4, "0");
    const res = await fetch(`${FRAME_BASE_PATH}${num}.jpg`);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await createImageBitmap(blob);
  } catch {
    return null;
  }
}

// Encuadre inteligente:
// - Landscape (desktop/tablet): cover tradicional con focal elevado para no tapar los ojos
// - Portrait (móvil): encuadra la escena 16:9 en la mitad superior (~56%) para mostrar
//   el rostro completo, el cerebro entero y el túnel de dashboards sin recorte agresivo
function drawImageResponsive(
  ctx: CanvasRenderingContext2D,
  image: ImageBitmap,
  destW: number,
  destH: number
) {
  ctx.clearRect(0, 0, destW, destH);
  const isPortrait = destH > destW;

  if (isPortrait) {
    const targetH = Math.max(destH * 0.56, destW * 0.92);
    const scale = Math.max((destW * 1.08) / image.width, targetH / image.height);
    const drawW = image.width * scale;
    const drawH = image.height * scale;
    const x = (destW - drawW) * 0.5;
    const y = Math.round(destH * 0.04);
    ctx.drawImage(image, x, y, drawW, drawH);
    return;
  }

  const scale = Math.max(destW / image.width, destH / image.height);
  const drawW = image.width * scale;
  const drawH = image.height * scale;
  const x = (destW - drawW) * 0.5;
  const y = (destH - drawH) * 0.4;
  ctx.drawImage(image, x, y, drawW, drawH);
}

export default function Hero() {
  const containerRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const act1Ref = useRef<HTMLDivElement>(null);
  const act2Ref = useRef<HTMLDivElement>(null);
  const act3Ref = useRef<HTMLDivElement>(null);
  const scrollIndicatorRef = useRef<HTMLDivElement>(null);

  const [loadProgress, setLoadProgress] = useState(0);
  const [firstFrameReady, setFirstFrameReady] = useState(false);
  const [framesComplete, setFramesComplete] = useState(false);
  const [activeAct, setActiveAct] = useState<0 | 1 | 2>(0);

  const bitmapsRef = useRef<(ImageBitmap | null)[]>(new Array(FRAME_COUNT).fill(null));
  const currentFrameRef = useRef(0);
  const activeActRef = useRef<0 | 1 | 2>(0);

  const { t } = useTranslation();
  const act3Tags = (t("hero.act3_tags" as never) as unknown) as string[];

  // ── Dibuja el frame solicitado o el más cercano ya decodificado ───────────
  const drawFrame = useCallback((index: number) => {
    const canvas = canvasRef.current;
    const bitmaps = bitmapsRef.current;
    if (!canvas) return;

    currentFrameRef.current = index;

    let bmp = bitmaps[index];
    if (!bmp) {
      for (let offset = 1; offset < FRAME_COUNT; offset++) {
        if (index - offset >= 0 && bitmaps[index - offset]) {
          bmp = bitmaps[index - offset];
          break;
        }
        if (index + offset < FRAME_COUNT && bitmaps[index + offset]) {
          bmp = bitmaps[index + offset];
          break;
        }
      }
    }
    if (!bmp) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.offsetWidth;
    const h = canvas.offsetHeight;
    if (w === 0 || h === 0) return;

    const targetW = Math.round(w * dpr);
    const targetH = Math.round(h * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    drawImageResponsive(ctx, bmp, w, h);
  }, []);

  // ── Carga progresiva de frames (no bloquea las animaciones en móvil) ──────
  useEffect(() => {
    let cancelled = false;
    let loaded = 0;

    async function loadAllProgressive() {
      // 1. Primer frame inmediato para mostrar el canvas cuanto antes
      const first = await fetchFrameBitmap(0);
      if (cancelled) {
        first?.close?.();
        return;
      }
      if (first) {
        bitmapsRef.current[0] = first;
        loaded = 1;
        setLoadProgress(Math.round((loaded / FRAME_COUNT) * 100));
        setFirstFrameReady(true);
        drawFrame(currentFrameRef.current);
      }

      // 2. Resto en lotes paralelos tolerantes a fallos
      const isMobile = window.matchMedia("(max-width: 768px)").matches;
      const BATCH = isMobile ? 12 : 20;

      for (let i = 1; i < FRAME_COUNT; i += BATCH) {
        if (cancelled) return;
        const end = Math.min(i + BATCH, FRAME_COUNT);
        const batch = await Promise.all(
          Array.from({ length: end - i }, (_, k) => fetchFrameBitmap(i + k))
        );

        if (cancelled) {
          batch.forEach((bmp) => bmp?.close?.());
          return;
        }

        batch.forEach((bmp, k) => {
          const idx = i + k;
          if (bmp) {
            bitmapsRef.current[idx] = bmp;
          }
          loaded += 1;
        });

        setLoadProgress(Math.round((loaded / FRAME_COUNT) * 100));
        drawFrame(currentFrameRef.current);
      }

      if (!cancelled) {
        setFramesComplete(true);
      }
    }

    loadAllProgressive();

    return () => {
      cancelled = true;
      bitmapsRef.current.forEach((bmp) => bmp?.close?.());
      bitmapsRef.current = new Array(FRAME_COUNT).fill(null);
    };
  }, [drawFrame]);

  // ── Redimensionamiento del canvas + refresco de ScrollTrigger en responsive ─
  useEffect(() => {
    const target = stickyRef.current ?? canvasRef.current;
    if (!target) return;

    let refreshTimer: ReturnType<typeof setTimeout> | null = null;
    let lastWidth = target.offsetWidth;

    const ro = new ResizeObserver(() => {
      drawFrame(currentFrameRef.current);
      // Si cambió el ancho (ej. rotación o cambio a vista móvil en DevTools),
      // recalculamos las posiciones de ScrollTrigger
      if (Math.abs(target.offsetWidth - lastWidth) > 2) {
        lastWidth = target.offsetWidth;
        if (refreshTimer) clearTimeout(refreshTimer);
        refreshTimer = setTimeout(() => {
          ScrollTrigger.refresh();
        }, 150);
      }
    });

    ro.observe(target);
    return () => {
      ro.disconnect();
      if (refreshTimer) clearTimeout(refreshTimer);
    };
  }, [drawFrame]);

  // ── ScrollTrigger: siempre activo desde el primer instante (desktop + móvil) ─
  useGSAP(
    () => {
      const proxy = { frame: 0 };

      if (act2Ref.current) {
        gsap.set(act2Ref.current, { opacity: 0, y: 32, filter: "blur(12px)" });
      }
      if (act3Ref.current) {
        gsap.set(act3Ref.current, {
          opacity: 0,
          y: 28,
          scale: 0.96,
          filter: "blur(12px)",
        });
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.8,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            const nextAct: 0 | 1 | 2 = p < 0.31 ? 0 : p < 0.74 ? 1 : 2;
            if (activeActRef.current !== nextAct) {
              activeActRef.current = nextAct;
              setActiveAct(nextAct);
            }
          },
        },
      });

      // 1. Frame scrubbing: 0 → 0.85 completa los 155 frames y sostiene el túnel al final
      tl.to(
        proxy,
        {
          frame: FRAME_COUNT - 1,
          duration: 0.85,
          ease: "none",
          snap: { frame: 1 },
          onUpdate() {
            drawFrame(Math.round(proxy.frame));
          },
        },
        0
      );

      // Zoom sutil al abrirse el túnel de interfaces (0.82 → 1.00)
      if (canvasRef.current) {
        tl.to(
          canvasRef.current,
          {
            scale: 1.05,
            duration: 0.18,
            ease: "none",
          },
          0.82
        );
      }

      // 2. Scroll indicator desaparece apenas inicia el scroll
      if (scrollIndicatorRef.current) {
        tl.to(
          scrollIndicatorRef.current,
          {
            opacity: 0,
            y: 12,
            filter: "blur(6px)",
            duration: 0.08,
            ease: "power2.in",
          },
          0
        );
      }

      // 3. Acto 1 (Retrato) sale limpio antes del cerebro
      if (act1Ref.current) {
        tl.to(
          act1Ref.current,
          {
            y: -52,
            opacity: 0,
            filter: "blur(12px)",
            duration: 0.14,
            ease: "power2.in",
          },
          0.14
        );
      }

      // 4. Acto 2 (Cerebro de circuitos)
      if (act2Ref.current) {
        tl.to(
          act2Ref.current,
          {
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 0.1,
            ease: "power3.out",
          },
          0.34
        );
        tl.to(
          act2Ref.current,
          {
            y: -40,
            opacity: 0,
            filter: "blur(12px)",
            duration: 0.1,
            ease: "power2.in",
          },
          0.62
        );
      }

      // 5. Acto 3 (Túnel de dashboards & apps)
      if (act3Ref.current) {
        tl.to(
          act3Ref.current,
          {
            y: 0,
            scale: 1,
            opacity: 1,
            filter: "blur(0px)",
            duration: 0.1,
            ease: "power3.out",
          },
          0.78
        );
      }
    },
    { scope: containerRef }
  );

  // ── Animación de entrada inicial (Acto 1) ──────────────────────────────────
  useGSAP(
    () => {
      gsap.from(".hero-intro-element", {
        y: 30,
        opacity: 0,
        filter: "blur(10px)",
        duration: 1.2,
        stagger: 0.12,
        ease: "power4.out",
      });

      if (scrollIndicatorRef.current) {
        gsap.fromTo(
          scrollIndicatorRef.current,
          { y: 12, opacity: 0, filter: "blur(4px)" },
          {
            y: 0,
            opacity: 0.85,
            filter: "blur(0px)",
            duration: 0.9,
            delay: 1.0,
            ease: "power3.out",
            immediateRender: false,
          }
        );
      }
    },
    { scope: containerRef }
  );

  return (
    <section
      id="hero"
      ref={containerRef}
      className="relative h-[340vh] md:h-[440vh] bg-zinc-950 text-white z-20 font-sans"
    >
      {/* Contenedor pegajoso adaptado a 100dvh para navegadores móviles */}
      <div
        ref={stickyRef}
        className="sticky top-0 h-screen supports-[height:100dvh]:h-dvh w-full overflow-hidden"
      >
        {/* Poster — visible mientras decodifica el primer frame */}
        <div
          className="absolute inset-0 w-full h-full bg-no-repeat bg-[length:auto_56%] bg-[position:center_4%] md:bg-cover md:bg-[position:center_38%]"
          style={{
            backgroundImage: "url('/hero_poster.jpg')",
            opacity: firstFrameReady ? 0 : 0.78,
            transition: "opacity 0.5s ease",
          }}
        />

        {/* Canvas de frames */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full will-change-transform"
          style={{
            opacity: firstFrameReady ? 0.8 : 0,
            transition: "opacity 0.4s ease",
          }}
        />

        {/* Viñetas cinematográficas (más altas en móvil para fundir la banda superior con el texto inferior) */}
        <div className="pointer-events-none absolute inset-0 z-[5]">
          <div className="absolute inset-x-0 top-0 h-28 md:h-32 bg-gradient-to-b from-zinc-950/80 to-transparent" />
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse at 50% 34%, transparent 28%, rgba(9,9,11,0.74) 100%)",
            }}
          />
          <div className="absolute inset-x-0 bottom-0 h-[66%] md:h-[60%] bg-gradient-to-t from-zinc-950 via-zinc-950/85 md:via-zinc-950/75 to-transparent" />
        </div>

        {/* Barra de progreso de carga de frames */}
        <div
          className="absolute bottom-0 left-0 h-[2px] bg-violet-500 z-30"
          style={{
            width: `${loadProgress}%`,
            opacity: framesComplete ? 0 : 1,
            boxShadow: "0 0 10px rgba(139,92,246,0.85)",
            transition: "width 0.15s ease, opacity 0.6s ease",
          }}
        />

        {/* ─── ACTO 1: RETRATO ─── */}
        <div
          ref={act1Ref}
          className={`absolute inset-0 z-10 flex flex-col justify-end items-center text-center px-5 sm:px-6 pt-20 pb-14 sm:pb-24 md:pb-24 will-change-transform ${
            activeAct === 0 ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <div className="max-w-4xl mx-auto flex flex-col items-center">
            {/* Eyebrow badge */}
            <div className="hero-intro-element inline-flex items-center gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-zinc-950/70 border border-white/15 backdrop-blur-md mb-3.5 sm:mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)] shrink-0" />
              <span className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.14em] sm:tracking-[0.22em] text-zinc-200 whitespace-nowrap">
                {t("hero.subtitle")}
              </span>
            </div>

            {/* Titular principal */}
            <h1 className="hero-intro-element text-[2rem] sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-[-0.035em] leading-[1.06] sm:leading-[1.04] text-white drop-shadow-[0_6px_30px_rgba(0,0,0,0.65)] mb-3 sm:mb-5">
              {t("hero.title_1")}
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-violet-200 to-violet-400">
                {t("hero.title_2")}
              </span>
            </h1>

            {/* Descripción */}
            <p className="hero-intro-element text-[13px] sm:text-base md:text-lg text-zinc-300 max-w-[36ch] sm:max-w-2xl mx-auto leading-relaxed font-normal mb-5 sm:mb-8">
              {t("hero.description")}
            </p>

            {/* CTAs — compactos en línea en móvil para no invadir el rostro */}
            <div className="hero-intro-element flex flex-wrap items-center justify-center gap-2.5 sm:gap-4">
              <Link
                href="#contact"
                className="group inline-flex items-center justify-center gap-1.5 sm:gap-2 px-4 py-2.5 sm:px-6 sm:py-3 rounded-full bg-white text-zinc-950 font-semibold text-xs sm:text-sm tracking-tight hover:bg-violet-100 transition-all duration-200 shadow-[0_0_30px_rgba(167,139,250,0.25)]"
              >
                <span>{t("hero.cta_primary")}</span>
                <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
              <Link
                href="#projects"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:px-6 sm:py-3 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 backdrop-blur-md text-white font-medium text-xs sm:text-sm tracking-tight transition-all duration-200"
              >
                {t("hero.cta_secondary")}
              </Link>
            </div>
          </div>
        </div>

        {/* ─── ACTO 2: CEREBRO DE CIRCUITOS ─── */}
        <div
          ref={act2Ref}
          aria-hidden={activeAct !== 1}
          className="absolute inset-0 z-10 flex flex-col justify-end items-center text-center px-5 sm:px-6 pb-14 sm:pb-20 md:pb-24 pointer-events-none opacity-0 will-change-transform"
        >
          <div className="max-w-3xl mx-auto flex flex-col items-center">
            <p className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.22em] sm:tracking-[0.26em] text-violet-300/90 mb-3 sm:mb-4">
              {t("hero.act2_eyebrow")}
            </p>
            <h2 className="text-[1.75rem] sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-[-0.03em] leading-[1.08] text-white drop-shadow-[0_6px_30px_rgba(0,0,0,0.75)] mb-3 sm:mb-4">
              {t("hero.act2_title_1")}
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-200 via-violet-300 to-violet-400">
                {t("hero.act2_title_2")}
              </span>
            </h2>
            <p className="text-[13px] sm:text-base md:text-lg text-zinc-300 max-w-[36ch] sm:max-w-xl mx-auto leading-relaxed">
              {t("hero.act2_description")}
            </p>
          </div>
        </div>

        {/* ─── ACTO 3: TÚNEL DE DASHBOARDS & APPS ─── */}
        <div
          ref={act3Ref}
          aria-hidden={activeAct !== 2}
          className="absolute inset-0 z-10 flex flex-col justify-end sm:justify-center items-center text-center px-4 sm:px-6 pb-12 sm:pb-0 pointer-events-none opacity-0 will-change-transform"
        >
          <div className="w-full max-w-4xl mx-auto flex flex-col items-center px-5 py-6 sm:px-10 sm:py-10 rounded-2xl sm:rounded-3xl bg-zinc-950/65 sm:bg-zinc-950/55 backdrop-blur-md border border-white/10 shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
            <p className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.22em] sm:tracking-[0.26em] text-emerald-400 mb-3 sm:mb-4">
              {t("hero.act3_eyebrow")}
            </p>
            <h2 className="text-[1.75rem] sm:text-5xl md:text-6xl font-bold tracking-[-0.035em] leading-[1.08] sm:leading-[1.06] text-white mb-5 sm:mb-6">
              {t("hero.act3_title_1")}
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-violet-200 to-emerald-300">
                {t("hero.act3_title_2")}
              </span>
            </h2>
            <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2.5">
              {Array.isArray(act3Tags) &&
                act3Tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="font-mono text-[10px] sm:text-xs px-2.5 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-white/5 border border-white/15 text-zinc-200 tracking-wide"
                  >
                    {tag}
                  </span>
                ))}
            </div>
          </div>
        </div>

        {/* Indicador lateral minimalista de actos (desktop) */}
        <div
          aria-hidden="true"
          className="hidden md:flex flex-col items-center gap-3 absolute right-8 top-1/2 -translate-y-1/2 z-20 pointer-events-none"
        >
          {([0, 1, 2] as const).map((step) => {
            const isActive = activeAct === step;
            return (
              <div key={step} className="flex items-center gap-2">
                <span
                  className={`font-mono text-[10px] tracking-widest transition-opacity duration-300 ${
                    isActive ? "opacity-90 text-white" : "opacity-0 text-zinc-500"
                  }`}
                >
                  0{step + 1}
                </span>
                <span
                  className={`block w-[2px] rounded-full transition-all duration-300 ${
                    isActive
                      ? "h-7 bg-violet-400 shadow-[0_0_10px_rgba(167,139,250,0.9)]"
                      : "h-2.5 bg-white/25"
                  }`}
                />
              </div>
            );
          })}
        </div>

        {/* Indicador horizontal sutil de actos (móvil, visible en Acto 2 y Acto 3) */}
        <div
          aria-hidden="true"
          className={`flex md:hidden items-center gap-2 absolute bottom-4 left-1/2 -translate-x-1/2 z-20 pointer-events-none transition-opacity duration-300 ${
            activeAct === 0 ? "opacity-0" : "opacity-100"
          }`}
        >
          {([0, 1, 2] as const).map((step) => {
            const isActive = activeAct === step;
            return (
              <span
                key={step}
                className={`block h-1 rounded-full transition-all duration-300 ${
                  isActive
                    ? "w-6 bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.85)]"
                    : "w-2 bg-white/25"
                }`}
              />
            );
          })}
        </div>

        {/* Scroll Indicator compacto (visible en móvil y desktop en Acto 1) */}
        <div
          ref={scrollIndicatorRef}
          className="flex absolute bottom-3.5 sm:bottom-6 left-1/2 -translate-x-1/2 items-center gap-2.5 sm:gap-3 z-20 opacity-0 pointer-events-none"
        >
          <span className="font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.24em] sm:tracking-[0.28em] text-zinc-400 whitespace-nowrap">
            {t("hero.scroll")}
          </span>
          <div className="w-3.5 h-6 sm:w-4 sm:h-7 border border-white/30 rounded-full flex justify-center pt-1 sm:pt-1.5 bg-zinc-950/30 backdrop-blur-sm">
            <div className="w-0.5 h-1.5 sm:h-2 bg-violet-300 rounded-full animate-bounce" />
          </div>
        </div>

        {/* Gradiente inferior para transición suave con la Markesina */}
        <div className="absolute bottom-0 left-0 w-full h-20 md:h-24 bg-gradient-to-t from-zinc-950 to-transparent pointer-events-none z-[15]" />
      </div>
    </section>
  );
}
