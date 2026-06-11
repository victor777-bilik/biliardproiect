"use client";

import { useLang } from "@/lib/LangContext";
import { translations } from "@/lib/i18n";
import Stage from "./Stage";

const GRADIENTS = [
  "from-felt-dark to-background",
  "from-surface-light to-felt-dark",
  "from-background to-surface-light",
  "from-felt-dark to-surface",
  "from-surface to-felt-dark",
  "from-surface-light to-background",
];

export default function Galerie() {
  const { lang } = useLang();
  const tr = translations[lang].gallery;

  return (
    <Stage id="galerie" variant="galerie" light="frame">
      <div className="text-center mb-16">
        <p className="text-gold tracking-[0.3em] uppercase text-sm mb-4">
          {tr.label}
        </p>
        <h2 className="font-display text-3xl md:text-5xl">{tr.heading}</h2>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {tr.images.map((label, i) => (
          <figure
            key={i}
            className={`group relative aspect-[4/3] overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br ${GRADIENTS[i]}`}
          >
            <BilliardBallsDecor />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background/90 to-transparent px-5 pb-4 pt-10 font-display text-lg">
              {label}
            </figcaption>
          </figure>
        ))}
      </div>
    </Stage>
  );
}

function BilliardBallsDecor() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 200 150"
      className="absolute inset-0 h-full w-full opacity-20 transition-opacity group-hover:opacity-40"
    >
      <circle cx="80" cy="70" r="16" fill="#c9a24b" />
      <circle cx="112" cy="58" r="16" fill="#f2efe6" />
      <circle cx="104" cy="92" r="16" fill="#a33b3b" />
      <line
        x1="20"
        y1="130"
        x2="70"
        y2="85"
        stroke="#c9a24b"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
