import { Language } from "@/locales/translations";

export const VALID_LANGUAGES: readonly Language[] = ["es", "it", "en"] as const;

export function isValidLanguage(value: string | null | undefined): value is Language {
  return value === "es" || value === "it" || value === "en";
}

// Países de habla hispana + toda América Latina (incluyendo Brasil para abrir en español)
const SPANISH_LATAM_COUNTRIES = new Set([
  "AR", // Argentina
  "BO", // Bolivia
  "BR", // Brasil (América Latina)
  "CL", // Chile
  "CO", // Colombia
  "CR", // Costa Rica
  "CU", // Cuba
  "DO", // República Dominicana
  "EC", // Ecuador
  "ES", // España
  "GQ", // Guinea Ecuatorial
  "GT", // Guatemala
  "HN", // Honduras
  "MX", // México
  "NI", // Nicaragua
  "PA", // Panamá
  "PE", // Perú
  "PR", // Puerto Rico
  "PY", // Paraguay
  "SV", // El Salvador
  "UY", // Uruguay
  "VE", // Venezuela
]);

const ITALIAN_COUNTRIES = new Set([
  "IT", // Italia
  "SM", // San Marino
  "VA", // Ciudad del Vaticano
]);

const ENGLISH_COUNTRIES = new Set([
  "US", // Estados Unidos
  "GB", // Reino Unido
  "UK",
  "CA", // Canadá
  "AU", // Australia
  "NZ", // Nueva Zelanda
  "IE", // Irlanda
  "ZA", // Sudáfrica
  "SG", // Singapur
  "PH", // Filipinas
  "IN", // India
  "JM", // Jamaica
  "TT", // Trinidad y Tobago
  "BB", // Barbados
  "BS", // Bahamas
  "BZ", // Belice
  "GY", // Guyana
  "NG", // Nigeria
  "KE", // Kenia
  "GH", // Ghana
]);

// Zonas horarias IANA de Italia
const ITALIAN_TIMEZONES = new Set([
  "Europe/Rome",
  "Europe/Vatican",
  "Europe/San_Marino",
]);

// Zonas horarias IANA de Argentina, América Latina y España
const SPANISH_LATAM_TIMEZONES = new Set([
  "America/Buenos_Aires",
  "America/Cordoba",
  "America/Salta",
  "America/Jujuy",
  "America/Tucuman",
  "America/Catamarca",
  "America/La_Rioja",
  "America/San_Juan",
  "America/Mendoza",
  "America/San_Luis",
  "America/Rio_Gallegos",
  "America/Ushuaia",
  "America/Rosario",
  "America/Montevideo",
  "America/Santiago",
  "America/Punta_Arenas",
  "Pacific/Easter",
  "America/Bogota",
  "America/Lima",
  "America/Guayaquil",
  "Pacific/Galapagos",
  "America/Caracas",
  "America/La_Paz",
  "America/Asuncion",
  "America/Mexico_City",
  "America/Cancun",
  "America/Merida",
  "America/Monterrey",
  "America/Matamoros",
  "America/Mazatlan",
  "America/Chihuahua",
  "America/Ojinaga",
  "America/Hermosillo",
  "America/Tijuana",
  "America/Bahia_Banderas",
  "America/Ciudad_Juarez",
  "America/Guatemala",
  "America/El_Salvador",
  "America/Tegucigalpa",
  "America/Managua",
  "America/Costa_Rica",
  "America/Panama",
  "America/Havana",
  "America/Santo_Domingo",
  "America/Puerto_Rico",
  "America/Sao_Paulo",
  "America/Fortaleza",
  "America/Recife",
  "America/Bahia",
  "America/Belem",
  "America/Manaus",
  "America/Cuiaba",
  "America/Campo_Grande",
  "America/Porto_Velho",
  "America/Rio_Branco",
  "America/Araguaina",
  "America/Maceio",
  "America/Santarem",
  "America/Boa_Vista",
  "America/Noronha",
  "Europe/Madrid",
  "Atlantic/Canary",
  "Africa/Ceuta",
]);

// Zonas horarias IANA de países de habla inglesa
const ENGLISH_TIMEZONES = new Set([
  "America/New_York",
  "America/Detroit",
  "America/Chicago",
  "America/Denver",
  "America/Phoenix",
  "America/Los_Angeles",
  "America/Anchorage",
  "America/Juneau",
  "America/Sitka",
  "America/Metlakatla",
  "America/Yakutat",
  "America/Nome",
  "America/Adak",
  "America/Boise",
  "Pacific/Honolulu",
  "America/Toronto",
  "America/Vancouver",
  "America/Edmonton",
  "America/Winnipeg",
  "America/Halifax",
  "America/St_Johns",
  "America/Regina",
  "America/Moncton",
  "America/Whitehorse",
  "America/Yellowknife",
  "Europe/London",
  "Europe/Dublin",
  "Pacific/Auckland",
  "Pacific/Chatham",
]);

export function languageFromCountry(countryCode?: string | null): Language | null {
  if (!countryCode) return null;
  const code = countryCode.trim().toUpperCase();
  if (ITALIAN_COUNTRIES.has(code)) return "it";
  if (SPANISH_LATAM_COUNTRIES.has(code)) return "es";
  if (ENGLISH_COUNTRIES.has(code)) return "en";
  return null;
}

export function languageFromTimeZone(timeZone?: string | null): Language | null {
  if (!timeZone) return null;
  const tz = timeZone.trim();

  if (ITALIAN_TIMEZONES.has(tz)) return "it";

  if (
    tz.startsWith("America/Argentina/") ||
    SPANISH_LATAM_TIMEZONES.has(tz)
  ) {
    return "es";
  }

  if (
    tz.startsWith("Australia/") ||
    tz.startsWith("America/Indiana/") ||
    tz.startsWith("America/Kentucky/") ||
    tz.startsWith("America/North_Dakota/") ||
    ENGLISH_TIMEZONES.has(tz)
  ) {
    return "en";
  }

  return null;
}

export function languageFromLocaleList(locales: readonly string[]): Language | null {
  for (const raw of locales) {
    if (!raw) continue;
    const normalized = raw.trim().toLowerCase();
    const [base, region] = normalized.split(/[-_]/);

    if (region) {
      const byRegion = languageFromCountry(region);
      if (byRegion) return byRegion;
    }

    if (base === "it") return "it";
    if (base === "es" || base === "pt") return "es";
    if (base === "en") return "en";
  }
  return null;
}

export function languageFromAcceptLanguage(header?: string | null): Language | null {
  if (!header) return null;
  // Ordena por peso q (ej: "es-AR,es;q=0.9,en;q=0.8")
  const parsed = header
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const qParam = params.find((p) => p.trim().startsWith("q="));
      const q = qParam ? parseFloat(qParam.trim().slice(2)) : 1;
      return { tag: tag.trim(), q: Number.isNaN(q) ? 0 : q };
    })
    .filter((item) => item.tag.length > 0 && item.tag !== "*")
    .sort((a, b) => b.q - a.q)
    .map((item) => item.tag);

  return languageFromLocaleList(parsed);
}

export function detectClientLanguage(): Language {
  if (typeof window === "undefined") return "en";

  // 1. Prioriza ubicación física inferida por zona horaria (ej. Argentina con navegador en inglés)
  try {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const byTz = languageFromTimeZone(timeZone);
    if (byTz) return byTz;
  } catch {
    // Intl no disponible
  }

  // 2. Fallback a idiomas configurados en el navegador
  const navLocales =
    Array.isArray(navigator.languages) && navigator.languages.length > 0
      ? navigator.languages
      : navigator.language
      ? [navigator.language]
      : [];

  const byLocale = languageFromLocaleList(navLocales);
  if (byLocale) return byLocale;

  return "en";
}
