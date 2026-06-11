"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Camera, Decor } from "./Scena3D";
import { prefersReducedMotion } from "@/lib/motion";

type ProgresRef = { current: number };
type ImpactRef = { current: number | null };

/*
 * Piramidă rusească: 15 bile crem numerotate + bilă de joc vișinie,
 * bile mari (68mm) și luze abia mai late decât bila — marca jocului rusesc.
 * Postav albastru de turneu, lemn de stejar, plase la luze, lămpi verzi.
 */
const R = 0.135; // bile de piramidă — mai mari decât la pool
const APEX_X = 1.8;
const BILA_JOC_X = -2.8;
const BILA_JOC_Z = -0.2; // spargere ușor lateral, ca la piramida reală
const LIM_X = 4.37 - R;
const LIM_Z = 2.12 - R;

const P_IMPACT = 0.62;

// valori găsite cu scripts/tune-modes.mjs: bilele din colțurile piramidei
// cad în luzele de colț din spate — #15 la ~1.0s, #11 la ~1.25s — totul
// se oprește la ~3.25s, iar bila de joc rămâne pe masă
const PAS_FIX = 1 / 240;
const DECEL = 1.5;
const REST_B = 0.94;
const REST_C = 0.68;
const VX0 = 16.199688636997383;
const VZ0 = -0.1004393565156375;

// gura luzei ~1.15×R la colțuri (captură pe rază) — bila intră doar „pe ață"
const LUZE = [
  { x: 4.3, z: 2.05, r: 0.155 },
  { x: 4.3, z: -2.05, r: 0.155 },
  { x: -4.3, z: 2.05, r: 0.155 },
  { x: -4.3, z: -2.05, r: 0.155 },
  { x: 0, z: 2.1, r: 0.175 },
  { x: 0, z: -2.1, r: 0.175 },
];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lin = (t: number) => t * t * (3 - 2 * t);
const faza = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

// bile albe-crem cu număr mic încercuit — stil clasic de piramidă
function texturaBilaRu(nr: number): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#f2ead8";
  ctx.fillRect(0, 0, 256, 128);
  for (const cx of [64, 192]) {
    ctx.strokeStyle = "#b89b5a";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, 64, 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#2a2218";
    ctx.font = "bold 21px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(nr), cx, 65);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// postav albastru de turneu cu zgomot fin
function texturaPostavAlbastru(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#1a4a75";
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

const piramida: [number, number][] = [];
for (let rand = 0; rand < 5; rand++) {
  for (let j = 0; j <= rand; j++) {
    piramida.push([APEX_X + rand * R * 1.74, (j - rand / 2) * R * 2.05]);
  }
}

type Pocketat = { t: number; ex: number; ez: number; px: number; pz: number } | null;

type StareSim = {
  x: Float64Array;
  z: Float64Array;
  vx: Float64Array;
  vz: Float64Array;
  poc: Pocketat[];
  timp: number;
  gata: boolean;
  lx: Float64Array;
  lz: Float64Array;
};

function stareInitiala(st: StareSim) {
  st.x[0] = BILA_JOC_X;
  st.z[0] = BILA_JOC_Z;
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
  // bila 0 (de joc) e vișinie uniformă — fără textură
  const texturi = useMemo(
    () => Array.from({ length: 16 }, (_, i) => (i === 0 ? null : texturaBilaRu(i))),
    []
  );
  const axa = useMemo(() => new THREE.Vector3(), []);
  const qTmp = useMemo(() => new THREE.Quaternion(), []);

  useFrame(() => {
    const st = stare.current ?? (stare.current = creeazaStare());
    const p = progresRef.current;

    if (p >= P_IMPACT) {
      if (impactRef.current === null) {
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
      impactRef.current = null;
      stareInitiala(st);
      for (const m of refs.current) {
        if (m) {
          m.quaternion.identity();
          m.visible = true;
        }
      }
    }

    for (let i = 0; i < 16; i++) {
      const m = refs.current[i];
      if (!m) continue;

      const poc = st.poc[i];
      if (poc) {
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
      {Array.from({ length: 16 }, (_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          castShadow
          position={
            i === 0
              ? [BILA_JOC_X, R, BILA_JOC_Z]
              : [piramida[i - 1][0], R, piramida[i - 1][1]]
          }
        >
          <sphereGeometry args={[R, 32, 32]} />
          {i === 0 ? (
            <meshPhysicalMaterial
              color="#7d1e1e"
              roughness={0.26}
              metalness={0}
              clearcoat={0.6}
              clearcoatRoughness={0.16}
            />
          ) : (
            <meshPhysicalMaterial
              map={texturi[i]!}
              roughness={0.28}
              metalness={0}
              clearcoat={0.55}
              clearcoatRoughness={0.18}
            />
          )}
        </mesh>
      ))}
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
    const tras = lin(faza(p, 0.3, 0.55));
    const impins = lin(faza(p, 0.55, 0.62));
    const timpRetras =
      impactRef.current === null ? 0 : (performance.now() - impactRef.current) / 1000;
    const retras = clamp01(timpRetras / 0.55);
    const ofset =
      0.1 + balans * (1 - tras) + tras * 0.9 * (1 - impins) + retras * 1.6;
    g.position.set(BILA_JOC_X - R - ofset, 0.15 + retras * 0.5, BILA_JOC_Z);
    g.visible = retras < 1;
    const op = 1 - retras;
    g.traverse((copil) => {
      const m = copil as THREE.Mesh;
      if (m.isMesh) (m.material as THREE.MeshStandardMaterial).opacity = op;
    });
  });

  // tac rusesc — mai gros, lemn deschis de mesteacăn
  return (
    <group ref={grup} rotation={[0, 0, -0.06]}>
      <mesh position={[-0.04, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.034, 0.029, 0.08, 16]} />
        <meshStandardMaterial color="#7ea8c4" transparent />
      </mesh>
      <mesh position={[-1.08, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.052, 0.034, 2, 16]} />
        <meshStandardMaterial color="#b98e54" transparent />
      </mesh>
      <mesh position={[-3.08, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.062, 0.052, 2, 16]} />
        <meshStandardMaterial color="#26160c" transparent />
      </mesh>
    </group>
  );
}

// lampă pendantă cu abajur verde — clasică pentru sălile de piramidă
function LampaVerde({ x }: { x: number }) {
  return (
    <group position={[x, 2.6, 0]}>
      <mesh position={[0, 1.0, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 2.0, 8]} />
        <meshStandardMaterial color="#6b5a33" metalness={0.7} roughness={0.4} />
      </mesh>
      <mesh>
        <coneGeometry args={[0.42, 0.3, 20, 1, true]} />
        <meshStandardMaterial
          color="#0f4a2c"
          roughness={0.35}
          metalness={0.15}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, -0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.18, 16]} />
        <meshStandardMaterial
          color="#ffe9b8"
          emissive="#ffd98a"
          emissiveIntensity={2.2}
          side={THREE.DoubleSide}
        />
      </mesh>
      <pointLight position={[0, -0.25, 0]} intensity={6} distance={6.5} color="#ffd98a" />
    </group>
  );
}

const diamanteLungi = [-3.375, -2.25, -1.125, 1.125, 2.25, 3.375];
const diamanteScurte = [-1.125, 0, 1.125];

function Masa() {
  const lemn = "#5a3b1d"; // stejar auriu
  const lemnInchis = "#33200e";
  const stofa = "#163e63";
  const postav = useMemo(() => texturaPostavAlbastru(), []);

  return (
    <group>
      {/* postav albastru */}
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[9, 0.2, 4.5]} />
        <meshStandardMaterial map={postav} roughness={0.92} metalness={0} />
      </mesh>

      {/* linia de cap și spoturile */}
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

      {/* perne îmbrăcate în postav, cu nasuri rotunjite care converg spre
          luze și lasă guri abia mai late decât bila; capetele segmentelor
          urmează raza de captură din LUZE (nas lung ±4.092/±0.244, scurt ±1.842) */}
      {([2.19, -2.19] as const).flatMap((z) =>
        ([2.168, -2.168] as const).map((x) => (
          <mesh key={`pl-${x}-${z}`} position={[x, 0.09, z]} castShadow>
            <boxGeometry args={[3.848, 0.16, 0.14]} />
            <meshStandardMaterial color={stofa} roughness={0.92} metalness={0} />
          </mesh>
        ))
      )}
      {([4.44, -4.44] as const).map((x) => (
        <mesh key={`ps-${x}`} position={[x, 0.09, 0]} castShadow>
          <boxGeometry args={[0.14, 0.16, 3.684]} />
          <meshStandardMaterial color={stofa} roughness={0.92} metalness={0} />
        </mesh>
      ))}
      {([2.19, -2.19] as const).flatMap((z) =>
        ([0.244, 4.092, -0.244, -4.092] as const).map((x) => (
          <mesh key={`nl-${x}-${z}`} position={[x, 0.09, z]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 0.16, 12]} />
            <meshStandardMaterial color={stofa} roughness={0.92} metalness={0} />
          </mesh>
        ))
      )}
      {([4.44, -4.44] as const).flatMap((x) =>
        ([1.842, -1.842] as const).map((z) => (
          <mesh key={`ns-${x}-${z}`} position={[x, 0.09, z]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 0.16, 12]} />
            <meshStandardMaterial color={stofa} roughness={0.92} metalness={0} />
          </mesh>
        ))
      )}

      {/* mante de stejar */}
      {([2.4, -2.4] as const).map((z) => (
        <mesh key={z} position={[0, 0.07, z]} castShadow receiveShadow>
          <boxGeometry args={[9.6, 0.26, 0.3]} />
          <meshStandardMaterial color={lemn} roughness={0.4} metalness={0.15} />
        </mesh>
      ))}
      {([4.65, -4.65] as const).map((x) => (
        <mesh key={x} position={[x, 0.07, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.3, 0.26, 5.1]} />
          <meshStandardMaterial color={lemn} roughness={0.4} metalness={0.15} />
        </mesh>
      ))}

      {/* repere de sidef pe mante — argintii, nu aurii */}
      {diamanteLungi.flatMap((x) =>
        ([2.4, -2.4] as const).map((z) => (
          <mesh key={`${x}:${z}`} position={[x, 0.21, z]}>
            <cylinderGeometry args={[0.03, 0.03, 0.014, 12]} />
            <meshStandardMaterial color="#d9dee4" metalness={0.9} roughness={0.2} />
          </mesh>
        ))
      )}
      {diamanteScurte.flatMap((z) =>
        ([4.65, -4.65] as const).map((x) => (
          <mesh key={`${x}:${z}`} position={[x, 0.21, z]}>
            <cylinderGeometry args={[0.03, 0.03, 0.014, 12]} />
            <meshStandardMaterial color="#d9dee4" metalness={0.9} roughness={0.2} />
          </mesh>
        ))
      )}

      {/* luze de piramidă: puț îngust cât bila, buză de piele, inel de
          alamă și plasă atârnată sub masă — ca pe mesele de turneu */}
      {LUZE.map(({ x, z, r }) => {
        const rv = r - 0.007; // raza vizuală a gurii — bila R=0.135 abia încape
        return (
          <group key={`luza-${x}-${z}`}>
            <mesh position={[x, -0.225, z]}>
              <cylinderGeometry args={[rv - 0.006, rv - 0.006, 0.5, 24]} />
              <meshStandardMaterial color="#030303" roughness={1} />
            </mesh>
            <mesh position={[x, 0.018, z]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[rv, 0.017, 10, 26]} />
              <meshStandardMaterial color="#170f08" roughness={0.55} metalness={0.05} />
            </mesh>
            <mesh position={[x, -0.215, z]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[rv + 0.008, 0.011, 8, 26]} />
              <meshStandardMaterial color="#9a7d45" metalness={0.85} roughness={0.3} />
            </mesh>
            <mesh position={[x, -0.36, z]}>
              <cylinderGeometry args={[rv + 0.004, rv * 0.55, 0.29, 10, 4, true]} />
              <meshStandardMaterial
                color="#c9ba8f"
                wireframe
                transparent
                opacity={0.7}
                roughness={0.9}
              />
            </mesh>
            <mesh position={[x, -0.5, z]} rotation={[Math.PI, 0, 0]}>
              <sphereGeometry args={[rv * 0.55, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial
                color="#c9ba8f"
                wireframe
                transparent
                opacity={0.7}
                roughness={0.9}
              />
            </mesh>
          </group>
        );
      })}

      {/* corp retras față de mante, ca plasele luzelor să atârne la vedere */}
      <mesh position={[0, -0.5, 0]} castShadow>
        <boxGeometry args={[8.55, 0.62, 4.14]} />
        <meshStandardMaterial color={lemnInchis} roughness={0.55} />
      </mesh>
      {([
        [3.9, 1.7], [3.9, -1.7], [-3.9, 1.7], [-3.9, -1.7],
      ] as const).map(([x, z]) => (
        <mesh key={`${x}:${z}`} position={[x, -1.16, z]} castShadow>
          <cylinderGeometry args={[0.16, 0.22, 0.68, 14]} />
          <meshStandardMaterial color={lemnInchis} roughness={0.55} />
        </mesh>
      ))}

      {/* rând de lămpi verzi deasupra mesei */}
      <LampaVerde x={-2.4} />
      <LampaVerde x={0} />
      <LampaVerde x={2.4} />

      {/* podea */}
      <mesh position={[0, -1.5, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#0c0e11" roughness={1} />
      </mesh>
    </group>
  );
}

export default function Scena3DRuseasca({
  progresRef,
  impactRef,
}: {
  progresRef: ProgresRef;
  impactRef: ImpactRef;
}) {
  return (
    <div className="absolute inset-0">
      <Canvas
        shadows={{ type: THREE.PCFShadowMap }}
        dpr={[1, 2]}
        camera={{ fov: 38, position: [5.2, 4, 7.4] }}
        gl={{ failIfMajorPerformanceCaveat: false, powerPreference: "high-performance" }}
        onCreated={({ scene, gl }) => {
          scene.fog = new THREE.Fog("#0a0c0b", 13, 26);
          const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
          (gl.shadowMap as unknown as { mapSize: number }).mapSize = isMobile ? 1024 : 2048;
        }}
      >
        <color attach="background" args={["#0a0c0b"]} />
        <ambientLight intensity={0.5} />
        <spotLight
          position={[0, 6.2, 0]}
          angle={0.7}
          penumbra={0.6}
          intensity={180}
          color="#ffeccc"
          castShadow
          shadow-mapSize={[2048, 2048]}
        />
        <pointLight position={[-6, 3, 5]} intensity={14} color="#c9a24b" />
        <Camera progresRef={progresRef} />
        <Masa />
        <Decor />
        <Bile progresRef={progresRef} impactRef={impactRef} />
        <Tac progresRef={progresRef} impactRef={impactRef} />
      </Canvas>
    </div>
  );
}
