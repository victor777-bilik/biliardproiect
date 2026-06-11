"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useLang } from "@/lib/LangContext";
import { translations } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n";

const LANGS: { code: Lang; label: string }[] = [
  { code: "ro", label: "RO" },
  { code: "en", label: "EN" },
  { code: "ru", label: "RU" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { lang, setLang } = useLang();
  const tr = translations[lang].nav;

  const links = [
    { href: "#despre", label: tr.about },
    { href: "#preturi", label: tr.prices },
    { href: "#galerie", label: tr.gallery },
    { href: "#instructori", label: tr.instructors },
    { href: "#contact", label: tr.contact },
  ];

  return (
    <header className="sticky top-0 z-50 bg-background/90 backdrop-blur border-b border-gold/20">
      <nav className="mx-auto max-w-6xl px-4 sm:px-6 h-20 flex items-center justify-between">
        <Link
          href="/"
          prefetch={false}
          onClick={(e) => {
            // site de o singură pagină: click pe logo readuce totul la început.
            // reîncărcăm pagina (Link soft n-ar reseta scrollul / scena 3D)
            e.preventDefault();
            window.location.href = "/";
          }}
          className="flex items-center gap-2.5"
        >
          {/* emblema e desenată pe alb — o așezăm pe un badge crem cu inel auriu
              ca silueta neagră să se citească pe navbar-ul închis */}
          <span className="flex items-center justify-center rounded-lg bg-cream px-2 py-1.5 shadow-sm ring-1 ring-gold/40">
            <Image
              src="/logo-mark.png"
              alt="Billiard Hall"
              width={322}
              height={220}
              priority
              className="h-8 w-auto"
            />
          </span>
          <span className="font-display text-xl font-semibold tracking-wide leading-none">
            BILLIARD <span className="text-gold">HALL</span>
          </span>
        </Link>

        <ul className="hidden md:flex items-center gap-8 text-sm">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="text-cream/80 hover:text-gold transition-colors"
              >
                {link.label}
              </a>
            </li>
          ))}
          <li>
            <a
              href="#contact"
              className="rounded-full bg-gold px-5 py-2.5 font-medium text-background hover:bg-gold-light transition-colors"
            >
              {tr.reserve}
            </a>
          </li>
          <li>
            <LangSwitcher lang={lang} setLang={setLang} />
          </li>
        </ul>

        <div className="flex md:hidden items-center gap-3">
          <LangSwitcher lang={lang} setLang={setLang} />
          <button
            type="button"
            aria-label={open ? "Închide meniul" : "Deschide meniul"}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="p-2 text-cream"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              {open ? (
                <>
                  <line x1="5" y1="5" x2="19" y2="19" />
                  <line x1="19" y1="5" x2="5" y2="19" />
                </>
              ) : (
                <>
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </>
              )}
            </svg>
          </button>
        </div>
      </nav>

      {open && (
        <ul className="md:hidden border-t border-gold/20 bg-surface px-6 py-4 space-y-3">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                onClick={() => setOpen(false)}
                className="block py-2 text-cream/80 hover:text-gold transition-colors"
              >
                {link.label}
              </a>
            </li>
          ))}
          <li>
            <a
              href="#contact"
              onClick={() => setOpen(false)}
              className="block rounded-full bg-gold px-5 py-2.5 text-center font-medium text-background"
            >
              {tr.reserve}
            </a>
          </li>
        </ul>
      )}
    </header>
  );
}

function LangSwitcher({
  lang,
  setLang,
}: {
  lang: Lang;
  setLang: (l: Lang) => void;
}) {
  return (
    <div
      className="flex items-center gap-0.5 rounded-full border border-gold/20 px-1 py-0.5"
      role="group"
      aria-label="Selectează limba"
    >
      {LANGS.map((l, i) => (
        <span key={l.code} className="flex items-center">
          <button
            type="button"
            onClick={() => setLang(l.code)}
            className={`px-2 py-1 text-[11px] font-semibold tracking-widest uppercase transition-colors rounded-full ${
              lang === l.code
                ? "text-background bg-gold"
                : "text-muted hover:text-gold"
            }`}
          >
            {l.label}
          </button>
          {i < LANGS.length - 1 && (
            <span className="text-gold/20 text-xs select-none">·</span>
          )}
        </span>
      ))}
    </div>
  );
}

