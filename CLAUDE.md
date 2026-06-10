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
  Hero3D.tsx       # secțiunea hero cu animație scroll-driven (client component)
  Scena3D.tsx      # scena Three.js — masă, bile, tac, cameră (ssr: false)
  Despre.tsx       # secțiunea "Despre noi" cu carduri atuuri
  Preturi.tsx      # tarife orare + abonamente
  Galerie.tsx      # galerie cu placeholder-uri gradient (înlocuiește cu <Image>)
  Contact.tsx      # formular rezervare + program + adresă
  Footer.tsx       # footer cu linkuri social
next.config.ts     # allowedDevOrigins pentru acces de pe telefon în rețeaua locală
```

## Decizii arhitecturale importante

### Webpack în loc de Turbopack
Next.js 16 folosește Turbopack implicit, dar acesta produce un FATAL panic ("Next.js package not found") pe acest proiect. Toate scripturile folosesc `--webpack`. Nu schimba înapoi la Turbopack fără a testa mai întâi.

### Scena 3D — încărcare
`Scena3D` este încărcat cu `dynamic(() => import("./Scena3D"), { ssr: false })` din `Hero3D`. Three.js nu rulează pe server — SSR cauzează erori. Nu elimina `ssr: false`.

### Animația hero — scroll-driven
`Hero3D` calculează un progres `[0, 1]` din poziția de scroll față de secțiunea de 170vh. Progresul este transmis la `Scena3D` via `useRef` (nu state) pentru a nu declanșa re-render-uri. La `p = 0.62` tacul lovește bila albă; după aceea animația rulează pe timp real (nu scroll).

### Camera 3D — responsive
`Camera` din `Scena3D` ajustează dinamic FOV-ul bazat pe `size.width` din R3F:
- ≥ 1024px → FOV 38°
- ~768px → FOV ~51°
- ~390px → FOV 68° (maxim)

### Culori — token-uri CSS custom
Culorile sunt definite în `globals.css` ca variabile CSS și expuse în Tailwind prin `@theme inline`. Folosește `text-gold`, `bg-surface`, `text-muted` etc. Nu adăuga culori hardcodate.

### allowedDevOrigins
`next.config.ts` conține IP-ul de rețea locală (`192.168.100.135`) pentru a permite accesul de pe telefon în dev. Dacă IP-ul routerului se schimbă, actualizează această valoare și restartează serverul.

## Placeholdere de completat

- `Galerie.tsx` — înlocuiește `BilliardBallsDecor` SVG cu `<Image>` din `next/image` și poze reale din `/public/images/`
- `Contact.tsx` — înlocuiește comentariul hartă cu un `<iframe>` embed Google Maps real
- `Footer.tsx` — înlocuiește `href="#"` cu URL-urile reale de social media
- Formular de contact — conectează la un backend / serviciu email (ex. Resend, Formspree)
