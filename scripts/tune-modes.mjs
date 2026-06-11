// Simulare identică cu cea din scenele 3D — caută viteza/unghiul de spargere
// pentru modurile de joc. Rulare: node scripts/tune-modes.mjs [ruseasca|snooker]
//
// Piramidă rusească: luzele au gura abia mai lată decât bila (marca jocului) —
// colț r=0.155, mijloc r=0.175 la bilă R=0.135. Ținta: două bile din piramidă
// intră în cele două luze de colț din spate (ideal chiar bilele din colțurile
// piramidei, 11 și 15 — una în stânga, una în dreapta), bila de joc rămâne.
// Snooker: exact o roșie intră în luză, primul contact al albei e o roșie.
const PAS_FIX = 1 / 240;
const DECEL = 1.5;
const REST_B = 0.94;
const REST_C = 0.68;

function facaRack(apex, R) {
  const rack = [];
  for (let r0 = 0; r0 < 5; r0++)
    for (let j = 0; j <= r0; j++)
      rack.push([apex + r0 * R * 1.74, (j - r0 / 2) * R * 2.05]);
  return rack;
}

// ——— Piramidă rusească: bile mari (R=0.135), luze cât bila ———
const RUSEASCA = (() => {
  const R = 0.135;
  return {
    nume: "ruseasca",
    R,
    n: 16,
    cue: [-2.8, 0],
    balls: facaRack(1.8, R),
    LIM_X: 4.37 - R,
    LIM_Z: 2.12 - R,
    pockets: [
      { x: 4.3, z: 2.05, r: 0.155 },
      { x: 4.3, z: -2.05, r: 0.155 },
      { x: -4.3, z: 2.05, r: 0.155 },
      { x: -4.3, z: -2.05, r: 0.155 },
      { x: 0, z: 2.1, r: 0.175 },
      { x: 0, z: -2.1, r: 0.175 },
    ],
    // doar luzele de colț din spate (indecșii 0 și 1) sunt acceptate
    pocketOK: (pk) => pk <= 1,
    maxPoc: 2,
    valid(r) {
      if (r.white || r.ids.length !== 2) return false;
      const pks = r.ids.map((i) => r.poc[i].pk).sort((a, b) => a - b);
      if (pks[0] !== 0 || pks[1] !== 1) return false; // câte una în fiecare colț
      const tMax = Math.max(...r.ids.map((i) => r.poc[i].t));
      if (tMax > 3.4) return false;
      if (r.settle < 2.4 || r.settle > 4.8) return false;
      return true;
    },
    // tier 0 = chiar bilele din colțurile piramidei (11 stânga, 15 dreapta)
    tier: (r) => (r.ids[0] === 11 && r.ids[1] === 15 ? 0 : 1),
    // poziții laterale alternative ale bilei de joc — alt punct de atac în vârf
    cueZs: [-0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3],
    angBase: 0,
    angSpan: 0.045,
    angStep: 0.0004,
    v0min: 10.5,
    v0max: 17.01,
    v0step: 0.1,
  };
})();

// ——— Snooker: bile mici (R=0.105), 15 roșii + 6 culori pe spoturi ———
const SNOOKER = (() => {
  const R = 0.105;
  const balls = facaRack(1.8, R); // 1..15 roșii
  balls.push([-2.25, -0.73]); // 16 galben
  balls.push([-2.25, 0.73]); // 17 verde
  balls.push([-2.25, 0]); // 18 maro
  balls.push([0, 0]); // 19 albastru
  balls.push([1.5, 0]); // 20 roz
  balls.push([3.05, 0]); // 21 negru
  const cue = [-2.55, 0.42];
  const permise = new Set(Array.from({ length: 15 }, (_, i) => i + 1));
  const primulContact = new Set(Array.from({ length: 15 }, (_, i) => i + 1));
  return {
    nume: "snooker",
    R,
    n: 22,
    cue,
    balls,
    LIM_X: 4.37 - R,
    LIM_Z: 2.12 - R,
    pockets: [
      { x: 4.26, z: 2.01, r: 0.2 },
      { x: 4.26, z: -2.01, r: 0.2 },
      { x: -4.26, z: 2.01, r: 0.2 },
      { x: -4.26, z: -2.01, r: 0.2 },
      { x: 0, z: 2.06, r: 0.18 },
      { x: 0, z: -2.06, r: 0.18 },
    ],
    pocketOK: () => true,
    maxPoc: 1,
    valid(r) {
      if (r.white || r.ids.length !== 1) return false;
      if (!permise.has(r.ids[0])) return false;
      if (!primulContact.has(r.primul)) return false;
      if (r.settle < 3.2 || r.settle > 5.0) return false;
      return true;
    },
    tier: () => 0,
    angBase: Math.atan2(0 - cue[1], 1.8 - cue[0]),
    angSpan: 0.1,
    angStep: 0.001,
    v0min: 9,
    v0max: 14.01,
    v0step: 0.25,
  };
})();

function pas(st, dt, cfg) {
  const { n, R, pockets, LIM_X, LIM_Z } = cfg;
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
          if (st.primul < 0 && (i === 0 || j === 0)) st.primul = i === 0 ? j : i;
        }
      }
    }
  }
  for (let i = 0; i < n; i++) {
    if (st.poc[i]) continue;
    for (let pk = 0; pk < pockets.length; pk++) {
      const p = pockets[pk];
      const dx = st.x[i] - p.x;
      const dz = st.z[i] - p.z;
      if (dx * dx + dz * dz < p.r * p.r) {
        st.poc[i] = { t: st.timp, pk };
        st.vx[i] = 0;
        st.vz[i] = 0;
        st.cnt++;
        if (i === 0) st.scratch = true;
        else if (!cfg.pocketOK(pk)) st.rau = true;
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
}

function simuleaza(cfg, V0, ang, cz, maxT = 10) {
  const n = cfg.n;
  const st = {
    x: new Float64Array(n),
    z: new Float64Array(n),
    vx: new Float64Array(n),
    vz: new Float64Array(n),
    poc: new Array(n).fill(null),
    timp: 0,
    primul: -1,
    cnt: 0,
    scratch: false,
    rau: false,
  };
  st.x[0] = cfg.cue[0];
  st.z[0] = cz;
  cfg.balls.forEach(([bx, bz], k) => {
    st.x[k + 1] = bx;
    st.z[k + 1] = bz;
  });
  st.vx[0] = V0 * Math.cos(ang);
  st.vz[0] = V0 * Math.sin(ang);
  let settle = maxT;
  const pasi = Math.round(maxT / PAS_FIX);
  for (let k = 0; k < pasi; k++) {
    pas(st, PAS_FIX, cfg);
    st.timp += PAS_FIX;
    // abandon timpuriu: alba în luză / luză nepermisă / prea multe bile căzute
    if (st.scratch || st.rau || st.cnt > cfg.maxPoc) return null;
    let mov = false;
    for (let i = 0; i < n; i++)
      if (!st.poc[i] && (st.vx[i] !== 0 || st.vz[i] !== 0)) {
        mov = true;
        break;
      }
    if (!mov) {
      settle = st.timp;
      break;
    }
  }
  const ids = [];
  for (let i = 1; i < n; i++) if (st.poc[i]) ids.push(i);
  // împrăștiere doar pentru bilele din rack (primele 15)
  let spread = 0;
  for (let i = 1; i <= 15; i++) {
    if (st.poc[i]) {
      spread += 3;
      continue;
    }
    const dx = st.x[i] - cfg.balls[i - 1][0];
    const dz = st.z[i] - cfg.balls[i - 1][1];
    spread += Math.sqrt(dx * dx + dz * dz);
  }
  return {
    ids,
    poc: st.poc,
    white: !!st.poc[0],
    settle,
    spread: spread / 15,
    primul: st.primul,
    wx: st.x[0],
    wz: st.z[0],
  };
}

const doar = process.argv[2];
for (const cfg of [RUSEASCA, SNOOKER]) {
  if (doar && cfg.nume !== doar) continue;
  const cands = [];
  let total = 0;
  for (const cz of cfg.cueZs ?? [cfg.cue[1]]) {
    for (let V0 = cfg.v0min; V0 <= cfg.v0max; V0 += cfg.v0step) {
      for (
        let ang = cfg.angBase - cfg.angSpan;
        ang <= cfg.angBase + cfg.angSpan + 1e-9;
        ang += cfg.angStep
      ) {
        total++;
        const r = simuleaza(cfg, V0, ang, cz);
        if (!r || !cfg.valid(r)) continue;
        // robustețe: perturbații mici → același rezultat
        const cheie = r.ids.join(",");
        let robust = true;
        for (const dv of [-0.05, 0.05]) {
          for (const da of [-0.0005, 0.0005]) {
            const q = simuleaza(cfg, V0 + dv, ang + da, cz);
            if (!q || !cfg.valid(q) || q.ids.join(",") !== cheie) {
              robust = false;
              break;
            }
          }
          if (!robust) break;
        }
        const dt =
          r.ids.length === 2
            ? Math.abs(r.poc[r.ids[0]].t - r.poc[r.ids[1]].t)
            : 0;
        cands.push({ V0, ang, cz, robust, dt, tier: cfg.tier(r), ...r });
      }
    }
  }
  cands.sort(
    (a, b) =>
      a.tier - b.tier ||
      Number(b.robust) - Number(a.robust) ||
      a.dt - b.dt ||
      b.spread - a.spread
  );
  console.log(`\n=== ${cfg.nume} === (${total} simulări, ${cands.length} candidați)`);
  for (const c of cands.slice(0, 8)) {
    const det = c.ids
      .map((i) => `#${i}→luza${c.poc[i].pk}@${c.poc[i].t.toFixed(2)}s`)
      .join(" ");
    console.log(
      `tier=${c.tier} robust=${c.robust} V0=${c.V0.toFixed(2)} ang=${c.ang.toFixed(4)} cueZ=${c.cz} ${det} settle=${c.settle.toFixed(2)}s spread=${c.spread.toFixed(2)} alb=(${c.wx.toFixed(2)},${c.wz.toFixed(2)})`
    );
    console.log(`   VX0=${c.V0 * Math.cos(c.ang)} VZ0=${c.V0 * Math.sin(c.ang)}`);
  }
}
