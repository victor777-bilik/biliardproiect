"use client";

import { useState } from "react";

const links = [
  { href: "#despre", label: "Despre noi" },
  { href: "#preturi", label: "Prețuri" },
  { href: "#galerie", label: "Galerie" },
  { href: "#contact", label: "Contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-background/90 backdrop-blur border-b border-gold/20">
      <nav className="mx-auto max-w-6xl px-4 sm:px-6 h-20 flex items-center justify-between">
        <a href="#" className="flex items-center gap-3">
          <BilliardBallLogo />
          <span className="font-display text-xl tracking-wide">
            Club Biliard <span className="text-gold">Royal</span>
          </span>
        </a>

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
              Rezervă o masă
            </a>
          </li>
        </ul>

        <button
          type="button"
          aria-label={open ? "Închide meniul" : "Deschide meniul"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="md:hidden p-2 text-cream"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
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
              Rezervă o masă
            </a>
          </li>
        </ul>
      )}
    </header>
  );
}

function BilliardBallLogo() {
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
      <circle cx="18" cy="18" r="17" fill="#1f7a4d" stroke="#c9a24b" strokeWidth="1.5" />
      <circle cx="18" cy="18" r="8" fill="#f2efe6" />
      <text
        x="18"
        y="21.5"
        textAnchor="middle"
        fontSize="10"
        fontWeight="bold"
        fill="#0e1512"
      >
        8
      </text>
    </svg>
  );
}
