"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import emailjs from "@emailjs/browser";
import { useTranslation } from "@/context/TranslationContext";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

// ─── EmailJS Config ─────────────────────────────────────────────────────────
const EMAILJS_SERVICE_ID  = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID || "";
const EMAILJS_TEMPLATE_ID = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID || "";
const EMAILJS_PUBLIC_KEY  = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY || "";

// ─── Anti-spam / Rate Limit Config (Nivel 1 - Cliente) ──────────────────────
const RATE_LIMIT_KEY   = "contact_submit_timestamps";
const COOLDOWN_MS      = 60_000;      // 60 segundos entre envíos
const WINDOW_MS        = 3_600_000;   // Ventana de 1 hora
const MAX_PER_HOUR     = 3;           // Máximo 3 envíos por hora
const MIN_FILL_TIME_MS = 3_000;       // Mínimo 3 segundos desde el montaje
const MAX_NAME_LEN     = 80;
const MAX_EMAIL_LEN    = 120;
const MIN_MSG_LEN      = 10;
const MAX_MSG_LEN      = 2000;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function getRecentTimestamps(now: number): number[] {
  try {
    const raw = localStorage.getItem(RATE_LIMIT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((ts): ts is number => typeof ts === "number" && now - ts < WINDOW_MS)
      .sort((a, b) => a - b);
  } catch {
    return [];
  }
}

function recordSubmitTimestamp(now: number): void {
  try {
    const recent = getRecentTimestamps(now);
    recent.push(now);
    localStorage.setItem(RATE_LIMIT_KEY, JSON.stringify(recent));
  } catch {
    // localStorage no disponible (ej. modo privado estricto)
  }
}

type Status = "idle" | "sending" | "success" | "error";

export default function Contact() {
  const sectionRef    = useRef<HTMLElement>(null);
  const letterRef     = useRef<HTMLDivElement>(null);
  const leftRef       = useRef<HTMLDivElement>(null);
  const cursorGlowRef = useRef<HTMLDivElement>(null);
  const mountedAtRef  = useRef<number>(0);

  const { t, language } = useTranslation();

  const [name,            setName]            = useState("");
  const [email,           setEmail]           = useState("");
  const [message,         setMessage]         = useState("");
  const [honeypot,        setHoneypot]        = useState("");
  const [status,          setStatus]          = useState<Status>("idle");
  const [feedbackError,   setFeedbackError]   = useState<string | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [focused,         setFocused]         = useState<string | null>(null);

  // Registra el momento de montaje del formulario y sincroniza cooldown activo si existe
  useEffect(() => {
    const now = Date.now();
    mountedAtRef.current = now;

    const recent = getRecentTimestamps(now);
    const last = recent[recent.length - 1];
    if (last && now - last < COOLDOWN_MS) {
      setCooldownSeconds(Math.ceil((COOLDOWN_MS - (now - last)) / 1000));
    }
  }, []);

  // Cuenta regresiva del cooldown en tiempo real
  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldownSeconds]);

  // ── GSAP ────────────────────────────────────────────────────────────────────
  useGSAP(() => {
    // Left block fade-in
    if (leftRef.current) {
      gsap.from(leftRef.current.children, {
        opacity: 0, y: 40, filter: "blur(8px)",
        stagger: 0.15, duration: 1, ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 70%",
          toggleActions: "play none none none",
        },
      });
    }

    // Letter card reveal
    if (letterRef.current) {
      gsap.from(letterRef.current, {
        opacity: 0, y: 60, filter: "blur(12px)",
        duration: 1.2, ease: "power4.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 65%",
          toggleActions: "play none none none",
        },
      });
    }

    // Cursor glow
    let removeFn: (() => void) | null = null;
    if (cursorGlowRef.current) {
      const xTo = gsap.quickTo(cursorGlowRef.current, "x", { duration: 0.9, ease: "power3" });
      const yTo = gsap.quickTo(cursorGlowRef.current, "y", { duration: 0.9, ease: "power3" });
      const onMove = (e: MouseEvent) => { xTo(e.clientX); yTo(e.clientY); };
      window.addEventListener("mousemove", onMove);
      removeFn = () => window.removeEventListener("mousemove", onMove);
    }
    return () => { if (removeFn) removeFn(); };
  }, { scope: sectionRef, dependencies: [language] });

  // ── Labels (i18n) ───────────────────────────────────────────────────────────
  const eyebrow          = t("contact.eyebrow");
  const headline         = t("contact.headline");
  const subline          = t("contact.subline");
  const stat1val         = t("contact.stat1val");
  const stat1label       = t("contact.stat1label");
  const stat2val         = t("contact.stat2val");
  const stat2label       = t("contact.stat2label");
  const letterTop        = t("contact.letterTop");
  const line1pre         = t("contact.line1pre");
  const line2pre         = t("contact.line2pre");
  const line3pre         = t("contact.line3pre");
  const placeholder1     = t("contact.placeholder1");
  const placeholder2     = t("contact.placeholder2");
  const placeholder3     = t("contact.placeholder3");
  const sendLabel        = t("contact.send");
  const sendingLabel     = t("contact.sending");
  const sendAnotherLabel = t("contact.sendAnother");
  const successMsg       = t("contact.success");
  const errorMsg         = t("contact.error");
  const errorName        = t("contact.errorName");
  const errorEmail       = t("contact.errorEmail");
  const errorMessage     = t("contact.errorMessage");
  const errorTooFast     = t("contact.errorTooFast");
  const errorCooldown    = t("contact.errorCooldown");
  const errorHourlyLimit = t("contact.errorHourlyLimit");

  // ── Submit con validación + honeypot + tiempo mínimo + rate limit ──────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;

    setFeedbackError(null);

    // 1. Honeypot: si un bot completó el campo oculto, simular éxito silenciosamente
    if (honeypot.trim().length > 0) {
      setStatus("success");
      setName("");
      setEmail("");
      setMessage("");
      return;
    }

    const now = Date.now();

    // 2. Tiempo mínimo de llenado (frena bots automáticos instantáneos)
    if (mountedAtRef.current > 0 && now - mountedAtRef.current < MIN_FILL_TIME_MS) {
      setFeedbackError(errorTooFast);
      return;
    }

    // 3. Validación estricta de campos
    const cleanName    = name.trim();
    const cleanEmail   = email.trim();
    const cleanMessage = message.trim();

    if (cleanName.length < 2 || cleanName.length > MAX_NAME_LEN) {
      setFeedbackError(errorName);
      return;
    }

    if (cleanEmail.length > MAX_EMAIL_LEN || !EMAIL_REGEX.test(cleanEmail)) {
      setFeedbackError(errorEmail);
      return;
    }

    if (cleanMessage.length < MIN_MSG_LEN || cleanMessage.length > MAX_MSG_LEN) {
      setFeedbackError(errorMessage);
      return;
    }

    // 4. Rate limiting en cliente (cooldown 60s + máximo 3 por hora)
    const recent = getRecentTimestamps(now);
    const lastTimestamp = recent[recent.length - 1];

    if (lastTimestamp && now - lastTimestamp < COOLDOWN_MS) {
      const remaining = Math.ceil((COOLDOWN_MS - (now - lastTimestamp)) / 1000);
      setCooldownSeconds(remaining);
      setFeedbackError(errorCooldown.replace("{seconds}", String(remaining)));
      return;
    }

    if (recent.length >= MAX_PER_HOUR) {
      setFeedbackError(errorHourlyLimit);
      return;
    }

    if (!EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID || !EMAILJS_PUBLIC_KEY) {
      setStatus("error");
      setFeedbackError(errorMsg);
      return;
    }

    setStatus("sending");

    try {
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        { from_name: cleanName, from_email: cleanEmail, message: cleanMessage },
        EMAILJS_PUBLIC_KEY
      );
      recordSubmitTimestamp(Date.now());
      setCooldownSeconds(Math.ceil(COOLDOWN_MS / 1000));
      setStatus("success");
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setStatus("error");
      setFeedbackError(errorMsg);
    }
  };

  const clearFeedback = () => {
    if (feedbackError) setFeedbackError(null);
    if (status === "error") setStatus("idle");
  };

  // shared underline input style
  const fieldBase =
    "bg-transparent border-0 border-b-2 outline-none text-white font-bold text-xl md:text-2xl min-w-[180px] placeholder:text-zinc-600 transition-all duration-300 pb-1 ";
  const fieldFocused = (key: string) =>
    focused === key
      ? "border-emerald-400 shadow-[0_3px_0_0_rgba(52,211,153,0.4)]"
      : "border-zinc-700";

  return (
    <section
      key={language}
      ref={sectionRef}
      id="contact"
      className="relative bg-zinc-950 text-white overflow-hidden pt-24 pb-32"
    >
      {/* Ambient cursor glow */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div
          ref={cursorGlowRef}
          className="absolute top-0 left-0 w-[600px] h-[600px] bg-emerald-500/8 rounded-full blur-[130px] -translate-x-1/2 -translate-y-1/2"
        />
        <div className="absolute inset-0 shadow-[inset_0_0_180px_rgba(9,9,11,0.95)]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

        {/* ── LEFT: Headline + Trust ───────────────────────────────────────── */}
        <div ref={leftRef} className="flex flex-col gap-8">

          <p className="text-emerald-400 text-sm font-semibold tracking-[0.35em] uppercase">
            {eyebrow}
          </p>

          <h2 className="text-5xl md:text-6xl xl:text-7xl font-black leading-none tracking-tight">
            {headline}
          </h2>

          <p className="text-gray-400 text-lg leading-relaxed max-w-md">
            {subline}
          </p>

          {/* Stats */}
          <div className="flex gap-10 mt-4">
            <div>
              <p className="text-4xl font-black text-emerald-400">{stat1val}</p>
              <p className="text-sm text-gray-500 mt-1">{stat1label}</p>
            </div>
            <div className="w-px bg-zinc-800" />
            <div>
              <p className="text-4xl font-black text-emerald-400">{stat2val}</p>
              <p className="text-sm text-gray-500 mt-1">{stat2label}</p>
            </div>
          </div>

          {/* Decorative glow line */}
          <div className="h-px w-24 bg-gradient-to-r from-emerald-500 to-transparent shadow-[0_0_12px_rgba(16,185,129,0.8)] mt-2" />
        </div>

        {/* ── RIGHT: Letter Form ───────────────────────────────────────────── */}
        <div ref={letterRef}>
          <form onSubmit={handleSubmit} noValidate className="relative z-50">
            {/* Card */}
            <div className="relative bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 rounded-3xl p-8 md:p-10 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.8)]">

              {/* Top glow line */}
              <div className="absolute top-0 left-0 right-0 h-[2px] rounded-t-3xl bg-gradient-to-r from-transparent via-emerald-400/80 to-transparent shadow-[0_0_16px_rgba(52,211,153,0.6)]" />

              {/* Honeypot anti-bot (invisible para humanos y lectores de pantalla) */}
              <div
                aria-hidden="true"
                className="absolute -left-[9999px] top-auto w-px h-px overflow-hidden opacity-0 pointer-events-none"
              >
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>

              {/* "Letter" header */}
              <p className="text-zinc-500 text-xs font-mono tracking-widest uppercase mb-8">
                {letterTop}
              </p>

              {/* Line 1: Name */}
              <div className="flex flex-wrap items-baseline gap-3 mb-8 text-xl md:text-2xl font-bold text-zinc-300">
                <span>{line1pre}</span>
                <input
                  type="text"
                  name="from_name"
                  value={name}
                  onChange={(e) => { setName(e.target.value); clearFeedback(); }}
                  onFocus={() => setFocused("name")}
                  onBlur={() => setFocused(null)}
                  placeholder={placeholder1}
                  required
                  minLength={2}
                  maxLength={MAX_NAME_LEN}
                  autoComplete="name"
                  className={`${fieldBase} ${fieldFocused("name")} flex-1`}
                />
              </div>

              {/* Line 2: Email */}
              <div className="flex flex-wrap items-baseline gap-3 mb-8 text-xl md:text-2xl font-bold text-zinc-300">
                <span>{line2pre}</span>
                <input
                  type="email"
                  name="from_email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); clearFeedback(); }}
                  onFocus={() => setFocused("email")}
                  onBlur={() => setFocused(null)}
                  placeholder={placeholder2}
                  required
                  maxLength={MAX_EMAIL_LEN}
                  autoComplete="email"
                  className={`${fieldBase} ${fieldFocused("email")} flex-1`}
                />
              </div>

              {/* Line 3: Message */}
              <div className="mb-10">
                <p className="text-xl md:text-2xl font-bold text-zinc-300 mb-4">{line3pre}</p>
                <div className="relative">
                  <textarea
                    name="message"
                    value={message}
                    onChange={(e) => { setMessage(e.target.value); clearFeedback(); }}
                    onFocus={() => setFocused("message")}
                    onBlur={() => setFocused(null)}
                    placeholder={placeholder3}
                    required
                    minLength={MIN_MSG_LEN}
                    maxLength={MAX_MSG_LEN}
                    rows={4}
                    className={`w-full bg-transparent border-2 outline-none text-white text-lg placeholder:text-zinc-600 rounded-xl p-4 pb-8 resize-none transition-all duration-300 ${focused === "message" ? "border-emerald-400 shadow-[0_0_0_4px_rgba(52,211,153,0.08)]" : "border-zinc-700"}`}
                  />
                  <span
                    className={`absolute bottom-2.5 right-3.5 font-mono text-[11px] pointer-events-none transition-colors ${
                      message.length > MAX_MSG_LEN - 100 ? "text-amber-400" : "text-zinc-600"
                    }`}
                  >
                    {message.length}/{MAX_MSG_LEN}
                  </span>
                </div>
              </div>

              {/* Submit */}
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <button
                  type="submit"
                  disabled={status === "sending" || status === "success" || cooldownSeconds > 0}
                  className="group relative inline-flex items-center gap-3 px-8 py-4 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-lg rounded-full transition-all duration-300 shadow-[0_0_30px_rgba(16,185,129,0.4)] hover:shadow-[0_0_50px_rgba(16,185,129,0.6)] disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {status === "sending" ? (
                    <>
                      <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                      </svg>
                      {sendingLabel}
                    </>
                  ) : status === "success" ? (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"/>
                      </svg>
                      {successMsg}
                    </>
                  ) : cooldownSeconds > 0 ? (
                    <span>{sendLabel} ({cooldownSeconds}s)</span>
                  ) : (
                    <>
                      {sendLabel}
                      <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3"/>
                      </svg>
                    </>
                  )}
                </button>

                {feedbackError && (
                  <p role="alert" className="text-red-400 text-sm font-medium">
                    {feedbackError}
                  </p>
                )}

                {status === "success" && cooldownSeconds === 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setStatus("idle");
                      setFeedbackError(null);
                    }}
                    className="text-zinc-400 text-sm hover:text-white underline underline-offset-4 transition-colors"
                  >
                    {sendAnotherLabel}
                  </button>
                )}

                {status === "success" && cooldownSeconds > 0 && (
                  <p className="text-zinc-500 text-xs font-mono">
                    {errorCooldown.replace("{seconds}", String(cooldownSeconds))}
                  </p>
                )}
              </div>

            </div>
          </form>
        </div>

      </div>
    </section>
  );
}
