"use client";

import Link from "next/link";
import Image from "next/image";
import { useLang } from "@/lib/LangContext";
import { translations } from "@/lib/i18n";

// TODO: înlocuiește cu paginile reale de social media ale clubului
const SOCIAL = [
  { label: "Facebook", href: "https://facebook.com/" },
  { label: "Instagram", href: "https://instagram.com/" },
  { label: "TikTok", href: "https://tiktok.com/" },
];

export default function Footer() {
  const { lang } = useLang();
  const tr = translations[lang].footer;

  return (
    <footer className="mt-auto border-t border-white/10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-6">
        <Link
          href="/"
          prefetch={false}
          onClick={(e) => {
            e.preventDefault();
            window.location.href = "/";
          }}
          className="flex items-center gap-2.5"
        >
          <span className="flex items-center justify-center rounded-lg bg-cream px-2 py-1.5 ring-1 ring-gold/40">
            <Image
              src="/logo-mark.png"
              alt="Billiard Hall"
              width={322}
              height={220}
              className="h-7 w-auto"
            />
          </span>
          <span className="font-display text-lg font-semibold tracking-wide">
            BILLIARD <span className="text-gold">HALL</span>
          </span>
        </Link>
        <div className="flex gap-6 text-sm text-muted">
          {SOCIAL.map(({ label, href }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-gold transition-colors"
            >
              {label}
            </a>
          ))}
        </div>
        <p className="text-sm text-muted">
          © {new Date().getFullYear()} {tr.copyright}
        </p>
      </div>
    </footer>
  );
}
