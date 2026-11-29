"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { translations, Language, TranslationKey } from "@/locales/translations";
import { detectClientLanguage, isValidLanguage } from "@/lib/detectLanguage";

interface TranslationContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey) => string;
}

const TranslationContext = createContext<TranslationContextType | undefined>(undefined);

interface TranslationProviderProps {
  children: ReactNode;
  initialLanguage?: Language;
  hasServerGeoOrCookie?: boolean;
}

export function TranslationProvider({
  children,
  initialLanguage = "en",
  hasServerGeoOrCookie = false,
}: TranslationProviderProps) {
  const [language, setLanguageState] = useState<Language>(initialLanguage);

  useEffect(() => {
    // 1. Si el usuario eligió un idioma manualmente en el selector, respetarlo
    const savedLanguage = localStorage.getItem("app_language");
    if (isValidLanguage(savedLanguage)) {
      setLanguageState(savedLanguage);
      document.documentElement.lang = savedLanguage;
      return;
    }

    // 2. Si el servidor ya resolvió por geolocalización (Vercel/Cloudflare) o cookie, mantenerlo
    if (hasServerGeoOrCookie) {
      document.documentElement.lang = initialLanguage;
      return;
    }

    // 3. En desarrollo local o sin header de país, detectar por zona horaria (AR/LatAm/IT/EN) y navegador
    const detected = detectClientLanguage();
    setLanguageState(detected);
    document.documentElement.lang = detected;
  }, [hasServerGeoOrCookie, initialLanguage]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("app_language", lang);
    document.cookie = `app_language=${lang}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.lang = lang;
  };

  const t = (key: TranslationKey): string => {
    const keys = key.split(".");
    let current: unknown = translations[language];

    for (const k of keys) {
      if (
        current === null ||
        typeof current !== "object" ||
        !(k in current)
      ) {
        console.warn(`Translation key not found: ${key}`);
        return key;
      }
      current = (current as Record<string, unknown>)[k];
    }

    return current as string;
  };

  return (
    <TranslationContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </TranslationContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(TranslationContext);
  if (context === undefined) {
    throw new Error("useTranslation must be used within a TranslationProvider");
  }
  return context;
}
