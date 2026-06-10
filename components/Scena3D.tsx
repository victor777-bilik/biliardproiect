"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";

type ProgresRef = { current: number };

const R = 0.12; // raza unei bile
const APEX_X = 1.8; // vârful piramidei
const BILA_ALBA_X = -2.8;
const CONTACT_X = APEX_X - 2 * R;
// limitele postavului (cu manta), în interiorul cărora ricoșează bilele
const LIM_X = 4.32;
const LIM_Z = 2.08;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lin = (t: number) => t * t * (3 - 2 * t);
const faza = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

/* reflectă o coordonată în interiorul [min, max] — simulează ricoșeul din mante */
function ricoseu(v: number, min: number, max: number) {
  const interval = max - min;
  let t = (v - min) % (2 * interval);
  if (t < 0) t += 2 * interval;
  return t <= interval ? min + t : max - (t - interval);
}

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

// piramida de 15 bile, cu vârful spre bila albă
const piramida: [number, number][] = [];
for (let rand = 0; rand < 5; rand++) {
  for (let j = 0; j <= rand; j++) {
    piramida.push([APEX_X + rand * R * 1.74, (j - rand / 2) * R * 2.05]);
  }
}

// traiectorii deterministe de împrăștiere (unghi + distanță per bilă)
const imprastiere = piramida.map(([x, z], i) => {
  const baza = Math.atan2(z, x - (APEX_X - 0.4));
  const unghi = baza + Math.sin(i * 12.9898) * 0.85;
  const dist = 1.5 + Math.abs(Math.sin(i * 78.233)) * 3.2 + (i % 5) * 0.35;
  return { dx: Math.cos(unghi), dz: Math.sin(unghi), dist };
});

// scroll controlează până când tacul lovește bila albă; după aceea totul e automat
const P_IMPACT = 0.62; // scroll: tacul lovește bila albă
const DURATA_BILA = 0.38; // s — bila albă zboară la piramidă
const DURATA_IMPRASTIERE = 2.4; // s — împrăștiere

type ImpactRef = { current: number | null };

function Bile({ progresRef, impactRef }: { progresRef: ProgresRef; impactRef: ImpactRef }) {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const texturi = useMemo(
    () => Array.from({ length: 16 }, (_, i) => texturaBila(i)),
    []
  );
  const axa = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const p = progresRef.current;

    // la contact pornește cronometrul (ms); derulând înapoi se resetează
    if (p >= P_IMPACT) {
      if (impactRef.current === null) impactRef.current = performance.now();
    } else {
      impactRef.current = null;
    }
    const timpScurs =
      impactRef.current === null ? 0 : (performance.now() - impactRef.current) / 1000;

    // bila albă: zboară automat la piramidă (DURATA_BILA s)
    const timpBila = clamp01(timpScurs / DURATA_BILA);
    const lovitura = lin(timpBila);

    // împrăștiere: pornește după ce bila albă ajunge
    const timpScatter = clamp01((timpScurs - DURATA_BILA) / DURATA_IMPRASTIERE);
    const e = 1 - Math.pow(1 - timpScatter, 3);

    // bila albă
    const alba = refs.current[0];
    if (alba) {
      let x = BILA_ALBA_X + (CONTACT_X - BILA_ALBA_X) * lovitura;
      let z = 0;
      let parcurs = x - BILA_ALBA_X;
      let dx = 1;
      let dz = 0;
      if (e > 0) {
        dx = Math.cos(2.6);
        dz = Math.sin(2.6);
        const d = 2.1 * e;
        x = ricoseu(CONTACT_X + dx * d, -LIM_X, LIM_X);
        z = ricoseu(dz * d, -LIM_Z, LIM_Z);
        parcurs += d;
      }
      alba.position.set(x, R, z);
      axa.set(dz, 0, -dx).normalize();
      alba.quaternion.setFromAxisAngle(axa, parcurs / R);
    }

    // restul bilelor: stau în piramidă, apoi se împrăștie cu frânare
    piramida.forEach(([sx, sz], i) => {
      const m = refs.current[i + 1];
      if (!m) return;
      const s = imprastiere[i];
      const d = s.dist * e;
      m.position.set(
        ricoseu(sx + s.dx * d, -LIM_X, LIM_X),
        R,
        ricoseu(sz + s.dz * d, -LIM_Z, LIM_Z)
      );
      axa.set(s.dz, 0, -s.dx).normalize();
      m.quaternion.setFromAxisAngle(axa, d / R);
    });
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
              ? [BILA_ALBA_X, R, 0]
              : [piramida[i - 1][0], R, piramida[i - 1][1]]
          }
        >
          <sphereGeometry args={[R, 32, 32]} />
          <meshStandardMaterial map={texturi[i]} roughness={0.18} metalness={0.05} />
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
    const balans = Math.sin(clock.elapsedTime * 1.2) * 0.03;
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

function Camera({ progresRef }: { progresRef: ProgresRef }) {
  useFrame(({ camera, clock, size }) => {
    const p = progresRef.current;
    const t = lin(faza(p, 0, 0.5));

    // Pe ecrane înguste (mobil) FOV crește proporțional ca masa să încapă în cadru
    // Referință: ≥1024px → FOV 38, 400px → FOV 68 (maxim)
    const scale = Math.max(1, Math.min(1.8, 1024 / Math.max(380, size.width)));
    const cam = camera as THREE.PerspectiveCamera;
    const fovTinta = Math.min(68, 38 * scale);
    if (Math.abs(cam.fov - fovTinta) > 0.1) {
      cam.fov = fovTinta;
      cam.updateProjectionMatrix();
    }

    camera.position.set(
      5.2 * (1 - t),
      4 + 3 * t + Math.sin(clock.elapsedTime * 0.4) * 0.06,
      7.4 + 0.8 * t
    );
    camera.lookAt(0, 0, 0);
  });
  return null;
}

const diamanteLungi = [-3.375, -2.25, -1.125, 1.125, 2.25, 3.375];
const diamanteScurte = [-1.125, 0, 1.125];

function Masa() {
  const lemn = "#2b1d12";
  const lemnInchis = "#1d130b";
  return (
    <group>
      {/* postav */}
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[9, 0.2, 4.5]} />
        <meshStandardMaterial color="#1c6a44" roughness={0.95} />
      </mesh>

      {/* mante */}
      {[2.4, -2.4].map((z) => (
        <mesh key={z} position={[0, 0.07, z]} castShadow receiveShadow>
          <boxGeometry args={[9.6, 0.26, 0.3]} />
          <meshStandardMaterial color={lemn} roughness={0.5} metalness={0.15} />
        </mesh>
      ))}
      {[4.65, -4.65].map((x) => (
        <mesh key={x} position={[x, 0.07, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.3, 0.26, 5.1]} />
          <meshStandardMaterial color={lemn} roughness={0.5} metalness={0.15} />
        </mesh>
      ))}

      {/* diamante aurii pe mante */}
      {diamanteLungi.flatMap((x) =>
        [2.4, -2.4].map((z) => (
          <mesh key={`${x}:${z}`} position={[x, 0.21, z]}>
            <cylinderGeometry args={[0.035, 0.035, 0.014, 12]} />
            <meshStandardMaterial color="#c9a24b" metalness={0.85} roughness={0.25} />
          </mesh>
        ))
      )}
      {diamanteScurte.flatMap((z) =>
        [4.65, -4.65].map((x) => (
          <mesh key={`${x}:${z}`} position={[x, 0.21, z]}>
            <cylinderGeometry args={[0.035, 0.035, 0.014, 12]} />
            <meshStandardMaterial color="#c9a24b" metalness={0.85} roughness={0.25} />
          </mesh>
        ))
      )}

      {/* buzunare */}
      {([
        [4.4, 2.16], [4.4, -2.16], [-4.4, 2.16], [-4.4, -2.16], [0, 2.2], [0, -2.2],
      ] as const).map(([x, z]) => (
        <mesh key={`${x}:${z}`} position={[x, 0.006, z]}>
          <cylinderGeometry args={[0.17, 0.17, 0.014, 24]} />
          <meshStandardMaterial color="#060606" roughness={0.9} />
        </mesh>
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
        {[1.7, -1.7].map((x) => (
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
        shadows
        dpr={[1, 2]}
        camera={{ fov: 38, position: [5.2, 4, 7.4] }}
        gl={{ failIfMajorPerformanceCaveat: false, powerPreference: "high-performance" }}
        onCreated={({ scene, gl }) => {
          scene.fog = new THREE.Fog("#0a100d", 13, 26);
          // shadow map mai mic pe mobil pentru a evita limitele GPU
          const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
          gl.shadowMap.mapSize = isMobile ? 1024 : 2048;
        }}
      >
        <color attach="background" args={["#0a100d"]} />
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
        <Bile progresRef={progresRef} impactRef={impactRef} />
        <Tac progresRef={progresRef} impactRef={impactRef} />
      </Canvas>
    </div>
  );
}
