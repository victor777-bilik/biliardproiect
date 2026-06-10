"use client";

import { useState } from "react";

export default function Contact() {
  const [trimis, setTrimis] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setTrimis(true);
  }

  return (
    <section id="contact">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-20 md:py-28">
        <div className="text-center mb-16">
          <p className="text-gold tracking-[0.3em] uppercase text-sm mb-4">
            Contact & Rezervări
          </p>
          <h2 className="font-display text-3xl md:text-5xl">
            Masa ta te așteaptă
          </h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          <div className="rounded-xl bg-surface border border-gold/10 p-6 sm:p-8">
            {trimis ? (
              <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                <span className="text-4xl mb-4" aria-hidden="true">🎱</span>
                <h3 className="font-display text-2xl mb-2">
                  Rezervare trimisă!
                </h3>
                <p className="text-muted">
                  Te contactăm telefonic în cel mai scurt timp pentru
                  confirmare.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <Camp eticheta="Nume" id="nume">
                  <input
                    id="nume"
                    name="nume"
                    type="text"
                    required
                    placeholder="Numele tău"
                    className={inputCls}
                  />
                </Camp>
                <Camp eticheta="Telefon" id="telefon">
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
                <div className="grid grid-cols-2 gap-4">
                  <Camp eticheta="Data" id="data">
                    <input
                      id="data"
                      name="data"
                      type="date"
                      required
                      className={inputCls}
                    />
                  </Camp>
                  <Camp eticheta="Ora" id="ora">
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
                <Camp eticheta="Număr de mese" id="mese">
                  <select id="mese" name="mese" className={inputCls}>
                    <option value="1">1 masă</option>
                    <option value="2">2 mese</option>
                    <option value="3">3 mese</option>
                    <option value="4+">4 sau mai multe</option>
                  </select>
                </Camp>
                <button
                  type="submit"
                  className="w-full rounded-full bg-gold py-3.5 font-medium text-background hover:bg-gold-light transition-colors"
                >
                  Trimite rezervarea
                </button>
              </form>
            )}
          </div>

          <div className="space-y-8">
            <div>
              <h3 className="font-display text-2xl mb-4">Program</h3>
              <ul className="space-y-2 text-muted">
                <li className="flex justify-between border-b border-gold/10 pb-2">
                  <span>Luni – Joi</span>
                  <span className="text-cream">12:00 – 00:00</span>
                </li>
                <li className="flex justify-between border-b border-gold/10 pb-2">
                  <span>Vineri – Sâmbătă</span>
                  <span className="text-cream">12:00 – 02:00</span>
                </li>
                <li className="flex justify-between">
                  <span>Duminică</span>
                  <span className="text-cream">14:00 – 00:00</span>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-display text-2xl mb-4">Ne găsești la</h3>
              <address className="not-italic text-muted space-y-2">
                <p>Str. Tacului nr. 8, București</p>
                <p>
                  Telefon:{" "}
                  <a href="tel:+40700000000" className="text-gold hover:text-gold-light">
                    0700 000 000
                  </a>
                </p>
                <p>
                  Email:{" "}
                  <a href="mailto:rezervari@biliardroyal.ro" className="text-gold hover:text-gold-light">
                    rezervari@biliardroyal.ro
                  </a>
                </p>
              </address>
            </div>
            <div className="rounded-xl overflow-hidden border border-gold/10 aspect-[16/9] bg-surface-light flex items-center justify-center text-muted text-sm">
              {/* Înlocuiește cu <iframe> Google Maps embed al locației reale */}
              Hartă — adaugă embed-ul Google Maps aici
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const inputCls =
  "w-full rounded-lg bg-surface-light border border-gold/15 px-4 py-3 text-cream placeholder:text-muted/60 focus:border-gold focus:outline-none transition-colors [color-scheme:dark]";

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
