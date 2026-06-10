const tarife = [
  { interval: "Luni – Vineri, 12:00 – 18:00", pret: "30 lei / oră" },
  { interval: "Luni – Vineri, 18:00 – 02:00", pret: "40 lei / oră" },
  { interval: "Weekend & sărbători", pret: "45 lei / oră" },
  { interval: "Happy Hour (Luni – Joi, 12:00 – 16:00)", pret: "20 lei / oră" },
];

const abonamente = [
  {
    nume: "Membru",
    pret: "150 lei",
    perioada: "/ lună",
    beneficii: [
      "10 ore de joc incluse",
      "Reducere 15% la bar",
      "Prioritate la rezervări",
    ],
  },
  {
    nume: "Royal",
    pret: "300 lei",
    perioada: "/ lună",
    evidentiat: true,
    beneficii: [
      "Ore de joc nelimitate",
      "Reducere 25% la bar",
      "Înscriere gratuită la turnee",
      "Dulap personal pentru tac",
    ],
  },
  {
    nume: "Student",
    pret: "90 lei",
    perioada: "/ lună",
    beneficii: [
      "8 ore de joc incluse",
      "Valabil cu carnet de student",
      "Acces la liga amatori",
    ],
  },
];

export default function Preturi() {
  return (
    <section id="preturi">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-20 md:py-28">
        <div className="text-center mb-16">
          <p className="text-gold tracking-[0.3em] uppercase text-sm mb-4">
            Tarife
          </p>
          <h2 className="font-display text-3xl md:text-5xl">
            Prețuri corecte, joc pe măsură
          </h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-start">
          <div>
            <h3 className="font-display text-2xl mb-6">Închiriere masă</h3>
            <table className="w-full text-left">
              <tbody>
                {tarife.map((t) => (
                  <tr
                    key={t.interval}
                    className="border-b border-gold/10 last:border-0"
                  >
                    <td className="py-4 pr-4 text-muted">{t.interval}</td>
                    <td className="py-4 text-right font-medium text-gold whitespace-nowrap">
                      {t.pret}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-6 text-sm text-muted">
              Închiriere tac profesional: <span className="text-cream">10 lei</span> ·
              Lecție cu instructor: <span className="text-cream">80 lei / oră</span>
            </p>
          </div>

          <div>
            <h3 className="font-display text-2xl mb-6">Abonamente</h3>
            <div className="space-y-4">
              {abonamente.map((ab) => (
                <div
                  key={ab.nume}
                  className={`rounded-xl border p-6 ${
                    ab.evidentiat
                      ? "border-gold bg-surface-light"
                      : "border-gold/10 bg-surface"
                  }`}
                >
                  <div className="flex items-baseline justify-between mb-3">
                    <span className="font-display text-xl">
                      {ab.nume}
                      {ab.evidentiat && (
                        <span className="ml-3 rounded-full bg-gold px-3 py-1 text-xs font-sans font-medium text-background align-middle">
                          Popular
                        </span>
                      )}
                    </span>
                    <span>
                      <span className="text-2xl font-medium text-gold">
                        {ab.pret}
                      </span>
                      <span className="text-sm text-muted">{ab.perioada}</span>
                    </span>
                  </div>
                  <ul className="space-y-1.5 text-sm text-muted">
                    {ab.beneficii.map((b) => (
                      <li key={b} className="flex gap-2">
                        <span className="text-gold" aria-hidden="true">✦</span>
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
