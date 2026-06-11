"use client";

import { useEffect, useRef, useState } from "react";
import Ambient from "./Ambient";
import { useReducedMotion } from "@/lib/motion";

type Variant = "despre" | "preturi" | "galerie" | "contact";
type LightKind = "pendant" | "sconces" | "frame" | "wash";

/*
 * Învelișul fiecărei secțiuni-„scenă": fundal negru continuu (ca hero-ul).
 *  - `revealed` (o singură dată) → conținutul urcă în cadru și rămâne lizibil.
 *  - `lit` (togglat după vizibilitate) → sursa de lumină se aprinde când ajungi
 *    la secțiune și se STINGE când derulezi înapoi (element de căldură).
 * Fiecare secțiune are altă sursă de lumină (nu aceeași lampă peste tot).
 */
export default function Stage({
  id,
  variant,
  light,
  children,
}: {
  id: string;
  variant: Variant;
  light: LightKind;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [revealed, setRevealed] = useState(false);
  const [lit, setLit] = useState(false);

  useEffect(() => {
    // la mișcare redusă nu animăm nimic — conținutul e vizibil instant (vezi
    // `reduced` în className mai jos), deci nu pornim observer-ul
    if (reduced) return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          setLit(e.isIntersecting); // aprinde/stinge după vizibilitate
          if (e.isIntersecting) setRevealed(true); // conținutul apare o dată
        }
      },
      { threshold: 0.18 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  const showRevealed = revealed || reduced;
  const showLit = lit || reduced;

  return (
    <section
      id={id}
      ref={ref}
      className={`relative isolate overflow-hidden ${showRevealed ? "is-revealed" : ""} ${
        showLit ? "is-lit" : ""
      }`}
    >
      <Ambient variant={variant} />
      <Lights kind={light} />
      <div className="lit-rise relative z-10 mx-auto max-w-6xl px-4 sm:px-6 py-20 md:py-28">
        {children}
      </div>
    </section>
  );
}

function Lights({ kind }: { kind: LightKind }) {
  switch (kind) {
    case "pendant":
      return <PendantLamp />;
    case "sconces":
      return <WallSconces />;
    case "frame":
      return <GalleryFrames />;
    case "wash":
      return <SoftWash />;
  }
}

/* lampă suspendată de biliard: fir → bec cald → con de lumină → pată pe „masă" */
function PendantLamp() {
  return (
    <div
      className="lit-lamp pointer-events-none absolute left-1/2 top-0 z-0 -translate-x-1/2"
      aria-hidden="true"
    >
      <div className="mx-auto h-14 w-px bg-gradient-to-b from-transparent to-[#caa15a]/50" />
      <div
        className="mx-auto h-4 w-4 rounded-full"
        style={{
          background:
            "radial-gradient(circle at 42% 36%, #fff1cf, #ffcf86 50%, #c8923f)",
          boxShadow: "0 0 26px 8px rgba(255,206,130,0.6)",
        }}
      />
      <div
        className="absolute left-1/2 top-[62px] -translate-x-1/2"
        style={{
          width: 520,
          height: 420,
          clipPath: "polygon(45% 0, 55% 0, 100% 100%, 0 100%)",
          background:
            "linear-gradient(to bottom, rgba(255,205,130,0.17), rgba(255,196,120,0.05) 55%, transparent 82%)",
          filter: "blur(4px)",
        }}
      />
      {/* pată caldă unde cade lumina */}
      <div
        className="absolute left-1/2 top-[360px] -translate-x-1/2 rounded-[50%]"
        style={{
          width: 420,
          height: 150,
          background:
            "radial-gradient(ellipse at center, rgba(255,200,120,0.12), transparent 68%)",
          filter: "blur(10px)",
        }}
      />
    </div>
  );
}

/* două aplice de perete (stânga/dreapta) care spală pereții cu lumină caldă */
function WallSconces() {
  return (
    <div className="lit-lamp pointer-events-none absolute inset-0 z-0" aria-hidden="true">
      {[
        { side: "left-[4%] sm:left-[7%]", x: 1 },
        { side: "right-[4%] sm:right-[7%]", x: -1 },
      ].map(({ side, x }) => (
        <div key={side} className={`absolute top-[24%] ${side}`}>
          {/* spălare verticală de lumină pe perete */}
          <div
            style={{
              width: 220,
              height: 420,
              transform: `translateX(${x * -40}px)`,
              background:
                "radial-gradient(ellipse 45% 50% at center, rgba(255,201,120,0.16), transparent 66%)",
              filter: "blur(12px)",
            }}
          />
          {/* corpul aplicei + bec cald */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <div
              className="h-12 w-1.5 rounded-full"
              style={{
                background:
                  "linear-gradient(to bottom, rgba(202,161,90,0.15), rgba(202,161,90,0.6), rgba(202,161,90,0.15))",
              }}
            />
            <div
              className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                background: "radial-gradient(circle, #ffe6b4, #ffc878 60%, #b88a3e)",
                boxShadow: "0 0 16px 5px rgba(255,200,120,0.6)",
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

/* postere/tablouri înrămate pe perete, luminate de o lampă de tablou */
function GalleryFrames() {
  return (
    <div className="lit-soft pointer-events-none absolute inset-0 z-0" aria-hidden="true">
      {[
        { pos: "left-[5%] top-[16%]", w: 96, h: 128, rot: -1.5 },
        { pos: "right-[6%] top-[26%] hidden md:block", w: 84, h: 110, rot: 1.5 },
      ].map(({ pos, w, h, rot }, i) => (
        <div key={i} className={`absolute ${pos}`} style={{ transform: `rotate(${rot}deg)` }}>
          {/* lumina de tablou care cade peste poster */}
          <div
            className="absolute left-1/2 -top-3 -translate-x-1/2 rounded-[50%]"
            style={{
              width: w * 2.1,
              height: h * 1.7,
              background:
                "radial-gradient(ellipse at top, rgba(255,206,135,0.18), transparent 62%)",
              filter: "blur(8px)",
            }}
          />
          {/* rama + posterul (siluetă subtilă de jucător) */}
          <div
            style={{
              width: w,
              height: h,
              borderRadius: 4,
              border: "1.5px solid rgba(201,162,75,0.4)",
              background:
                "linear-gradient(150deg, #14110c, #0c0a07 70%)",
              boxShadow: "0 10px 30px -8px rgba(0,0,0,0.7)",
              overflow: "hidden",
            }}
          >
            <svg viewBox="0 0 60 80" width="100%" height="100%" aria-hidden="true">
              <g fill="rgba(201,162,75,0.22)">
                <circle cx="22" cy="20" r="9" />
                <rect x="18" y="28" width="8" height="30" rx="4" />
                <rect
                  x="6"
                  y="40"
                  width="46"
                  height="3"
                  rx="1.5"
                  transform="rotate(-18 30 41)"
                />
              </g>
            </svg>
          </div>
        </div>
      ))}
    </div>
  );
}

/* o singură spălare caldă de sus — curat și rafinat (contact) */
function SoftWash() {
  return (
    <div className="lit-soft pointer-events-none absolute inset-0 z-0" aria-hidden="true">
      <div
        className="absolute left-1/2 -top-12 -translate-x-1/2 rounded-[50%]"
        style={{
          width: 620,
          height: 360,
          background:
            "radial-gradient(ellipse at top, rgba(255,206,140,0.14), rgba(255,200,130,0.04) 45%, transparent 66%)",
          filter: "blur(10px)",
        }}
      />
    </div>
  );
}
