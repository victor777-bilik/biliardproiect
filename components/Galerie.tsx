const imagini = [
  { eticheta: "Sala principală", gradient: "from-felt-dark to-background" },
  { eticheta: "Mese de turneu", gradient: "from-surface-light to-felt-dark" },
  { eticheta: "Lounge & Bar", gradient: "from-background to-surface-light" },
  { eticheta: "Turneul de joi", gradient: "from-felt-dark to-surface" },
  { eticheta: "Zona VIP", gradient: "from-surface to-felt-dark" },
  { eticheta: "Colecția de tacuri", gradient: "from-surface-light to-background" },
];

/*
 * Placeholder-e cu gradient — înlocuiește-le cu poze reale:
 * pune fișierele în /public/images și folosește <Image> din next/image.
 */
export default function Galerie() {
  return (
    <section id="galerie" className="bg-surface">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-20 md:py-28">
        <div className="text-center mb-16">
          <p className="text-gold tracking-[0.3em] uppercase text-sm mb-4">
            Galerie
          </p>
          <h2 className="font-display text-3xl md:text-5xl">
            O privire înăuntru
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {imagini.map((img) => (
            <figure
              key={img.eticheta}
              className={`group relative aspect-[4/3] overflow-hidden rounded-xl border border-gold/10 bg-gradient-to-br ${img.gradient}`}
            >
              <BilliardBallsDecor />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background/90 to-transparent px-5 pb-4 pt-10 font-display text-lg">
                {img.eticheta}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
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
      <line x1="20" y1="130" x2="70" y2="85" stroke="#c9a24b" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
