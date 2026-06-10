"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";

const Scena3D = dynamic(() => import("./Scena3D"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-[#0a100d]" />,
});

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const faza = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

export default function Hero3D() {
  const sectiune = useRef<HTMLElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const finalCta = useRef<HTMLDivElement>(null);
  const indiciu = useRef<HTMLDivElement>(null);
  const progres = useRef(0);
  const impactRef = useRef<number | null>(null);

  useEffect(() => {
    function actualizeaza() {
      const el = sectiune.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const p = total > 0 ? clamp01(-rect.top / total) : 0;
      progres.current = p;

      if (intro.current) {
        const op = 1 - faza(p, 0, 0.25);
        intro.current.style.opacity = String(op);
        intro.current.style.transform = `translateY(${-40 * faza(p, 0, 0.25)}px)`;
        intro.current.style.visibility = op > 0.01 ? "visible" : "hidden";
      }
      if (indiciu.current) {
        indiciu.current.style.opacity = String(1 - faza(p, 0.02, 0.1));
      }
    }

    // CTA apare automat după terminarea animației (bila 0.38s + împrăștiere 2.4s)
    const DELAY_CTA = 2.78;
    const FADE_CTA = 0.6;
    let rafId: number;
    function animCta() {
      rafId = requestAnimationFrame(animCta);
      if (!finalCta.current) return;
      const scurs =
        impactRef.current === null ? 0 : (performance.now() - impactRef.current) / 1000;
      const op = clamp01((scurs - DELAY_CTA) / FADE_CTA);
      finalCta.current.style.opacity = String(op);
      finalCta.current.style.visibility = op > 0.01 ? "visible" : "hidden";
    }
    rafId = requestAnimationFrame(animCta);

    actualizeaza();
    window.addEventListener("scroll", actualizeaza, { passive: true });
    window.addEventListener("resize", actualizeaza);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", actualizeaza);
      window.removeEventListener("resize", actualizeaza);
    };
  }, []);

  return (
    <section ref={sectiune} className="relative h-[170vh]">
      <div className="sticky top-0 h-screen overflow-hidden">
        <Scena3D progresRef={progres} impactRef={impactRef} />

        {/* vinietă pentru adâncime */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,_transparent_45%,_rgba(10,16,13,0.85)_100%)]"
        />

        {/* textul de început */}
        <div
          ref={intro}
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center"
        >
          <p className="text-gold tracking-[0.3em] uppercase text-sm mb-6 drop-shadow">
            Din 2012 în inima orașului
          </p>
          <h1 className="font-display text-4xl md:text-6xl lg:text-7xl leading-tight mb-6 drop-shadow-lg">
            Eleganță. Precizie.
            <br />
            <span className="text-gold">Pasiune.</span>
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-cream/80 mb-10 drop-shadow">
            Mese profesionale de 9ft, atmosferă selectă și un bar care nu
            doarme niciodată. La Club Biliard Royal, fiecare lovitură contează.
          </p>
          <div className="pointer-events-auto flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="#contact"
              className="rounded-full bg-gold px-8 py-3.5 font-medium text-background hover:bg-gold-light transition-colors"
            >
              Rezervă o masă
            </a>
            <a
              href="#preturi"
              className="rounded-full border border-gold/40 px-8 py-3.5 font-medium text-gold hover:bg-gold/10 transition-colors"
            >
              Vezi prețurile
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
            Bun venit la <span className="text-gold">masă</span>.
          </h2>
          <a
            href="#despre"
            className="pointer-events-auto rounded-full border border-gold/40 px-8 py-3.5 font-medium text-gold hover:bg-gold/10 transition-colors"
          >
            Descoperă clubul
          </a>
        </div>

        {/* indiciu de scroll */}
        <div
          ref={indiciu}
          className="pointer-events-none absolute inset-x-0 bottom-8 flex flex-col items-center gap-2 text-sm text-muted"
        >
          <span>Derulează pentru spargere</span>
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
