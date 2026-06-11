@AGENTS.md

# Club Biliard Royal — Website

Landing page premium pentru un club de biliard. Construit cu Next.js 16, React 19, TypeScript, Tailwind CSS v4 și o scenă 3D interactivă cu Three.js / React Three Fiber.

## Stack

- **Next.js 16.2.9** cu App Router — bundler: **webpack** (nu Turbopack, vezi mai jos)
- **React 19 / TypeScript**
- **Tailwind CSS v4** — configurare via `@theme inline` în `globals.css`, fără `tailwind.config.js`
- **Three.js 0.184 + @react-three/fiber 9.6** — scenă 3D client-side only

## Comenzi

```bash
npm run dev      # dev server webpack pe http://localhost:3000
npm run build    # build producție cu webpack
npm run start    # pornire server producție
```

## Structura proiectului

```
app/
  layout.tsx       # fonturi Google (Inter + Playfair Display), metadata
  page.tsx         # pagina principală — asamblează toate componentele
  globals.css      # variabile CSS custom + @theme inline pentru Tailwind v4
components/
  Navbar.tsx       # sticky navbar cu meniu hamburger mobil
  Hero3D.tsx       # hero scroll-driven + selector 3 moduri de joc (bile numerotate 1/2/3)
  Scena3D.tsx      # scena pool american (ssr: false); exportă Camera și Decor,
                   # refolosite de celelalte două scene
  Scena3DRuseasca.tsx  # piramidă rusească: postav albastru, 15 bile crem mari (R=0.135)
                       # + bilă de joc vișinie, luze cât bila (captură 0.155/0.175) cu
                       # plase atârnate, nasuri rotunjite la perne, lămpi cu abajur verde
  Scena3DSnooker.tsx   # snooker: 22 bile (15 roșii + 6 culori pe spoturi + alba, R=0.105),
                       # linie de baulk cu "D", mante fără diamante, baldachin lat
  Despre.tsx       # secțiunea "Despre noi" cu carduri atuuri
  Preturi.tsx      # tarife orare + abonamente
  Galerie.tsx      # galerie cu placeholder-uri gradient (înlocuiește cu <Image>)
  Instructori.tsx  # carduri instructori (avatar inițiale, rol, bio scurt, „te ajută
                   # cu" chips, chenar de contact). Persoanele = `instructors.list`
                   # din i18n (RO/EN/RU) — adaugă/editează acolo (în toate 3 limbile)
  Contact.tsx      # formular rezervare + program + adresă
  Footer.tsx       # footer cu linkuri social
  Ambient.tsx      # elemente 3D ambientale per secțiune (bile lucioase, lumini,
                   # tacuri, piramidă-contur, particule) cu parallax la cursor;
                   # CSS/SVG, fără WebGL. Exportă <Ambient variant> + AmbientController
  Stage.tsx        # învelișul secțiunilor: fundal negru + IntersectionObserver.
                   # Conținutul apare o dată (levitează), iar sursa de lumină se
                   # aprinde/se STINGE după vizibilitate. Fiecare secțiune are altă
                   # lumină (prop `light`): pendant / sconces / frame / wash
lib/
  i18n.ts          # traduceri RO/EN/RU pentru tot site-ul
  LangContext.tsx  # context limbă + persistență localStorage
next.config.ts     # allowedDevOrigins pentru acces de pe telefon în rețeaua locală
scripts/
  tune-break.mjs   # replică simularea fizică din Scena3D — caută VX0/VZ0 pentru spargere
  tune-modes.mjs   # același lucru pentru piramidă rusească și snooker (rulare:
                   # node scripts/tune-modes.mjs [ruseasca|snooker]); la rusească ținta
                   # e dublă (bilele 11+15 în colțurile din spate, caută și pe cueZ),
                   # la snooker primul contact trebuie să fie o bilă roșie
```

## Decizii arhitecturale importante

### Webpack în loc de Turbopack
Next.js 16 folosește Turbopack implicit, dar acesta produce un FATAL panic ("Next.js package not found") pe acest proiect. Toate scripturile folosesc `--webpack`. Nu schimba înapoi la Turbopack fără a testa mai întâi.

### Scena 3D — încărcare
`Scena3D` este încărcat cu `dynamic(() => import("./Scena3D"), { ssr: false })` din `Hero3D`. Three.js nu rulează pe server — SSR cauzează erori. Nu elimina `ssr: false`.

### Animația hero — scroll-driven + simulare fizică
`Hero3D` calculează un progres `[0, 1]` din poziția de scroll față de secțiunea de 230vh. Progresul brut este **netezit exponențial** (constanta K=4/s) într-o buclă rAF înainte de a fi transmis la `Scena3D` via `useRef` (nu state) — scroll-ul rapid devine astfel o secvență cinematică fluidă fără a bloca derularea paginii. Un indicator vertical subtil (dreapta, doar pe desktop) arată progresul; rombul de pe linie marchează punctul de spargere. La `p = 0.62` tacul lovește bila albă; după aceea rulează o **simulare fizică deterministă** în timp real (pas fix 1/240s): coliziuni elastice bilă-bilă, frecare de rulare, ricoșeu din mante, capturare în luze pe rază. Viteza inițială a bilei albe e hardcodată ca literal (`VX0`/`VZ0` în `Scena3D.tsx`) — rezultatul e identic în orice browser: bila 1 intră în luza laterală la ~1.85s, totul se oprește la ~4s. Dacă schimbi parametrii fizici, re-rulează `node scripts/tune-break.mjs` (replică exactă a simulării) ca să găsești un nou `VX0`/`VZ0` pentru care exact o bilă intră în luză și bila albă rămâne pe masă. Derularea înapoi sub `p = 0.62` resetează complet simularea.

### Cele 3 moduri de joc
`Hero3D` ține `useState<ModJoc>` ("american" | "ruseasca" | "snooker") și randează scena corespunzătoare; selectorul e un grup de 3 bile numerotate (rând sus-centru pe mobil, coloană stânga pe desktop), cu o pastilă-indiciu „Alege-ți jocul" (`tr.modesLabel`) deasupra și numele modului activ (`tr.modes[mod]`) dedesubt — vizibil pe ambele breakpoint-uri. La schimbarea modului `impactRef.current = null` este obligatoriu — altfel scena nouă pornește cu bile statice și simularea nu se mai declanșează. Fiecare scenă are propriile constante fizice (`R`, `LUZE`, `VX0`/`VZ0`) găsite cu `node scripts/tune-modes.mjs`: rusească = bilele din colțurile piramidei (11 și 15) cad în cele două luze de colț din spate la ~1.0s/~1.25s (spargere din `BILA_JOC_Z=-0.2`, luze abia mai late decât bila); snooker = roșia 15 la ~1.38s, cu constrângerea că primul contact al albei e o roșie (fără fault). Scenele noi importă `Camera` și `Decor` din `Scena3D.tsx` — nu duplica acele componente. La rusească geometria vizuală a gurilor (nasurile pernelor) e derivată din razele de captură — dacă schimbi `LUZE`, recalculează ambele.

### Camera 3D — responsive
`Camera` din `Scena3D` (importată și de scenele rusească + snooker) ajustează dinamic FOV-ul bazat pe `size.width` din R3F:
- ≥ 1024px → FOV 38°
- ~768px → FOV ~51°
- ~390px → FOV 68° (maxim — peste atât apare distorsiune de tip fisheye)

Pe mobil (width < 768px) FOV-ul e deja la maxim, deci încadrarea completă a mesei se obține printr-un **dolly pur înapoi**: camera e retrasă pe aceeași axă de privire (poziția × `k`, unde `k = 1 + 0.22·fit`, `fit` crește de la 0 la ≥620px până la 1 la ≤360px). Scalarea identică a celor 3 coordonate păstrează exact unghiul/compoziția (`lookAt(0,0,0)`), doar micșorează masa cât să încapă toate cele 6 luze fără tăiere. Cele trei mese au același gabarit exterior (mante 9.6 lățime), deci o singură ajustare le acoperă pe toate.

### Rack-ul american — reguli oficiale de 8-Ball
La modul american, `aranjeaza8Ball()` din `Scena3D.tsx` generează numerotarea legală a celor 15 bile (o singură dată la încărcare, deci fiecare reîncărcare dă un rack valid nou): bila **8 fix în centrul piramidei** (poziția `RACK_CENTRU=4`, mijlocul rândului 3), iar **colțurile din spate** (`RACK_COLTURI=[10,14]`, capetele rândului 5) primesc una „solid" (1–7) și una „dungată" (9–15), aleator care unde; restul bilelor sunt distribuite aleator. Se schimbă **doar numerotarea** (textura per mesh = `texturi[numerePiramida[i-1]]`) — pozițiile din `piramida` rămân identice, deci fizica spargerii (`VX0`/`VZ0`) e neatinsă.

### Scenă neagră continuă + aprindere la scroll
Tot site-ul e o singură scenă pe negru, în continuarea hero-ului: `--background` e near-black (`#0a0c0b`), secțiunile **nu** mai au fundal propriu (s-a scos `bg-surface`), iar panourile (carduri, formular) sunt transparente-glassy (`bg-white/[0.03]`, `border-white/10`; cardul highlight `bg-gold/[0.07]`) ca să „leviteze" pe negru. Toate secțiunile (Despre/Prețuri/Galerie/Contact) sunt înfășurate în `Stage` (`Stage.tsx`), care la `IntersectionObserver` (prag 0.22) adaugă `.is-lit`: o lampă suspendată de biliard se aprinde (fir → bec cald → con de lumină, cu mic flicker `@keyframes lamp-on`), stratul ambiental apare (`.amb-layer` opacity 0→1) și conținutul levitează în cadru (`.lit-rise`: translateY + opacity). Stilurile sunt în `globals.css`; se dezactivează la `prefers-reduced-motion` (conținut vizibil instant). Stage deține și wrapper-ul standard `mx-auto max-w-6xl px-4 sm:px-6 py-20 md:py-28` — secțiunile pasează doar conținutul ca `children`.

### Elemente 3D ambientale — poveste vizuală per secțiune
`Ambient.tsx` adaugă în spatele fiecărei secțiuni (Despre/Prețuri/Galerie/Contact) elemente subtile legate de conținut: bile lucioase (radial-gradient = aspect 3D), lumini suspendate, contururi de tac, fragment de piramidă de bile, particule. **Nu folosește WebGL** (hero-ul are deja un canvas R3F — al doilea context ar afecta performanța); totul e CSS/SVG cu `transform`/`opacity` compozitate pe GPU. Fiecare secțiune devine `relative isolate overflow-hidden`, layer-ul ambiental e `z-0` (`.amb-layer`), conținutul `relative z-10`.

Parallaxul: `AmbientController` (montat o singură dată în `page.tsx`) setează `--px`/`--py` pe `:root` din poziția cursorului (throttle rAF); fiecare element se deplasează cu `calc(var(--px) * var(--dx) * 1px)`, scalat de adâncimea lui (`--dx`/`--dy`). Plutirea/glow/twinkle sunt keyframes lente în `globals.css`. Se dezactivează la `prefers-reduced-motion` și parallaxul doar pe `pointer: fine` (nu pe touch). Presetul fiecărei secțiuni (`SCENES` în `Ambient.tsx`) e „capitolul" ei: Despre = lumină caldă + bile (ambiental), Prețuri = piramidă-contur + tacuri + postav (construcția jocului), Galerie = glow-uri + dâre + praf în lumină (atmosferă), Contact = minimal/rafinat. Elementele mari au `hidden sm/md:block` ca mobilul să rămână curat.

### Culori — token-uri CSS custom
Culorile sunt definite în `globals.css` ca variabile CSS și expuse în Tailwind prin `@theme inline`. Folosește `text-gold`, `bg-surface`, `text-muted` etc. Nu adăuga culori hardcodate.

### allowedDevOrigins
`next.config.ts` conține IP-ul de rețea locală (`192.168.100.135`) pentru a permite accesul de pe telefon în dev. Dacă IP-ul routerului se schimbă, actualizează această valoare și restartează serverul.

## Placeholdere de completat

- `Galerie.tsx` — înlocuiește `BilliardBallsDecor` SVG cu `<Image>` din `next/image` și poze reale din `/public/images/`
- ~~`Contact.tsx` — hartă~~ ✅ folosește embed Google Maps (`output=embed`) care geocodează adresa reală „Calea Ieșilor 10, Chișinău" (`MAP_QUERY` în `Contact.tsx`); butonul „Arată direcția" pornește navigația. Logo-ul (Navbar + Footer) face reload complet la `/`.
- `Footer.tsx` — înlocuiește `href="#"` cu URL-urile reale de social media
- Formular de contact — conectat la **Formspree** (fetch AJAX, fără backend). Pune ID-ul real în `FORM_ENDPOINT` din `Contact.tsx` (acum `YOUR_FORM_ID`). Stări: idle/sending/sent/error (`tr.sending`/`tr.errorMsg`). Câmp ascuns `_subject` pentru subiectul emailului.
