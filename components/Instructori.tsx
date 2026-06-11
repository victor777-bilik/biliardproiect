"use client";

import { useLang } from "@/lib/LangContext";
import { translations } from "@/lib/i18n";
import Stage from "./Stage";

export default function Instructori() {
  const { lang } = useLang();
  const tr = translations[lang].instructors;

  return (
    <Stage id="instructori" variant="despre" light="sconces">
      <div className="text-center mb-16">
        <p className="text-gold tracking-[0.3em] uppercase text-sm mb-4">
          {tr.label}
        </p>
        <h2 className="font-display text-3xl md:text-5xl mb-6">{tr.heading}</h2>
        <p className="mx-auto max-w-3xl text-muted text-lg">{tr.description}</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {tr.list.map((ins) => {
          const initiale = ins.name
            .split(" ")
            .map((w) => w[0])
            .slice(0, 2)
            .join("");
          return (
            <article
              key={ins.name}
              className="flex flex-col rounded-xl border border-white/10 bg-white/[0.03] p-6"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-surface-light to-felt-dark font-display text-lg text-gold ring-1 ring-gold/40">
                  {initiale}
                </div>
                <div>
                  <h3 className="font-display text-xl leading-tight">{ins.name}</h3>
                  <p className="text-sm text-gold">{ins.role}</p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-muted">{ins.bio}</p>

              <div className="mt-4">
                <p className="mb-2 text-xs uppercase tracking-widest text-muted">
                  {tr.helpsLabel}
                </p>
                <ul className="flex flex-wrap gap-2">
                  {ins.helps.map((h) => (
                    <li
                      key={h}
                      className="rounded-full border border-gold/20 bg-gold/[0.06] px-3 py-1 text-xs text-cream/90"
                    >
                      {h}
                    </li>
                  ))}
                </ul>
              </div>

              {/* chenar cu datele de contact */}
              <div className="mt-auto pt-5">
                <div className="rounded-lg border border-gold/25 bg-black/20 p-4">
                  <p className="mb-2.5 text-[11px] uppercase tracking-widest text-gold/80">
                    {tr.contactLabel}
                  </p>
                  <div className="space-y-2 text-sm">
                    <a
                      href={`tel:${ins.phone.replace(/\s/g, "")}`}
                      className="flex items-center gap-2.5 text-cream hover:text-gold transition-colors"
                    >
                      <PhoneIcon />
                      {ins.phone}
                    </a>
                    <a
                      href={`mailto:${ins.email}`}
                      className="flex items-center gap-2.5 break-all text-cream hover:text-gold transition-colors"
                    >
                      <MailIcon />
                      {ins.email}
                    </a>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </Stage>
  );
}

function PhoneIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0 text-gold"
      aria-hidden="true"
    >
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0 text-gold"
      aria-hidden="true"
    >
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-10 5L2 7" />
    </svg>
  );
}
