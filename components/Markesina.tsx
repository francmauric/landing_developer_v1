"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useTranslation } from "@/context/TranslationContext";

export default function Markesina() {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const { t } = useTranslation();

  // Llamamos a t() con el path completo. Como la función en el contexto retorna
  // internamente el objeto que encuentre (en este caso un Array), lo podemos usar directamente.
  // Usamos "as any" para evitar errores de TypeScript ya que t() por defecto retorna un string.
  const words = (t("markesina.words" as any) as unknown) as string[];
  
  // Duplicamos las palabras múltiples veces para asegurar que llenen la pantalla
  // y permitan un loop infinito perfecto.
  const duplicatedWords = [...words, ...words, ...words, ...words];

  useGSAP(() => {
    if (textRef.current) {
      // El contenedor tiene 4 copias. Al movernos -50%, pasamos exactamente por 2 copias,
      // y al repetirse el loop, el usuario no notará el salto.
      gsap.to(textRef.current, {
        xPercent: -50,
        ease: "none",
        duration: 35, // Velocidad ajustable
        repeat: -1,
      });
    }
  }, { scope: containerRef });

  return (
    <section 
      ref={containerRef} 
      className="w-full bg-zinc-950 py-10 md:py-16 border-y border-zinc-900 overflow-hidden flex items-center relative z-20 shadow-[0_0_50px_rgba(0,0,0,0.5)]"
    >
      {/* Gradientes laterales para dar un efecto de desvanecimiento suave */}
      <div className="absolute left-0 top-0 bottom-0 w-24 md:w-48 bg-gradient-to-r from-zinc-950 to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-24 md:w-48 bg-gradient-to-l from-zinc-950 to-transparent z-10 pointer-events-none" />

      <div 
        ref={textRef} 
        className="flex whitespace-nowrap gap-12 md:gap-24 items-center w-max"
      >
        {duplicatedWords.map((word, idx) => (
          <div key={idx} className="flex items-center gap-12 md:gap-24">
            <span 
              className="text-5xl md:text-7xl font-black uppercase tracking-tighter text-transparent"
              style={{
                WebkitTextStroke: "1.5px rgba(255,255,255,0.1)",
                backgroundImage: "linear-gradient(to bottom, rgba(255,255,255,0.8), rgba(255,255,255,0.2))",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
              }}
            >
              {word}
            </span>
            <span className="text-emerald-500 text-3xl md:text-5xl opacity-50">✦</span>
          </div>
        ))}
      </div>
      
    </section>
  );
}
