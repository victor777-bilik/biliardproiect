"use client";

import { useEffect } from "react";

/*
 * Elemente 3D ambientale, legate de povestea vizuală a fiecărei secțiuni.
 * Implementate cu CSS/SVG (transform + opacity compozitate pe GPU) — fără un al
 * doilea context WebGL, ca să nu afecteze performanța. AmbientController setează
 * --px/--py pe :root din poziția cursorului; fiecare element se deplasează
 * proporțional cu adâncimea lui (--dx/--dy) → parallax subtil + senzație de spațiu.
 */

type CSS = React.CSSProperties & Record<string, string | number>;

// montat o singură dată (în page.tsx). Parallax doar pe pointer fin; respectă
// prefers-reduced-motion. Throttle prin requestAnimationFrame.
export function AmbientController() {
  useEffect(() => {
    const root = document.documentElement;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !window.matchMedia("(pointer: fine)").matches
    )
      return;

    let raf = 0;
    let px = 0;
    let py = 0;
    const apply = () => {
      raf = 0;
      root.style.setProperty("--px", px.toFixed(3));
      root.style.setProperty("--py", py.toFixed(3));
    };
    const onMove = (e: PointerEvent) => {
      px = (e.clientX / window.innerWidth - 0.5) * 2; // [-1, 1]
      py = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}

// ——— primitive ———

const BALL: Record<string, string> = {
  gold: "radial-gradient(circle at 33% 28%, #f7ecc8, #c9a24b 42%, #6e521f 100%)",
  cream: "radial-gradient(circle at 33% 28%, #ffffff, #e9e1d0 45%, #a99d83 100%)",
  felt: "radial-gradient(circle at 33% 28%, #4cbe86, #1f7a4d 46%, #0d3a25 100%)",
  dark: "radial-gradient(circle at 33% 28%, #4a4a4a, #161616 52%, #000 100%)",
  red: "radial-gradient(circle at 33% 28%, #e07a72, #a33b3b 45%, #4d1614 100%)",
};

const GLOW: Record<string, [string, string]> = {
  gold: ["rgba(255,224,160,0.20)", "rgba(255,224,160,0.06)"],
  warm: ["rgba(255,206,140,0.18)", "rgba(255,206,140,0.05)"],
  felt: ["rgba(54,176,114,0.16)", "rgba(54,176,114,0.05)"],
  cream: ["rgba(242,239,230,0.14)", "rgba(242,239,230,0.04)"],
};

function Ball({
  at,
  d,
  color,
  dx,
  dy,
  blur = 0,
  opacity = 0.24,
  dur = "13s",
  delay = "0s",
}: {
  at: string;
  d: number;
  color: keyof typeof BALL;
  dx: number;
  dy: number;
  blur?: number;
  opacity?: number;
  dur?: string;
  delay?: string;
}) {
  return (
    <div className={`amb amb-par ${at}`} style={{ "--dx": dx, "--dy": dy } as CSS}>
      <div className="amb-float" style={{ "--dur": dur, "--delay": delay } as CSS}>
        <div
          className="amb-ball"
          style={{
            width: d,
            height: d,
            background: BALL[color],
            filter: blur ? `blur(${blur}px)` : undefined,
            opacity,
          }}
        />
      </div>
    </div>
  );
}

function Glow({
  at,
  size,
  tint = "gold",
  dx = 0,
  dy = 0,
  dur = "9s",
  delay = "0s",
}: {
  at: string;
  size: number;
  tint?: keyof typeof GLOW;
  dx?: number;
  dy?: number;
  dur?: string;
  delay?: string;
}) {
  const [a, b] = GLOW[tint];
  return (
    <div className={`amb amb-par ${at}`} style={{ "--dx": dx, "--dy": dy } as CSS}>
      <div
        className="amb-glow"
        style={{
          width: size,
          height: size,
          background: `radial-gradient(circle, ${a} 0%, ${b} 40%, transparent 72%)`,
          "--dur": dur,
          "--delay": delay,
        } as CSS}
      />
    </div>
  );
}

function Particle({
  at,
  dx = 0,
  dy = 0,
  d = 3,
  dur = "5s",
  delay = "0s",
}: {
  at: string;
  dx?: number;
  dy?: number;
  d?: number;
  dur?: string;
  delay?: string;
}) {
  return (
    <div className={`amb amb-par ${at}`} style={{ "--dx": dx, "--dy": dy } as CSS}>
      <div
        className="amb-tw"
        style={{
          width: d,
          height: d,
          opacity: 0.4,
          background:
            "radial-gradient(circle, rgba(242,239,230,0.95), rgba(242,239,230,0) 70%)",
          "--dur": dur,
          "--delay": delay,
        } as CSS}
      />
    </div>
  );
}

// contur elegant de tac (sau dâră de lumină dacă tint="cream")
function Cue({
  at,
  len = 340,
  angle = -24,
  dx = 0,
  dy = 0,
  opacity = 0.2,
  tint = "gold",
}: {
  at: string;
  len?: number;
  angle?: number;
  dx?: number;
  dy?: number;
  opacity?: number;
  tint?: "gold" | "cream";
}) {
  const grad =
    tint === "cream"
      ? "linear-gradient(90deg, transparent, rgba(242,239,230,0.1) 14%, rgba(242,239,230,0.4) 55%, transparent 100%)"
      : "linear-gradient(90deg, transparent, rgba(201,162,75,0.15) 12%, rgba(230,191,110,0.55) 55%, rgba(201,162,75,0.1) 100%)";
  return (
    <div className={`amb amb-par ${at}`} style={{ "--dx": dx, "--dy": dy } as CSS}>
      <div className="amb-float" style={{ "--dur": "16s" } as CSS}>
        <div
          style={{
            width: len,
            height: 3,
            opacity,
            transform: `rotate(${angle}deg)`,
            background: grad,
            borderRadius: 3,
            boxShadow:
              tint === "cream"
                ? "0 0 9px rgba(242,239,230,0.2)"
                : "0 0 8px rgba(201,162,75,0.25)",
          }}
        />
      </div>
    </div>
  );
}

// fragment de piramidă de bile (contur), pentru secțiunile despre mese
function Rack({
  at,
  dx = 0,
  dy = 0,
  opacity = 0.3,
}: {
  at: string;
  dx?: number;
  dy?: number;
  opacity?: number;
}) {
  const circles: { cx: number; cy: number }[] = [];
  for (let i = 0; i < 4; i++) {
    for (let k = 0; k <= i; k++) {
      circles.push({ cx: 55 - i * 10 + k * 20, cy: 14 + i * 18 });
    }
  }
  return (
    <div className={`amb amb-par ${at}`} style={{ "--dx": dx, "--dy": dy } as CSS}>
      <div className="amb-float" style={{ "--dur": "19s" } as CSS}>
        <svg width="124" height="110" viewBox="0 0 110 96" style={{ opacity }} aria-hidden="true">
          <g fill="none" stroke="rgba(201,162,75,0.5)" strokeWidth="1.3">
            {circles.map((c, i) => (
              <circle key={i} cx={c.cx} cy={c.cy} r="9" />
            ))}
          </g>
        </svg>
      </div>
    </div>
  );
}

// ——— preset per secțiune: fiecare „capitol" al poveștii vizuale ———

type Variant = "despre" | "preturi" | "galerie" | "contact";

export default function Ambient({ variant }: { variant: Variant }) {
  return <div className="amb-layer" aria-hidden="true">{SCENES[variant]}</div>;
}

const SCENES: Record<Variant, React.ReactNode> = {
  // prezentare → elegant și ambiental: lumină caldă suspendată + bile plutind
  despre: (
    <>
      <Glow at="left-1/2 -translate-x-1/2 -top-24" size={540} tint="warm" dx={6} dy={4} dur="10s" />
      <Ball at="left-[6%] top-[20%] hidden sm:block" d={72} color="gold" dx={16} dy={10} opacity={0.2} blur={1} dur="14s" />
      <Ball at="right-[8%] top-[28%]" d={52} color="cream" dx={-12} dy={8} opacity={0.18} dur="12s" delay="-3s" />
      <Ball at="right-[15%] bottom-[14%] hidden md:block" d={92} color="felt" dx={-20} dy={-12} opacity={0.14} blur={2} dur="16s" delay="-6s" />
      <Ball at="left-[13%] bottom-[18%] hidden sm:block" d={40} color="dark" dx={10} dy={-8} opacity={0.2} dur="11s" />
      <Cue at="-left-10 top-[58%]" len={360} angle={-22} dx={8} dy={4} opacity={0.16} />
      <Particle at="left-[30%] top-[14%]" dx={20} dy={14} dur="4s" />
      <Particle at="right-[28%] top-[18%]" dx={-18} dy={10} dur="5.5s" delay="-2s" />
      <Particle at="left-[44%] bottom-[12%]" dx={14} dy={-12} dur="6s" delay="-3s" />
    </>
  ),

  // mese → construcția jocului: piramidă de bile, tacuri, postav verde
  preturi: (
    <>
      <Glow at="-right-16 -top-10" size={460} tint="gold" dx={-6} dy={4} dur="11s" />
      <Glow at="left-1/4 -bottom-20" size={440} tint="felt" dx={6} dy={-4} dur="12s" delay="-3s" />
      <Rack at="right-[7%] top-[16%] hidden md:block" dx={-14} dy={8} opacity={0.26} />
      <Cue at="-left-16 top-[26%]" len={420} angle={-16} dx={10} dy={5} opacity={0.18} />
      <Cue at="-right-10 bottom-[20%] hidden sm:block" len={300} angle={14} dx={-8} dy={-5} opacity={0.12} />
      <Ball at="left-[8%] bottom-[16%] hidden sm:block" d={64} color="gold" dx={14} dy={-10} opacity={0.18} dur="13s" />
      <Ball at="left-[22%] top-[22%] hidden md:block" d={36} color="red" dx={12} dy={8} opacity={0.18} dur="10s" delay="-4s" />
      <Particle at="right-[24%] bottom-[26%]" dx={-16} dy={-12} dur="5s" />
      <Particle at="left-[40%] top-[12%]" dx={18} dy={12} dur="6s" delay="-2s" />
    </>
  ),

  // experiență → lumini, reflexii, atmosferă: glow-uri calde, dâre, praf în lumină
  galerie: (
    <>
      <Glow at="left-[10%] -top-20" size={500} tint="warm" dx={6} dy={5} dur="9s" />
      <Glow at="right-[6%] top-[28%]" size={360} tint="gold" dx={-8} dy={6} dur="11s" delay="-3s" />
      <Glow at="left-[28%] -bottom-16" size={440} tint="cream" dx={5} dy={-4} dur="10s" delay="-5s" />
      <Cue at="-left-10 top-[42%]" len={400} angle={30} dx={8} dy={6} opacity={0.12} tint="cream" />
      <Ball at="right-[13%] bottom-[16%] hidden md:block" d={74} color="cream" dx={-16} dy={-10} opacity={0.14} blur={2} dur="15s" />
      <Ball at="left-[8%] top-[24%] hidden sm:block" d={46} color="gold" dx={14} dy={9} opacity={0.16} dur="12s" delay="-4s" />
      <Particle at="left-[20%] top-[18%]" dx={20} dy={14} dur="4.5s" />
      <Particle at="right-[26%] top-[22%]" dx={-18} dy={12} dur="5.5s" delay="-1.5s" />
      <Particle at="left-[46%] bottom-[16%]" dx={16} dy={-12} dur="6.5s" delay="-3s" />
      <Particle at="right-[38%] bottom-[28%]" dx={-14} dy={-10} dur="5s" delay="-2.5s" />
    </>
  ),

  // contact → curat și rafinat: o singură lumină caldă, câteva particule discrete
  contact: (
    <>
      <Glow at="left-1/2 -translate-x-1/2 -top-28" size={420} tint="gold" dx={4} dy={3} dur="12s" />
      <Ball at="right-[8%] top-[22%] hidden md:block" d={50} color="cream" dx={-10} dy={7} opacity={0.12} blur={1} dur="14s" />
      <Ball at="left-[7%] bottom-[18%] hidden md:block" d={40} color="gold" dx={10} dy={-8} opacity={0.12} dur="13s" delay="-3s" />
      <Particle at="left-[36%] top-[16%]" dx={14} dy={10} dur="6s" />
      <Particle at="right-[30%] bottom-[24%]" dx={-12} dy={-10} dur="7s" delay="-2s" />
    </>
  ),
};
