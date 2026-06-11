"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Camera, Decor } from "./Scena3D";
import { prefersReducedMotion } from "@/lib/motion";

type ProgresRef = { current: number };
type ImpactRef = { current: number | null };

/*
 * Snooker: 15 bile roșii în piramidă + 6 culori pe spoturile lor
 * (galben, verde, maro pe linia de baulk; albastru la centru; roz în fața
 * piramidei; negru în spate) + bila albă care sparge din "D".
 * Bile mai mici (52mm), postav verde viu, fără diamante pe mante.
 */
const R = 0.105;
const APEX_X = 1.8;
const CUE_X = -2.55; // bila albă pleacă din "D", lateral față de maro
const CUE_Z = 0.42;
const LIM_X = 4.37 - R;
const LIM_Z = 2.12 - R;

const P_IMPACT = 0.62;

// valori găsite cu scripts/tune-modes.mjs: primul contact e o roșie (fără
// fault), roșia 15 intră în luză la ~1.38s, totul se oprește la ~3.9s
const PAS_FIX = 1 / 240;
const DECEL = 1.5;
const REST_B = 0.94;
const REST_C = 0.68;
const VX0 = 13.999996097755757;
const VZ0 = 0.010452885898057405;

const N = 22;

const LUZE = [
  { x: 4.26, z: 2.01, r: 0.2 },
  { x: 4.26, z: -2.01, r: 0.2 },
  { x: -4.26, z: 2.01, r: 0.2 },
  { x: -4.26, z: -2.01, r: 0.2 },
  { x: 0, z: 2.06, r: 0.18 },
  { x: 0, z: -2.06, r: 0.18 },
];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lin = (t: number) => t * t * (3 - 2 * t);
const faza = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

// pozițiile bilelor 1..21: 15 roșii în piramidă, apoi culorile pe spoturi
const ASEZARE: [number, number][] = [];
for (let rand = 0; rand < 5; rand++) {
  for (let j = 0; j <= rand; j++) {
    ASEZARE.push([APEX_X + rand * R * 1.74, (j - rand / 2) * R * 2.05]);
  }
}
const SPOT_GALBEN: [number, number] = [-2.25, -0.73];
const SPOT_VERDE: [number, number] = [-2.25, 0.73];
const SPOT_MARO: [number, number] = [-2.25, 0];
const SPOT_ALBASTRU: [number, number] = [0, 0];
const SPOT_ROZ: [number, number] = [1.5, 0];
const SPOT_NEGRU: [number, number] = [3.05, 0];
ASEZARE.push(SPOT_GALBEN, SPOT_VERDE, SPOT_MARO, SPOT_ALBASTRU, SPOT_ROZ, SPOT_NEGRU);

// 0 = alba; 1..15 roșii; 16..21 culorile
const CULORI = [
  "#f6f3ea",
  ...Array.from({ length: 15 }, () => "#a31621"),
  "#e3b71e", // galben
  "#1c6b3a", // verde
  "#6b3a1c", // maro
  "#1d3f8f", // albastru
  "#e896a8", // roz
  "#141414", // negru
];

function texturaPostavVerde(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#1d7a40";
  ctx.fillRect(0, 0, 256, 256);
  const img = ctx.getImageData(0, 0, 256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * 14;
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
  st.x[0] = CUE_X;
  st.z[0] = CUE_Z;
  st.vx[0] = 0;
  st.vz[0] = 0;
  ASEZARE.forEach(([rx, rz], i) => {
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
  const st: StareSim = {
    x: new Float64Array(N),
    z: new Float64Array(N),
    vx: new Float64Array(N),
    vz: new Float64Array(N),
    poc: new Array(N).fill(null),
    timp: 0,
    gata: false,
    lx: new Float64Array(N),
    lz: new Float64Array(N),
  };
  stareInitiala(st);
  return st;
}

function pasFizica(st: StareSim, dt: number) {
  let miscare = false;

  for (let i = 0; i < N; i++) {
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

  for (let i = 0; i < N; i++) {
    if (st.poc[i]) continue;
    for (let j = i + 1; j < N; j++) {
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

  for (let i = 0; i < N; i++) {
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

  for (let i = 0; i < N; i++) {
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
          if (m) m.visible = true;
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
        if (m) m.visible = true;
      }
    }

    for (let i = 0; i < N; i++) {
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

      m.position.set(st.x[i], R, st.z[i]);
    }
  });

  return (
    <group>
      {Array.from({ length: N }, (_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          castShadow
          position={
            i === 0 ? [CUE_X, R, CUE_Z] : [ASEZARE[i - 1][0], R, ASEZARE[i - 1][1]]
          }
        >
          <sphereGeometry args={[R, 28, 28]} />
          <meshPhysicalMaterial
            color={CULORI[i]}
            roughness={0.22}
            metalness={0}
            clearcoat={0.65}
            clearcoatRoughness={0.14}
          />
        </mesh>
      ))}
    </group>
  );
}

// direcția loviturii — tacul stă aliniat cu viteza inițială
const ANG = Math.atan2(VZ0, VX0);
const DIRX = Math.cos(ANG);
const DIRZ = Math.sin(ANG);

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
    g.position.set(
      CUE_X - DIRX * (R + ofset),
      0.13 + retras * 0.5,
      CUE_Z - DIRZ * (R + ofset)
    );
    g.visible = retras < 1;
    const op = 1 - retras;
    g.traverse((copil) => {
      const m = copil as THREE.Mesh;
      if (m.isMesh) (m.material as THREE.MeshStandardMaterial).opacity = op;
    });
  });

  // tac de snooker — subțire, frasin deschis cu inel de alamă
  return (
    <group ref={grup} rotation={[0, -ANG, -0.055]}>
      <mesh position={[-0.035, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.024, 0.021, 0.07, 16]} />
        <meshStandardMaterial color="#7ea8c4" transparent />
      </mesh>
      <mesh position={[-0.085, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.025, 0.024, 0.03, 16]} />
        <meshStandardMaterial color="#c8a44e" metalness={0.8} roughness={0.3} transparent />
      </mesh>
      <mesh position={[-1.05, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.038, 0.025, 1.9, 16]} />
        <meshStandardMaterial color="#d9b98a" transparent />
      </mesh>
      <mesh position={[-2.95, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.048, 0.038, 1.9, 16]} />
        <meshStandardMaterial color="#1f140c" transparent />
      </mesh>
    </group>
  );
}

function Masa() {
  const lemn = "#2a130b"; // mahon închis
  const lemnInchis = "#190b06";
  const stofa = "#196636";
  const postav = useMemo(() => texturaPostavVerde(), []);

  return (
    <group>
      {/* postav verde viu */}
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[9, 0.2, 4.5]} />
        <meshStandardMaterial map={postav} roughness={0.9} metalness={0} />
      </mesh>

      {/* linia de baulk cu semicercul "D" */}
      <mesh position={[-2.25, 0.002, 0]}>
        <boxGeometry args={[0.008, 0.001, 3.85]} />
        <meshStandardMaterial color="#ffffff" roughness={1} opacity={0.28} transparent />
      </mesh>
      <mesh position={[-2.25, 0.002, 0]} rotation={[Math.PI / 2, 0, Math.PI / 2]}>
        <torusGeometry args={[0.55, 0.005, 6, 40, Math.PI]} />
        <meshStandardMaterial color="#ffffff" roughness={1} opacity={0.28} transparent />
      </mesh>

      {/* spoturile culorilor */}
      {([SPOT_GALBEN, SPOT_VERDE, SPOT_MARO, SPOT_ALBASTRU, SPOT_ROZ, SPOT_NEGRU] as const).map(
        ([x, z]) => (
          <mesh key={`spot-${x}-${z}`} position={[x, 0.002, z]}>
            <cylinderGeometry args={[0.022, 0.022, 0.001, 16]} />
            <meshStandardMaterial color="#ffffff" roughness={1} opacity={0.4} transparent />
          </mesh>
        )
      )}

      {/* perne îmbrăcate în postav verde */}
      {([2.19, -2.19] as const).flatMap((z) =>
        ([2.165, -2.165] as const).map((x) => (
          <mesh key={`pl-${x}-${z}`} position={[x, 0.09, z]} castShadow>
            <boxGeometry args={[3.57, 0.16, 0.14]} />
            <meshStandardMaterial color={stofa} roughness={0.9} metalness={0} />
          </mesh>
        ))
      )}
      {([4.44, -4.44] as const).map((x) => (
        <mesh key={`ps-${x}`} position={[x, 0.09, 0]} castShadow>
          <boxGeometry args={[0.14, 0.16, 3.4]} />
          <meshStandardMaterial color={stofa} roughness={0.9} metalness={0} />
        </mesh>
      ))}

      {/* mante de mahon — fără diamante, ca la mesele de snooker */}
      {([2.4, -2.4] as const).map((z) => (
        <mesh key={z} position={[0, 0.07, z]} castShadow receiveShadow>
          <boxGeometry args={[9.6, 0.26, 0.3]} />
          <meshStandardMaterial color={lemn} roughness={0.38} metalness={0.2} />
        </mesh>
      ))}
      {([4.65, -4.65] as const).map((x) => (
        <mesh key={x} position={[x, 0.07, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.3, 0.26, 5.1]} />
          <meshStandardMaterial color={lemn} roughness={0.38} metalness={0.2} />
        </mesh>
      ))}

      {/* luze mici cu plăci de alamă */}
      {LUZE.map(({ x, z, r }) => (
        <group key={`luza-${x}-${z}`}>
          <mesh position={[x, -0.105, z]}>
            <cylinderGeometry args={[r - 0.015, r - 0.015, 0.24, 28]} />
            <meshStandardMaterial color="#030303" roughness={1} />
          </mesh>
          <mesh position={[x, 0.02, z]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[r, 0.02, 10, 28]} />
            <meshStandardMaterial color="#8a6f35" roughness={0.35} metalness={0.75} />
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
          <boxGeometry args={[0.42, 0.68, 0.42]} />
          <meshStandardMaterial color={lemnInchis} roughness={0.6} />
        </mesh>
      ))}

      {/* baldachin de lumină lat — clasic la snooker */}
      <group position={[0, 3.05, 0]}>
        <mesh>
          <boxGeometry args={[5.4, 0.16, 1.2]} />
          <meshStandardMaterial color="#11100c" roughness={0.4} metalness={0.3} />
        </mesh>
        <mesh position={[0, -0.085, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[5.2, 1.0]} />
          <meshStandardMaterial
            color="#fff3d6"
            emissive="#ffeebb"
            emissiveIntensity={2.4}
            side={THREE.DoubleSide}
          />
        </mesh>
        {([2.1, -2.1] as const).map((x) => (
          <mesh key={x} position={[x, 1.6, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 3.1, 8]} />
            <meshStandardMaterial color="#6b5a33" metalness={0.7} roughness={0.4} />
          </mesh>
        ))}
      </group>

      {/* podea */}
      <mesh position={[0, -1.5, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#0c0e0a" roughness={1} />
      </mesh>
    </group>
  );
}

export default function Scena3DSnooker({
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
        <ambientLight intensity={0.55} />
        <spotLight
          position={[0, 6.2, 0]}
          angle={0.72}
          penumbra={0.55}
          intensity={210}
          color="#fff1cf"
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
