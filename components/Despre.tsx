"use client";

import { useLang } from "@/lib/LangContext";
import { translations } from "@/lib/i18n";
import Stage from "./Stage";

const ICONS = ["🎱", "🥃", "🏆", "🎯"];

export default function Despre() {
  const { lang } = useLang();
  const tr = translations[lang].about;

  return (
    <Stage id="despre" variant="despre" light="sconces">
      <div className="text-center mb-16">
        <p className="text-gold tracking-[0.3em] uppercase text-sm mb-4">
          {tr.label}
        </p>
        <h2 className="font-display text-3xl md:text-5xl mb-6">{tr.heading}</h2>
        <p className="mx-auto max-w-3xl text-muted text-lg">{tr.description}</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {tr.cards.map((card, i) => (
          <div
            key={i}
            className="rounded-xl border border-white/10 bg-white/[0.03] p-6 transition-colors hover:border-gold/40"
          >
            <span className="text-3xl" aria-hidden="true">
              {ICONS[i]}
            </span>
            <h3 className="font-display text-xl mt-4 mb-2">{card.title}</h3>
            <p className="text-sm text-muted leading-relaxed">{card.desc}</p>
          </div>
        ))}
      </div>
    </Stage>
  );
}
