"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { prefersReducedMotion } from "@/lib/motion";

type ProgresRef = { current: number };
type ImpactRef = { current: number | null };

const R = 0.12; // raza unei bile
const APEX_X = 1.8; // vârful piramidei
const BILA_ALBA_X = -2.8;
// fețele interioare ale pernelor de cauciuc minus raza bilei
const LIM_X = 4.25;
const LIM_Z = 2.0;

// scroll controlează până când tacul lovește bila albă; după aceea rulează
// simularea fizică în timp real
const P_IMPACT = 0.62;

/*
 * Simulare fizică deterministă cu pas fix:
 *  - coliziuni elastice bilă-bilă (mase egale, restituție REST_B)
 *  - frecare de rulare liniară (DECEL)
 *  - ricoșeu din mante cu restituție REST_C
 *  - capturare în luze pe rază
 * Viteza inițială a bilei albe e hardcodată ca literal — cu pas fix și doar
 * operații IEEE (+,-,*,/ ,sqrt) traiectoria e identică în orice browser.
 * Rezultat verificat: bila 1 intră în luza laterală la ~1.85s, totul se
 * oprește la ~4s, bila albă rămâne pe masă.
 */
const PAS_FIX = 1 / 240;
const DECEL = 1.5;
const REST_B = 0.94;
const REST_C = 0.68;
const VX0 = 12.999766000702;
const VZ0 = -0.07799953200084239;

const LUZE = [
  { x: 4.26, z: 2.01, r: 0.24 },
  { x: 4.26, z: -2.01, r: 0.24 },
  { x: -4.26, z: 2.01, r: 0.24 },
  { x: -4.26, z: -2.01, r: 0.24 },
  { x: 0, z: 2.06, r: 0.22 },
  { x: 0, z: -2.06, r: 0.22 },
];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lin = (t: number) => t * t * (3 - 2 * t);
const faza = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

const CULORI = [
  "#f6f3ea", // bila albă
  "#f4c430", "#1d4fa1", "#c0392b", "#5e3a8e", "#e67e22", "#1e7a4f", "#7b2d26",
  "#161616", // 8
  "#f4c430", "#1d4fa1", "#c0392b", "#5e3a8e", "#e67e22", "#1e7a4f", "#7b2d26",
];

function texturaBila(nr: number): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  const culoare = CULORI[nr];
  const crem = "#f6f3ea";
  const dungata = nr >= 9;

  ctx.fillStyle = dungata || nr === 0 ? crem : culoare;
  ctx.fillRect(0, 0, 256, 128);
  if (dungata) {
    ctx.fillStyle = culoare;
    ctx.fillRect(0, 30, 256, 68);
  }
  if (nr > 0) {
    for (const cx of [64, 192]) {
      ctx.fillStyle = crem;
      ctx.beginPath();
      ctx.arc(cx, 64, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#15120c";
      ctx.font = "bold 24px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(nr), cx, 65);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// textură de postav: zgomot fin peste verde — dă aspect de stofă reală
function texturaPostav(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#186241";
  ctx.fillRect(0, 0, 256, 256);
  const img = ctx.getImageData(0, 0, 256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * 16;
    img.data[i] += n;
    img.data[i + 1] += n;
    img.data[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(7, 3.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// piramida de 15 bile, cu vârful spre bila albă
const piramida: [number, number][] = [];
for (let rand = 0; rand < 5; rand++) {
  for (let j = 0; j <= rand; j++) {
    piramida.push([APEX_X + rand * R * 1.74, (j - rand / 2) * R * 2.05]);
  }
}

// Indecșii pozițiilor în piramidă (rândurile 1..5 au 1,2,3,4,5 bile):
//   centru = mijlocul rândului 3 → bila 8; colțurile din spate = capetele
//   rândului 5. Doar NUMEROTAREA bilelor se schimbă, pozițiile rămân identice,
//   deci fizica spargerii e neatinsă.
const RACK_CENTRU = 4; // mijlocul rândului 3
const RACK_COLTURI = [10, 14] as const; // capetele rândului 5 (spate)

// Aranjare conformă regulilor oficiale de 8-Ball: bila 8 fix în centru, un colț
// din spate „solid" (1–7) și celălalt „dungat" (9–15), restul distribuit aleator.
function aranjeaza8Ball(): number[] {
  const amesteca = <T,>(a: T[]): T[] => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const solide = amesteca([1, 2, 3, 4, 5, 6, 7]);
  const dungate = amesteca([9, 10, 11, 12, 13, 14, 15]);
  const numere: number[] = new Array(15);
  numere[RACK_CENTRU] = 8;
  // care colț e solid și care dungat se alege aleator
  const [coltSolid, coltDungat] =
    Math.random() < 0.5 ? RACK_COLTURI : [RACK_COLTURI[1], RACK_COLTURI[0]];
  numere[coltSolid] = solide.pop()!;
  numere[coltDungat] = dungate.pop()!;
  const rest = amesteca([...solide, ...dungate]);
  for (let i = 0, k = 0; i < 15; i++) {
    if (numere[i] === undefined) numere[i] = rest[k++];
  }
  return numere;
}

// generat o singură dată la încărcare — fiecare reîncărcare dă un rack legal nou
const numerePiramida = aranjeaza8Ball();

type Pocketat = { t: number; ex: number; ez: number; px: number; pz: number } | null;

type StareSim = {
  x: Float64Array;
  z: Float64Array;
  vx: Float64Array;
  vz: Float64Array;
  poc: Pocketat[];
  timp: number;
  gata: boolean;
  // ultima poziție randată — pentru rotirea incrementală a bilelor
  lx: Float64Array;
  lz: Float64Array;
};

function stareInitiala(st: StareSim) {
  st.x[0] = BILA_ALBA_X;
  st.z[0] = 0;
  st.vx[0] = 0;
  st.vz[0] = 0;
  piramida.forEach(([rx, rz], i) => {
    st.x[i + 1] = rx;
    st.z[i + 1] = rz;
    st.vx[i + 1] = 0;
    st.vz[i + 1] = 0;
  });
  st.poc.fill(null);
  st.timp = 0;
  st.gata = false;
  st.lx.set(st.x);
  st.lz.set(st.z);
}

function creeazaStare(): StareSim {
  const n = 16;
  const st: StareSim = {
    x: new Float64Array(n),
    z: new Float64Array(n),
    vx: new Float64Array(n),
    vz: new Float64Array(n),
    poc: new Array(n).fill(null),
    timp: 0,
    gata: false,
    lx: new Float64Array(n),
    lz: new Float64Array(n),
  };
  stareInitiala(st);
  return st;
}

function pasFizica(st: StareSim, dt: number) {
  const n = 16;
  let miscare = false;

  // integrare + frecare de rulare
  for (let i = 0; i < n; i++) {
    if (st.poc[i]) continue;
    const sp = Math.sqrt(st.vx[i] * st.vx[i] + st.vz[i] * st.vz[i]);
    if (sp > 0) {
      const ns = Math.max(0, sp - DECEL * dt);
      const f = ns / sp;
      st.vx[i] *= f;
      st.vz[i] *= f;
      st.x[i] += st.vx[i] * dt;
      st.z[i] += st.vz[i] * dt;
      if (ns > 0) miscare = true;
    }
  }

  // coliziuni bilă-bilă: separare + impuls pe normală
  for (let i = 0; i < n; i++) {
    if (st.poc[i]) continue;
    for (let j = i + 1; j < n; j++) {
      if (st.poc[j]) continue;
      const dx = st.x[j] - st.x[i];
      const dz = st.z[j] - st.z[i];
      const d2 = dx * dx + dz * dz;
      if (d2 > 1e-12 && d2 < 4 * R * R) {
        const d = Math.sqrt(d2);
        const nx = dx / d;
        const nz = dz / d;
        const ov = (2 * R - d) / 2;
        st.x[i] -= nx * ov;
        st.z[i] -= nz * ov;
        st.x[j] += nx * ov;
        st.z[j] += nz * ov;
        const rel = (st.vx[i] - st.vx[j]) * nx + (st.vz[i] - st.vz[j]) * nz;
        if (rel > 0) {
          const imp = (rel * (1 + REST_B)) / 2;
          st.vx[i] -= imp * nx;
          st.vz[i] -= imp * nz;
          st.vx[j] += imp * nx;
          st.vz[j] += imp * nz;
          miscare = true;
        }
      }
    }
  }

  // capturare în luze
  for (let i = 0; i < n; i++) {
    if (st.poc[i]) continue;
    for (const lz of LUZE) {
      const dx = st.x[i] - lz.x;
      const dz = st.z[i] - lz.z;
      if (dx * dx + dz * dz < lz.r * lz.r) {
        st.poc[i] = { t: st.timp, ex: st.x[i], ez: st.z[i], px: lz.x, pz: lz.z };
        st.vx[i] = 0;
        st.vz[i] = 0;
        break;
      }
    }
  }

  // ricoșeu din mante
  for (let i = 0; i < n; i++) {
    if (st.poc[i]) continue;
    if (st.x[i] > LIM_X) {
      st.x[i] = 2 * LIM_X - st.x[i];
      st.vx[i] = -Math.abs(st.vx[i]) * REST_C;
    } else if (st.x[i] < -LIM_X) {
      st.x[i] = -2 * LIM_X - st.x[i];
      st.vx[i] = Math.abs(st.vx[i]) * REST_C;
    }
    if (st.z[i] > LIM_Z) {
      st.z[i] = 2 * LIM_Z - st.z[i];
      st.vz[i] = -Math.abs(st.vz[i]) * REST_C;
    } else if (st.z[i] < -LIM_Z) {
      st.z[i] = -2 * LIM_Z - st.z[i];
      st.vz[i] = Math.abs(st.vz[i]) * REST_C;
    }
  }

  if (!miscare) st.gata = true;
}

function Bile({ progresRef, impactRef }: { progresRef: ProgresRef; impactRef: ImpactRef }) {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const stare = useRef<StareSim | null>(null);
  const texturi = useMemo(
    () => Array.from({ length: 16 }, (_, i) => texturaBila(i)),
    []
  );
  const axa = useMemo(() => new THREE.Vector3(), []);
  const qTmp = useMemo(() => new THREE.Quaternion(), []);

  useFrame(() => {
    const st = stare.current ?? (stare.current = creeazaStare());
    const p = progresRef.current;

    if (p >= P_IMPACT) {
      if (impactRef.current === null) {
        // momentul loviturii: resetăm și dăm viteza inițială bilei albe
        impactRef.current = performance.now();
        stareInitiala(st);
        st.vx[0] = VX0;
        st.vz[0] = VZ0;
        for (const m of refs.current) {
          if (m) {
            m.quaternion.identity();
            m.visible = true;
          }
        }
      }
      const tinta = (performance.now() - impactRef.current) / 1000;
      if (st.gata) {
        st.timp = tinta;
      } else {
        let pasi = 0;
        while (st.timp + PAS_FIX <= tinta && pasi < 2400) {
          pasFizica(st, PAS_FIX);
          st.timp += PAS_FIX;
          pasi++;
        }
      }
    } else if (impactRef.current !== null) {
      // derulare înapoi: totul revine la poziția de start
      impactRef.current = null;
      stareInitiala(st);
      for (const m of refs.current) {
        if (m) {
          m.quaternion.identity();
          m.visible = true;
        }
      }
    }

    // scriem starea simulării în mesh-uri
    for (let i = 0; i < 16; i++) {
      const m = refs.current[i];
      if (!m) continue;

      const poc = st.poc[i];
      if (poc) {
        // cădere în luză: alunecă spre centru și coboară
        const e = clamp01((st.timp - poc.t) / 0.4);
        const spreCentru = Math.min(1, e * 1.5);
        m.position.set(
          poc.ex + (poc.px - poc.ex) * spreCentru,
          R - (R + 0.34) * e * e,
          poc.ez + (poc.pz - poc.ez) * spreCentru
        );
        m.visible = e < 1;
        continue;
      }

      const nx = st.x[i];
      const nz = st.z[i];
      const dx = nx - st.lx[i];
      const dz = nz - st.lz[i];
      const dl = Math.sqrt(dx * dx + dz * dz);
      if (dl > 1e-6) {
        // rulare: rotire incrementală în jurul axei perpendiculare pe direcție
        axa.set(dz / dl, 0, -dx / dl);
        qTmp.setFromAxisAngle(axa, dl / R);
        m.quaternion.premultiply(qTmp);
      }
      st.lx[i] = nx;
      st.lz[i] = nz;
      m.position.set(nx, R, nz);
    }
  });

  return (
    <group>
      {Array.from({ length: 16 }, (_, i) => {
        // mesh 0 = bila albă; mesh 1..15 = bilele din rack, numerotate legal
        const nr = i === 0 ? 0 : numerePiramida[i - 1];
        return (
          <mesh
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            castShadow
            position={
              i === 0
                ? [BILA_ALBA_X, R, 0]
                : [piramida[i - 1][0], R, piramida[i - 1][1]]
            }
          >
            <sphereGeometry args={[R, 32, 32]} />
            <meshPhysicalMaterial
              map={texturi[nr]}
              roughness={0.28}
              metalness={0}
              clearcoat={0.55}
              clearcoatRoughness={0.18}
            />
          </mesh>
        );
      })}
    </group>
  );
}

function Tac({ progresRef, impactRef }: { progresRef: ProgresRef; impactRef: ImpactRef }) {
  const grup = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const g = grup.current;
    if (!g) return;
    const p = progresRef.current;
    const balans = prefersReducedMotion() ? 0 : Math.sin(clock.elapsedTime * 1.2) * 0.03;
    const tras = lin(faza(p, 0.3, 0.55)); // tragere înapoi
    const impins = lin(faza(p, 0.55, 0.62)); // lovitura
    // retragere automată după impact
    const timpRetras =
      impactRef.current === null ? 0 : (performance.now() - impactRef.current) / 1000;
    const retras = clamp01(timpRetras / 0.55);
    const ofset =
      0.1 + balans * (1 - tras) + tras * 0.9 * (1 - impins) + retras * 1.6;
    g.position.set(BILA_ALBA_X - R - ofset, 0.14 + retras * 0.5, 0);
    g.visible = retras < 1;
    const op = 1 - retras;
    g.traverse((copil) => {
      const m = copil as THREE.Mesh;
      if (m.isMesh) (m.material as THREE.MeshStandardMaterial).opacity = op;
    });
  });

  return (
    <group ref={grup} rotation={[0, 0, -0.06]}>
      <mesh position={[-0.04, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.03, 0.026, 0.08, 16]} />
        <meshStandardMaterial color="#7ea8c4" transparent />
      </mesh>
      <mesh position={[-1.08, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.046, 0.03, 2, 16]} />
        <meshStandardMaterial color="#caa472" transparent />
      </mesh>
      <mesh position={[-3.08, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.056, 0.046, 2, 16]} />
        <meshStandardMaterial color="#33231a" transparent />
      </mesh>
    </group>
  );
}

export function Camera({ progresRef }: { progresRef: ProgresRef }) {
  useFrame(({ camera, clock, size }) => {
    const p = progresRef.current;
    const isMobile = size.width < 768;

    // Pe ecrane înguste (mobil) FOV crește proporțional ca masa să încapă în cadru
    // Referință: ≥1024px → FOV 38, 400px → FOV 68 (maxim)
    const scale = Math.max(1, Math.min(1.8, 1024 / Math.max(380, size.width)));
    const cam = camera as THREE.PerspectiveCamera;
    const fovTinta = Math.min(68, 38 * scale);
    if (Math.abs(cam.fov - fovTinta) > 0.1) {
      cam.fov = fovTinta;
      cam.updateProjectionMatrix();
    }

    const ySwing = prefersReducedMotion() ? 0 : Math.sin(clock.elapsedTime * 0.4) * 0.06;
    if (isMobile) {
      // Pe mobil camera rămâne fixă, dar retrasă pe aceeași axă de privire cu cât
      // ecranul e mai îngust — masa și toate cele 6 luze încap complet în cadru,
      // fără distorsiune și fără a schimba unghiul/compoziția (dolly pur înapoi).
      const fit = clamp01((620 - size.width) / (620 - 360)); // 0 la ≥620px → 1 la ≤360px
      const k = 1 + 0.22 * fit;
      camera.position.set(5.2 * k, 4 * k + ySwing, 7.4 * k);
    } else {
      const t = lin(faza(p, 0, 0.5));
      camera.position.set(
        5.2 * (1 - t),
        4 + 3 * t + ySwing,
        7.4 + 0.8 * t
      );
    }
    camera.lookAt(0, 0, 0);
  });
  return null;
}

/* ——— decor de club: fotolii, măsuță, suport de tacuri, jucători ——— */

function Fotoliu({ pozitie, rotatie }: { pozitie: [number, number, number]; rotatie: number }) {
  const piele = "#3d2418";
  const pieleDeschisa = "#4a2c1c";
  return (
    <group position={pozitie} rotation={[0, rotatie, 0]}>
      {/* corp / șezut */}
      <mesh position={[0, 0.52, 0.1]} castShadow>
        <boxGeometry args={[1.5, 0.65, 1.3]} />
        <meshStandardMaterial color={piele} roughness={0.42} />
      </mesh>
      <mesh position={[0, 0.93, 0.15]} castShadow>
        <boxGeometry args={[1.3, 0.18, 1.15]} />
        <meshStandardMaterial color={pieleDeschisa} roughness={0.5} />
      </mesh>
      {/* spătar */}
      <mesh position={[0, 1.25, -0.5]} rotation={[-0.1, 0, 0]} castShadow>
        <boxGeometry args={[1.5, 1.3, 0.32]} />
        <meshStandardMaterial color={piele} roughness={0.42} />
      </mesh>
      {/* brațe cu muchie rotunjită */}
      {([0.72, -0.72] as const).map((x) => (
        <group key={x}>
          <mesh position={[x, 0.78, 0.12]} castShadow>
            <boxGeometry args={[0.26, 0.5, 1.25]} />
            <meshStandardMaterial color={piele} roughness={0.42} />
          </mesh>
          <mesh position={[x, 1.03, 0.12]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.13, 0.13, 1.25, 12]} />
            <meshStandardMaterial color={piele} roughness={0.42} />
          </mesh>
        </group>
      ))}
      {/* picioare de lemn */}
      {([
        [0.6, 0.5], [-0.6, 0.5], [0.6, -0.45], [-0.6, -0.45],
      ] as const).map(([x, z]) => (
        <mesh key={`${x}:${z}`} position={[x, 0.1, z]}>
          <cylinderGeometry args={[0.05, 0.04, 0.2, 10]} />
          <meshStandardMaterial color="#1d130b" roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}

function MasutaCuPahar({ pozitie }: { pozitie: [number, number, number] }) {
  return (
    <group position={pozitie}>
      <mesh position={[0, 1.02, 0]} castShadow>
        <cylinderGeometry args={[0.5, 0.5, 0.06, 24]} />
        <meshStandardMaterial color="#d8d2c8" roughness={0.3} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.05, 0.06, 1, 12]} />
        <meshStandardMaterial color="#1d130b" roughness={0.5} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.3, 0.32, 0.05, 18]} />
        <meshStandardMaterial color="#1d130b" roughness={0.5} metalness={0.2} />
      </mesh>
      {/* pahar de whisky */}
      <mesh position={[0.18, 1.16, 0.08]}>
        <cylinderGeometry args={[0.085, 0.075, 0.22, 16]} />
        <meshStandardMaterial color="#cfd8dc" roughness={0.05} transparent opacity={0.28} />
      </mesh>
      <mesh position={[0.18, 1.11, 0.08]}>
        <cylinderGeometry args={[0.07, 0.065, 0.09, 16]} />
        <meshStandardMaterial color="#b06820" roughness={0.2} />
      </mesh>
    </group>
  );
}

function SuportTacuri({ pozitie, rotatie }: { pozitie: [number, number, number]; rotatie: number }) {
  const lemnRack = "#241710";
  return (
    <group position={pozitie} rotation={[0, rotatie, 0]}>
      <mesh position={[0, 0.06, 0]} castShadow>
        <boxGeometry args={[1.3, 0.12, 0.4]} />
        <meshStandardMaterial color={lemnRack} roughness={0.5} />
      </mesh>
      <mesh position={[0, 2.25, -0.1]}>
        <boxGeometry args={[1.3, 0.12, 0.2]} />
        <meshStandardMaterial color={lemnRack} roughness={0.5} />
      </mesh>
      {([0.6, -0.6] as const).map((x) => (
        <mesh key={x} position={[x, 1.15, -0.12]}>
          <boxGeometry args={[0.09, 2.3, 0.09]} />
          <meshStandardMaterial color={lemnRack} roughness={0.5} />
        </mesh>
      ))}
      {/* tacuri în suport */}
      {([-0.42, -0.14, 0.14, 0.42] as const).map((x, i) => (
        <group key={x} position={[x, 0, 0.02]} rotation={[0.02, 0, (i % 2 === 0 ? 1 : -1) * 0.015]}>
          <mesh position={[0, 0.5, 0]}>
            <cylinderGeometry args={[0.038, 0.042, 0.9, 10]} />
            <meshStandardMaterial color="#33231a" roughness={0.45} />
          </mesh>
          <mesh position={[0, 1.85, 0]}>
            <cylinderGeometry args={[0.02, 0.038, 1.8, 10]} />
            <meshStandardMaterial color="#a8814f" roughness={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/*
 * Sistem de construcție pe schelet: definim coordonatele articulațiilor
 * (umăr → cot → încheietură, șold → genunchi → gleznă) și întindem între ele
 * membre conice care se subțiază natural. Orientarea se calculează cu
 * quaternion — fără unghiuri ghicite, segmentele se ating exact în articulații.
 */
type V3 = [number, number, number];
const COSTUM = "#191310";

function Membru({
  a,
  b,
  r1,
  r2,
  culoare = COSTUM,
}: {
  a: V3;
  b: V3;
  r1: number;
  r2: number;
  culoare?: string;
}) {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va);
  const len = dir.length();
  const q = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.normalize()
  );
  const mijloc = va.add(vb).multiplyScalar(0.5);
  return (
    <mesh position={mijloc} quaternion={q} castShadow>
      <cylinderGeometry args={[r2, r1, len, 14]} />
      <meshStandardMaterial color={culoare} roughness={0.72} />
    </mesh>
  );
}

function Articulatie({ p, r, scale }: { p: V3; r: number; scale?: V3 }) {
  return (
    <mesh position={p} scale={scale ?? [1, 1, 1]} castShadow>
      <sphereGeometry args={[r, 14, 12]} />
      <meshStandardMaterial color={COSTUM} roughness={0.72} />
    </mesh>
  );
}

// profilul trunchiului (sacou): șolduri → talie → piept → umeri → gât
const PROFIL_TORS = [
  new THREE.Vector2(0.17, 0),
  new THREE.Vector2(0.24, 0.06),
  new THREE.Vector2(0.215, 0.38),
  new THREE.Vector2(0.27, 0.78),
  new THREE.Vector2(0.3, 1.02),
  new THREE.Vector2(0.22, 1.16),
  new THREE.Vector2(0.09, 1.21),
];

function Jucator({
  pozitie,
  rotatie,
  varianta,
}: {
  pozitie: [number, number, number];
  rotatie: number;
  varianta: "tac" | "brate";
}) {
  const tac = varianta === "tac";

  // articulațiile picioarelor — postură cu greutatea ușor mutată la poza cu tac
  const soldS: V3 = [-0.15, 1.55, 0];
  const soldD: V3 = [0.16, 1.55, 0];
  const genS: V3 = tac ? [-0.18, 0.85, 0.02] : [-0.17, 0.85, 0.01];
  const genD: V3 = tac ? [0.22, 0.85, -0.03] : [0.17, 0.85, 0.01];
  const glzS: V3 = tac ? [-0.19, 0.15, 0] : [-0.18, 0.15, 0];
  const glzD: V3 = tac ? [0.27, 0.15, -0.07] : [0.18, 0.15, 0];

  // articulațiile brațelor
  const umS: V3 = [-0.37, 2.54, 0];
  const umD: V3 = [0.37, 2.54, 0];
  const cotS: V3 = tac ? [-0.44, 2.04, 0.03] : [-0.43, 2.1, 0.12];
  const cotD: V3 = tac ? [0.52, 2.1, 0.08] : [0.44, 2.08, 0.14];
  const incS: V3 = tac ? [-0.42, 1.6, 0.13] : [0.16, 2.22, 0.28];
  const incD: V3 = tac ? [0.6, 2.0, 0.17] : [-0.14, 2.3, 0.27];

  return (
    <group position={pozitie} rotation={[-0.02, rotatie, 0]}>
      {/* pantofi */}
      <mesh
        position={[glzS[0], 0.05, glzS[2] + 0.08]}
        rotation={[0, 0.1, 0]}
        castShadow
      >
        <boxGeometry args={[0.16, 0.09, 0.42]} />
        <meshStandardMaterial color={COSTUM} roughness={0.45} />
      </mesh>
      <mesh
        position={[glzD[0], 0.05, glzD[2] + 0.07]}
        rotation={[0, tac ? -0.25 : -0.1, 0]}
        castShadow
      >
        <boxGeometry args={[0.16, 0.09, 0.42]} />
        <meshStandardMaterial color={COSTUM} roughness={0.45} />
      </mesh>

      {/* picioare: coapsă + genunchi + gambă */}
      <Membru a={soldS} b={genS} r1={0.14} r2={0.105} />
      <Membru a={soldD} b={genD} r1={0.14} r2={0.105} />
      <Articulatie p={genS} r={0.095} />
      <Articulatie p={genD} r={0.095} />
      <Membru a={genS} b={glzS} r1={0.1} r2={0.065} />
      <Membru a={genD} b={glzD} r1={0.1} r2={0.065} />

      {/* bazin */}
      <Articulatie p={[0, 1.58, 0]} r={0.26} scale={[1, 0.75, 0.8]} />

      {/* trunchi strunjit (sacou), aplatizat față-spate */}
      <mesh position={[0, 1.5, 0]} scale={[1, 1, 0.72]} castShadow>
        <latheGeometry args={[PROFIL_TORS, 20]} />
        <meshStandardMaterial color={COSTUM} roughness={0.72} />
      </mesh>

      {/* cămașă crem la piept — sugestia de costum */}
      <mesh position={[0, 2.42, 0.16]} scale={[0.42, 1, 0.35]}>
        <sphereGeometry args={[0.1, 12, 10]} />
        <meshStandardMaterial color="#e8e0cf" roughness={0.6} />
      </mesh>

      {/* umeri */}
      <Articulatie p={umS} r={0.115} />
      <Articulatie p={umD} r={0.115} />

      {/* gât + cap cu bărbie */}
      <Membru a={[0, 2.68, 0]} b={[0, 2.9, 0.02]} r1={0.09} r2={0.078} />
      <group position={[0, 3.08, 0.02]}>
        <mesh scale={[0.88, 1, 0.94]} castShadow>
          <sphereGeometry args={[0.195, 20, 18]} />
          <meshStandardMaterial color={COSTUM} roughness={0.72} />
        </mesh>
        <mesh position={[0, -0.13, 0.06]} castShadow>
          <sphereGeometry args={[0.11, 14, 12]} />
          <meshStandardMaterial color={COSTUM} roughness={0.72} />
        </mesh>
      </group>

      {/* brațe: braț + cot + antebraț + mână */}
      <Membru a={umS} b={cotS} r1={0.095} r2={0.08} />
      <Membru a={umD} b={cotD} r1={0.095} r2={0.08} />
      <Articulatie p={cotS} r={0.08} />
      <Articulatie p={cotD} r={0.08} />
      <Membru a={cotS} b={incS} r1={0.075} r2={0.06} />
      <Membru a={cotD} b={incD} r1={0.075} r2={0.06} />
      <Articulatie p={[incS[0], incS[1] - 0.04, incS[2] + 0.02]} r={0.075} scale={[0.8, 1.25, 0.9]} />
      <Articulatie p={[incD[0], incD[1] - 0.04, incD[2] + 0.02]} r={0.075} scale={[0.8, 1.25, 0.9]} />

      {/* tacul sprijinit de podea, doar la poza cu tac */}
      {tac && (
        <>
          <Membru
            a={[0.67, 0.02, 0.21]}
            b={[0.61, 1.05, 0.19]}
            r1={0.046}
            r2={0.038}
            culoare="#33231a"
          />
          <Membru
            a={[0.61, 1.05, 0.19]}
            b={[0.52, 2.95, 0.15]}
            r1={0.038}
            r2={0.019}
            culoare="#a8814f"
          />
        </>
      )}
    </group>
  );
}

function LampaPendanta({ pozitie }: { pozitie: [number, number, number] }) {
  return (
    <group position={pozitie}>
      <mesh position={[0, 2.85, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 1.3, 8]} />
        <meshStandardMaterial color="#6b5a33" metalness={0.7} roughness={0.4} />
      </mesh>
      <mesh position={[0, 2.1, 0]}>
        <coneGeometry args={[0.35, 0.32, 20, 1, true]} />
        <meshStandardMaterial color="#161009" roughness={0.4} metalness={0.3} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 2.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.16, 16]} />
        <meshStandardMaterial color="#ffe9b8" emissive="#ffd98a" emissiveIntensity={2} side={THREE.DoubleSide} />
      </mesh>
      <pointLight position={[0, 1.85, 0]} intensity={5} distance={7} color="#ffd98a" />
    </group>
  );
}

// pune false dacă siluetele jucătorilor nu sunt dorite în scenă
const ARATA_JUCATORI = true;

export function Decor() {
  const Y = -1.5; // nivelul podelei
  return (
    <group>
      {/* colț de relaxare, în spate-dreapta */}
      <mesh position={[4.9, Y + 0.012, -3.2]} receiveShadow>
        <cylinderGeometry args={[2.4, 2.4, 0.02, 32]} />
        <meshStandardMaterial color="#241a12" roughness={1} />
      </mesh>
      <Fotoliu pozitie={[5.8, Y, -2.2]} rotatie={-1.21} />
      <Fotoliu pozitie={[4.2, Y, -4.0]} rotatie={-0.81} />
      <MasutaCuPahar pozitie={[5.3, Y, -3.3]} />
      <LampaPendanta pozitie={[5.3, Y, -3.3]} />

      {/* suport de tacuri, în spate-stânga */}
      <SuportTacuri pozitie={[-5.6, Y, -2.6]} rotatie={0.5} />

      {/* jucători — siluete în fundal, parțial estompate de ceață */}
      {ARATA_JUCATORI && (
        <>
          <Jucator pozitie={[-2.9, Y, -3.9]} rotatie={0.69} varianta="tac" />
          <Jucator pozitie={[3.2, Y, -4.6]} rotatie={-0.6} varianta="brate" />
        </>
      )}
    </group>
  );
}

const diamanteLungi = [-3.375, -2.25, -1.125, 1.125, 2.25, 3.375];
const diamanteScurte = [-1.125, 0, 1.125];

function Masa() {
  const lemn = "#2b1d12";
  const lemnInchis = "#1d130b";
  const stofa = "#15593b";
  const postav = useMemo(() => texturaPostav(), []);

  return (
    <group>
      {/* postav */}
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[9, 0.2, 4.5]} />
        <meshStandardMaterial map={postav} roughness={0.92} metalness={0} />
      </mesh>

      {/* linia de cap și spoturile de joc */}
      <mesh position={[-2.25, 0.002, 0]}>
        <boxGeometry args={[0.008, 0.001, 3.85]} />
        <meshStandardMaterial color="#ffffff" roughness={1} opacity={0.22} transparent />
      </mesh>
      {([-2.25, 0, APEX_X] as const).map((x) => (
        <mesh key={`spot-${x}`} position={[x, 0.002, 0]}>
          <cylinderGeometry args={[0.026, 0.026, 0.001, 16]} />
          <meshStandardMaterial color="#ffffff" roughness={1} opacity={0.35} transparent />
        </mesh>
      ))}

      {/* perne de cauciuc îmbrăcate în stofă — segmentate, cu goluri la luze */}
      {([2.19, -2.19] as const).flatMap((z) =>
        ([2.165, -2.165] as const).map((x) => (
          <mesh key={`pl-${x}-${z}`} position={[x, 0.09, z]} castShadow>
            <boxGeometry args={[3.57, 0.16, 0.14]} />
            <meshStandardMaterial color={stofa} roughness={0.92} metalness={0} />
          </mesh>
        ))
      )}
      {([4.44, -4.44] as const).map((x) => (
        <mesh key={`ps-${x}`} position={[x, 0.09, 0]} castShadow>
          <boxGeometry args={[0.14, 0.16, 3.4]} />
          <meshStandardMaterial color={stofa} roughness={0.92} metalness={0} />
        </mesh>
      ))}

      {/* mante de lemn */}
      {([2.4, -2.4] as const).map((z) => (
        <mesh key={z} position={[0, 0.07, z]} castShadow receiveShadow>
          <boxGeometry args={[9.6, 0.26, 0.3]} />
          <meshStandardMaterial color={lemn} roughness={0.42} metalness={0.2} />
        </mesh>
      ))}
      {([4.65, -4.65] as const).map((x) => (
        <mesh key={x} position={[x, 0.07, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.3, 0.26, 5.1]} />
          <meshStandardMaterial color={lemn} roughness={0.42} metalness={0.2} />
        </mesh>
      ))}

      {/* diamante aurii pe mante */}
      {diamanteLungi.flatMap((x) =>
        ([2.4, -2.4] as const).map((z) => (
          <mesh key={`${x}:${z}`} position={[x, 0.21, z]}>
            <cylinderGeometry args={[0.035, 0.035, 0.014, 12]} />
            <meshStandardMaterial color="#c9a24b" metalness={0.85} roughness={0.25} />
          </mesh>
        ))
      )}
      {diamanteScurte.flatMap((z) =>
        ([4.65, -4.65] as const).map((x) => (
          <mesh key={`${x}:${z}`} position={[x, 0.21, z]}>
            <cylinderGeometry args={[0.035, 0.035, 0.014, 12]} />
            <meshStandardMaterial color="#c9a24b" metalness={0.85} roughness={0.25} />
          </mesh>
        ))
      )}

      {/* luze: gaură adâncă + inel de piele — aliniate cu simularea */}
      {LUZE.map(({ x, z, r }) => (
        <group key={`luza-${x}-${z}`}>
          <mesh position={[x, -0.105, z]}>
            <cylinderGeometry args={[r - 0.015, r - 0.015, 0.24, 28]} />
            <meshStandardMaterial color="#030303" roughness={1} />
          </mesh>
          <mesh position={[x, 0.02, z]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[r, 0.026, 10, 28]} />
            <meshStandardMaterial color="#190f08" roughness={0.6} metalness={0.05} />
          </mesh>
        </group>
      ))}

      {/* corp și picioare */}
      <mesh position={[0, -0.5, 0]} castShadow>
        <boxGeometry args={[9.5, 0.62, 5]} />
        <meshStandardMaterial color={lemnInchis} roughness={0.6} />
      </mesh>
      {([
        [3.9, 1.7], [3.9, -1.7], [-3.9, 1.7], [-3.9, -1.7],
      ] as const).map(([x, z]) => (
        <mesh key={`${x}:${z}`} position={[x, -1.16, z]} castShadow>
          <boxGeometry args={[0.4, 0.68, 0.4]} />
          <meshStandardMaterial color={lemnInchis} roughness={0.6} />
        </mesh>
      ))}

      {/* lampa suspendată — fără castShadow, altfel blochează spotul de deasupra */}
      <group position={[0, 3.05, 0]}>
        <mesh>
          <boxGeometry args={[4.4, 0.16, 1.05]} />
          <meshStandardMaterial color="#161009" roughness={0.4} metalness={0.3} />
        </mesh>
        <mesh position={[0, -0.085, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[4.2, 0.9]} />
          <meshStandardMaterial
            color="#ffe9b8"
            emissive="#ffd98a"
            emissiveIntensity={2.2}
            side={THREE.DoubleSide}
          />
        </mesh>
        {([1.7, -1.7] as const).map((x) => (
          <mesh key={x} position={[x, 1.6, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 3.1, 8]} />
            <meshStandardMaterial color="#6b5a33" metalness={0.7} roughness={0.4} />
          </mesh>
        ))}
      </group>

      {/* podea */}
      <mesh position={[0, -1.5, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#0b0f0d" roughness={1} />
      </mesh>
    </group>
  );
}

export default function Scena3D({ progresRef, impactRef }: { progresRef: ProgresRef; impactRef: ImpactRef }) {
  return (
    <div className="absolute inset-0">
      <Canvas
        shadows={{ type: THREE.PCFShadowMap }}
        dpr={[1, 2]}
        camera={{ fov: 38, position: [5.2, 4, 7.4] }}
        gl={{ failIfMajorPerformanceCaveat: false, powerPreference: "high-performance" }}
        onCreated={({ scene, gl }) => {
          scene.fog = new THREE.Fog("#0a0c0b", 13, 26);
          // shadow map mai mic pe mobil pentru a evita limitele GPU
          const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
          (gl.shadowMap as unknown as { mapSize: number }).mapSize = isMobile ? 1024 : 2048;
        }}
      >
        <color attach="background" args={["#0a0c0b"]} />
        <ambientLight intensity={0.55} />
        <spotLight
          position={[0, 6.2, 0]}
          angle={0.7}
          penumbra={0.6}
          intensity={190}
          color="#ffe9c4"
          castShadow
          shadow-mapSize={[2048, 2048]}
        />
        <pointLight position={[-6, 3, 5]} intensity={18} color="#c9a24b" />
        <Camera progresRef={progresRef} />
        <Masa />
        <Decor />
        <Bile progresRef={progresRef} impactRef={impactRef} />
        <Tac progresRef={progresRef} impactRef={impactRef} />
      </Canvas>
    </div>
  );
}
