"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/lib/LangContext";
import { translations } from "@/lib/i18n";

type ModJoc = "american" | "ruseasca" | "snooker";

type SceneProps = {
  progresRef: { current: number };
  impactRef: { current: number | null };
};

// câte o scenă per joc — încărcate doar la cerere, fiecare cu fundalul ei
const SCENE: Record<ModJoc, React.ComponentType<SceneProps>> = {
  american: dynamic(() => import("./Scena3D"), {
    ssr: false,
    loading: () => <div className="absolute inset-0 bg-[#0a0c0b]" />,
  }),
  ruseasca: dynamic(() => import("./Scena3DRuseasca"), {
    ssr: false,
    loading: () => <div className="absolute inset-0 bg-[#0a0c0b]" />,
  }),
  snooker: dynamic(() => import("./Scena3DSnooker"), {
    ssr: false,
    loading: () => <div className="absolute inset-0 bg-[#0a0c0b]" />,
  }),
};

const MODURI: { id: ModJoc; nr: number }[] = [
  { id: "american", nr: 1 },
  { id: "ruseasca", nr: 2 },
  { id: "snooker", nr: 3 },
];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const faza = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

export default function Hero3D() {
  const sectiune = useRef<HTMLElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const finalCta = useRef<HTMLDivElement>(null);
  const indiciu = useRef<HTMLDivElement>(null);
  const bara = useRef<HTMLDivElement>(null);
  const progres = useRef(0); // progres netezit — citit de Scena3D în fiecare frame
  const impactRef = useRef<number | null>(null);
  const [mod, setMod] = useState<ModJoc>("american");

  const { lang } = useLang();
  const tr = translations[lang].hero;
  const Scena3D = SCENE[mod];

  function schimbaMod(nou: ModJoc) {
    if (nou === mod) return;
    // scena nouă pornește cu bilele așezate; dacă scrollul e deja peste punctul
    // de impact, spargerea se redeclanșează de la zero în noul joc
    impactRef.current = null;
    setMod(nou);
  }

  useEffect(() => {
    // progresul brut din scroll; scena primește varianta netezită exponențial,
    // astfel un scroll rapid devine o secvență fluidă, fără a bloca derularea
    let brut = 0;
    let pornit = false;

    function masoara() {
      const el = sectiune.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      brut = total > 0 ? clamp01(-rect.top / total) : 0;
    }

    // CTA apare automat spre finalul simulării fizice (bilele se opresc la ~4s)
    const DELAY_CTA = 3.6;
    const FADE_CTA = 0.6;
    const K = 4; // constanta de netezire (1/s) — 95% din distanță în ~0.75s
    let rafId: number;
    let tAnterior = performance.now();

    function bucla(tAcum: number) {
      rafId = requestAnimationFrame(bucla);
      const dt = Math.min(0.1, (tAcum - tAnterior) / 1000);
      tAnterior = tAcum;

      if (!pornit) {
        // la încărcare mid-pagină sincronizăm direct, fără catch-up animat
        progres.current = brut;
        pornit = true;
      }
      progres.current += (brut - progres.current) * (1 - Math.exp(-K * dt));
      const p = progres.current;

      if (intro.current) {
        const op = 1 - faza(p, 0, 0.25);
        intro.current.style.opacity = String(op);
        intro.current.style.transform = `translateY(${-40 * faza(p, 0, 0.25)}px)`;
        intro.current.style.visibility = op > 0.01 ? "visible" : "hidden";
      }
      if (indiciu.current) {
        indiciu.current.style.opacity = String(1 - faza(p, 0.02, 0.1));
      }
      if (bara.current) {
        bara.current.style.height = `${p * 100}%`;
      }
      if (finalCta.current) {
        const scurs =
          impactRef.current === null
            ? 0
            : (performance.now() - impactRef.current) / 1000;
        const op = clamp01((scurs - DELAY_CTA) / FADE_CTA);
        finalCta.current.style.opacity = String(op);
        finalCta.current.style.visibility = op > 0.01 ? "visible" : "hidden";
      }
    }

    masoara();
    rafId = requestAnimationFrame(bucla);
    window.addEventListener("scroll", masoara, { passive: true });
    window.addEventListener("resize", masoara);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", masoara);
      window.removeEventListener("resize", masoara);
    };
  }, []);

  return (
    <section ref={sectiune} className="relative h-[230vh]">
      <div className="sticky top-0 h-screen overflow-hidden">
        <Scena3D progresRef={progres} impactRef={impactRef} />

        {/* vinietă pentru adâncime */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,_transparent_45%,_rgba(10,12,11,0.9)_100%)]"
        />

        {/* selector de joc — eticheta face clar că de aici alegi tipul de joc */}
        <div className="absolute inset-x-0 top-24 z-10 flex flex-col items-center gap-2.5 md:inset-x-auto md:left-6 md:top-1/2 md:w-44 md:-translate-y-1/2 md:items-center md:gap-3">
          {/* indiciu vizibil: „Alege-ți jocul" + săgeată spre bile */}
          <span className="flex items-center gap-1.5 rounded-full border border-gold/30 bg-background/40 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-gold shadow-sm backdrop-blur-sm">
            {tr.modesLabel}
            <svg
              width="11"
              height="11"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="animate-bounce"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </span>

          {/* cele 3 bile numerotate — fiecare e un mod de joc */}
          <div className="flex flex-row gap-3 md:flex-col">
            {MODURI.map((m) => (
              <button
                key={m.id}
                onClick={() => schimbaMod(m.id)}
                title={tr.modes[m.id]}
                aria-label={tr.modes[m.id]}
                aria-pressed={mod === m.id}
                className={`h-10 w-10 rounded-full font-display text-sm font-bold shadow-lg transition-all duration-300 ${
                  mod === m.id
                    ? "scale-110 text-background ring-2 ring-gold"
                    : "text-[#15120c] opacity-75 hover:scale-105 hover:opacity-100"
                }`}
                style={{
                  background:
                    mod === m.id
                      ? "radial-gradient(circle at 35% 30%, #e8cf8e, #c9a24b 60%, #97742e)"
                      : "radial-gradient(circle at 35% 30%, #ffffff, #ece6d8 60%, #c9c0ad)",
                }}
              >
                {m.nr}
              </button>
            ))}
          </div>

          {/* numele modului activ — acum vizibil și pe mobil */}
          <span className="font-display text-xs uppercase tracking-widest text-cream/80 md:text-sm">
            {tr.modes[mod]}
          </span>
        </div>

        {/* indicator de progres: linia se umple până la romb = punctul de spargere */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-6 top-1/2 hidden -translate-y-1/2 md:block"
        >
          <div className="relative h-44 w-px bg-cream/15">
            <div
              ref={bara}
              className="absolute left-0 top-0 w-full bg-gold"
              style={{ height: "0%" }}
            />
            <div className="absolute left-1/2 top-[62%] h-2 w-2 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-gold bg-background" />
          </div>
        </div>

        {/* textul de început */}
        <div
          ref={intro}
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center"
        >
          <p className="text-gold tracking-[0.3em] uppercase text-sm mb-6 drop-shadow">
            {tr.tagline}
          </p>
          <h1 className="font-display text-4xl md:text-6xl lg:text-7xl leading-tight mb-6 drop-shadow-lg">
            {tr.heading1}
            <br />
            <span className="text-gold">{tr.heading2}</span>
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-cream/80 mb-10 drop-shadow">
            {tr.sub}
          </p>
          <div className="pointer-events-auto flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="#contact"
              className="rounded-full bg-gold px-8 py-3.5 font-medium text-background hover:bg-gold-light transition-colors"
            >
              {tr.ctaReserve}
            </a>
            <a
              href="#preturi"
              className="rounded-full border border-gold/40 px-8 py-3.5 font-medium text-gold hover:bg-gold/10 transition-colors"
            >
              {tr.ctaPrices}
            </a>
          </div>
        </div>

        {/* mesajul de final, după spargere */}
        <div
          ref={finalCta}
          style={{ opacity: 0, visibility: "hidden" }}
          className="pointer-events-none absolute inset-x-0 bottom-20 flex flex-col items-center px-4 text-center"
        >
          <h2 className="font-display text-3xl md:text-5xl mb-6 drop-shadow-lg">
            {tr.welcomeHeading}{" "}
            <span className="text-gold">{tr.welcomeTable}</span>.
          </h2>
          <a
            href="#despre"
            className="pointer-events-auto rounded-full border border-gold/40 px-8 py-3.5 font-medium text-gold hover:bg-gold/10 transition-colors"
          >
            {tr.discover}
          </a>
        </div>

        {/* indiciu de scroll */}
        <div
          ref={indiciu}
          className="pointer-events-none absolute inset-x-0 bottom-8 flex flex-col items-center gap-2 text-sm text-muted"
        >
          <span>{tr.scrollHint}</span>
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="animate-bounce text-gold"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </div>
      </div>
    </section>
  );
}
