const atuuri = [
  {
    titlu: "Mese profesionale 9ft",
    descriere:
      "12 mese de turneu cu postav Simonis 860 și bile Aramith — același echipament pe care joacă profesioniștii.",
    icon: "🎱",
  },
  {
    titlu: "Lounge & Bar",
    descriere:
      "Cocktailuri semnătură, cafea de specialitate și o selecție de whisky-uri rare, servite direct la masă.",
    icon: "🥃",
  },
  {
    titlu: "Turnee săptămânale",
    descriere:
      "În fiecare joi seară: turneu open cu premii. Clasament lunar și ligă amatori pentru toate nivelurile.",
    icon: "🏆",
  },
  {
    titlu: "Instructor dedicat",
    descriere:
      "Lecții individuale sau de grup cu instructorul nostru — de la prima lovitură până la jocul de poziție avansat.",
    icon: "🎯",
  },
];

export default function Despre() {
  return (
    <section id="despre" className="bg-surface">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-20 md:py-28">
        <div className="text-center mb-16">
          <p className="text-gold tracking-[0.3em] uppercase text-sm mb-4">
            Despre noi
          </p>
          <h2 className="font-display text-3xl md:text-5xl mb-6">
            Mai mult decât un club
          </h2>
          <p className="mx-auto max-w-3xl text-muted text-lg">
            De peste un deceniu, Club Biliard Royal este locul unde pasionații
            de biliard se întâlnesc, concurează și se relaxează. Fie că vii
            pentru o partidă cu prietenii sau pentru turneul săptămânal, te
            așteaptă o atmosferă pe măsură.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {atuuri.map((atu) => (
            <div
              key={atu.titlu}
              className="rounded-xl bg-surface-light border border-gold/10 p-6 hover:border-gold/40 transition-colors"
            >
              <span className="text-3xl" aria-hidden="true">
                {atu.icon}
              </span>
              <h3 className="font-display text-xl mt-4 mb-2">{atu.titlu}</h3>
              <p className="text-sm text-muted leading-relaxed">
                {atu.descriere}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
