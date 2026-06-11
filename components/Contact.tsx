"use client";

import { useState } from "react";
import { useLang } from "@/lib/LangContext";
import { translations } from "@/lib/i18n";
import Stage from "./Stage";

// adresa reală — Google o geocodează, deci pin-ul cade exact pe adresă, iar
// butonul de direcții pornește navigația spre ea
const MAP_QUERY = "Calea Ieșilor 10, Chișinău, Moldova";
const MAP_EMBED = `https://www.google.com/maps?q=${encodeURIComponent(
  MAP_QUERY
)}&z=16&hl=ro&output=embed`;
const MAP_DIR = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
  MAP_QUERY
)}`;

// Formspree: creează un formular gratuit pe formspree.io și pune ID-ul tău aici
// (ex. "https://formspree.io/f/abcdwxyz"). Rezervările vin pe emailul contului.
const FORM_ENDPOINT = "https://formspree.io/f/YOUR_FORM_ID";

type Status = "idle" | "sending" | "sent" | "error";

export default function Contact() {
  const [status, setStatus] = useState<Status>("idle");
  const { lang } = useLang();
  const tr = translations[lang].contact;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus("sending");
    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        setStatus("sent");
        form.reset();
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  return (
    <Stage id="contact" variant="contact" light="wash">
      <div className="text-center mb-16">
        <p className="text-gold tracking-[0.3em] uppercase text-sm mb-4">
          {tr.label}
        </p>
        <h2 className="font-display text-3xl md:text-5xl">{tr.heading}</h2>
      </div>

      <div className="grid lg:grid-cols-2 gap-12">
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
          {status === "sent" ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <span className="text-4xl mb-4" aria-hidden="true">
                🎱
              </span>
              <h3 className="font-display text-2xl mb-2">{tr.sentHeading}</h3>
              <p className="text-muted">{tr.sentDesc}</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <input
                type="hidden"
                name="_subject"
                value="Rezervare nouă — Billiard Hall"
              />
              <Camp eticheta={tr.fieldName} id="nume">
                <input
                  id="nume"
                  name="nume"
                  type="text"
                  required
                  placeholder={tr.fieldNamePlaceholder}
                  className={inputCls}
                />
              </Camp>
              <Camp eticheta={tr.fieldPhone} id="telefon">
                <input
                  id="telefon"
                  name="telefon"
                  type="tel"
                  required
                  pattern="[0-9+ ]{9,15}"
                  placeholder="07xx xxx xxx"
                  className={inputCls}
                />
              </Camp>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Camp eticheta={tr.fieldDate} id="data">
                  <input
                    id="data"
                    name="data"
                    type="date"
                    required
                    className={inputCls}
                  />
                </Camp>
                <Camp eticheta={tr.fieldTime} id="ora">
                  <input
                    id="ora"
                    name="ora"
                    type="time"
                    required
                    min="12:00"
                    className={inputCls}
                  />
                </Camp>
              </div>
              <Camp eticheta={tr.fieldTables} id="mese">
                <select id="mese" name="mese" className={inputCls}>
                  {tr.tableOptions.map((opt, i) => (
                    <option key={i} value={i === 3 ? "4+" : String(i + 1)}>
                      {opt}
                    </option>
                  ))}
                </select>
              </Camp>
              {status === "error" && (
                <p className="text-sm text-red-400" role="alert">
                  {tr.errorMsg}
                </p>
              )}
              <button
                type="submit"
                disabled={status === "sending"}
                className="w-full rounded-full bg-gold py-3.5 font-medium text-background transition-colors hover:bg-gold-light disabled:cursor-not-allowed disabled:opacity-60"
              >
                {status === "sending" ? tr.sending : tr.submit}
              </button>
            </form>
          )}
        </div>

        <div className="space-y-8">
          <div>
            <h3 className="font-display text-2xl mb-4">{tr.schedule}</h3>
            <ul className="space-y-2 text-muted">
              {tr.scheduleRows.map((row, i) => (
                <li
                  key={i}
                  className={`flex justify-between pb-2 ${
                    i < tr.scheduleRows.length - 1 ? "border-b border-white/10" : ""
                  }`}
                >
                  <span>{row.day}</span>
                  <span className="text-cream">{row.hours}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-display text-2xl mb-4">{tr.findUs}</h3>
            <address className="not-italic text-muted space-y-2">
              <p>{tr.address}</p>
              <p>
                {tr.phoneLabel}{" "}
                <a
                  href="tel:+37322509499"
                  className="text-gold hover:text-gold-light"
                >
                  022 509 499
                </a>
              </p>
              <p>
                {tr.emailLabel}{" "}
                <a
                  href="mailto:rezervari@biliardroyal.ro"
                  className="text-gold hover:text-gold-light"
                >
                  rezervari@biliardroyal.ro
                </a>
              </p>
            </address>
          </div>
          <div className="space-y-3">
            <div className="overflow-hidden rounded-xl border border-white/10 aspect-[16/9]">
              <iframe
                title="Billiard Hall — Calea Ieșilor 10, Chișinău"
                src={MAP_EMBED}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
            <a
              href={MAP_DIR}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-medium text-gold hover:text-gold-light"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polygon points="3 11 22 2 13 21 11 13 3 11" />
              </svg>
              {tr.directions}
            </a>
          </div>
        </div>
      </div>
    </Stage>
  );
}

const inputCls =
  "w-full min-w-0 rounded-lg bg-white/[0.04] border border-gold/15 px-4 py-3 text-cream placeholder:text-muted/60 focus:border-gold focus:outline-none transition-colors [color-scheme:dark]";

function Camp({
  eticheta,
  id,
  children,
}: {
  eticheta: string;
  id: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm text-muted">
        {eticheta}
      </label>
      {children}
    </div>
  );
}
