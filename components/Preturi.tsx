"use client";

import { useLang } from "@/lib/LangContext";
import { translations } from "@/lib/i18n";
import Stage from "./Stage";

export default function Preturi() {
  const { lang } = useLang();
  const tr = translations[lang].prices;

  return (
    <Stage id="preturi" variant="preturi" light="pendant">
      <div className="text-center mb-16">
        <p className="text-gold tracking-[0.3em] uppercase text-sm mb-4">
          {tr.label}
        </p>
        <h2 className="font-display text-3xl md:text-5xl">{tr.heading}</h2>
      </div>

      <div className="grid lg:grid-cols-2 gap-12 items-start">
        <div>
          <h3 className="font-display text-2xl mb-6">{tr.tableRent}</h3>
          <table className="w-full text-left">
            <tbody>
              {tr.tarife.map((t) => (
                <tr
                  key={t.interval}
                  className="border-b border-white/10 last:border-0"
                >
                  <td className="py-4 pr-4 text-muted">{t.interval}</td>
                  <td className="py-4 text-right font-medium text-gold whitespace-nowrap">
                    {t.pret}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-6 text-sm text-muted">{tr.extras}</p>
        </div>

        <div>
          <h3 className="font-display text-2xl mb-6">{tr.subscriptions}</h3>
          <div className="space-y-4">
            {tr.abonamente.map((ab) => (
              <div
                key={ab.name}
                className={`rounded-xl border p-6 backdrop-blur-[1px] ${
                  ab.highlighted
                    ? "border-gold/60 bg-gold/[0.07]"
                    : "border-white/10 bg-white/[0.03]"
                }`}
              >
                <div className="flex items-baseline justify-between mb-3">
                  <span className="font-display text-xl">
                    {ab.name}
                    {ab.highlighted && (
                      <span className="ml-3 rounded-full bg-gold px-3 py-1 text-xs font-sans font-medium text-background align-middle">
                        {tr.popular}
                      </span>
                    )}
                  </span>
                  <span>
                    <span className="text-2xl font-medium text-gold">
                      {ab.price}
                    </span>
                    <span className="text-sm text-muted">{ab.period}</span>
                  </span>
                </div>
                <ul className="space-y-1.5 text-sm text-muted">
                  {ab.benefits.map((b) => (
                    <li key={b} className="flex gap-2">
                      <span className="text-gold" aria-hidden="true">
                        ✦
                      </span>
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Stage>
  );
}
