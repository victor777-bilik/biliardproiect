// Simulare identică cu cea din Scena3D — caută (V0, unghi) pentru care
// exact 1 bilă intră în luză, în mod robust la mici perturbații.
const R = 0.12;
const APEX_X = 1.8, CUE_X = -2.8;
const LIM_X = 4.25, LIM_Z = 2.0;
const PAS_FIX = 1 / 240;
const DECEL = 1.5, REST_B = 0.94, REST_C = 0.68;

function facePockets(rc, rs) {
  return [
    { x: 4.26, z: 2.01, r: rc }, { x: 4.26, z: -2.01, r: rc },
    { x: -4.26, z: 2.01, r: rc }, { x: -4.26, z: -2.01, r: rc },
    { x: 0, z: 2.06, r: rs }, { x: 0, z: -2.06, r: rs },
  ];
}

const rack = [];
for (let r0 = 0; r0 < 5; r0++)
  for (let j = 0; j <= r0; j++)
    rack.push([APEX_X + r0 * R * 1.74, (j - r0 / 2) * R * 2.05]);

function creeaza() {
  const n = 16;
  const st = {
    x: new Float64Array(n), z: new Float64Array(n),
    vx: new Float64Array(n), vz: new Float64Array(n),
    poc: new Array(n).fill(null), timp: 0,
  };
  st.x[0] = CUE_X; st.z[0] = 0;
  rack.forEach(([rx, rz], i) => { st.x[i + 1] = rx; st.z[i + 1] = rz; });
  return st;
}

function pas(st, dt, POCKETS) {
  const n = 16;
  for (let i = 0; i < n; i++) {
    if (st.poc[i]) continue;
    const sp = Math.sqrt(st.vx[i] * st.vx[i] + st.vz[i] * st.vz[i]);
    if (sp > 0) {
      const ns = Math.max(0, sp - DECEL * dt);
      const f = ns / sp;
      st.vx[i] *= f; st.vz[i] *= f;
      st.x[i] += st.vx[i] * dt; st.z[i] += st.vz[i] * dt;
    }
  }
  for (let i = 0; i < n; i++) {
    if (st.poc[i]) continue;
    for (let j = i + 1; j < n; j++) {
      if (st.poc[j]) continue;
      const dx = st.x[j] - st.x[i], dz = st.z[j] - st.z[i];
      const d2 = dx * dx + dz * dz;
      if (d2 > 1e-12 && d2 < 4 * R * R) {
        const d = Math.sqrt(d2), nx = dx / d, nz = dz / d;
        const ov = (2 * R - d) / 2;
        st.x[i] -= nx * ov; st.z[i] -= nz * ov;
        st.x[j] += nx * ov; st.z[j] += nz * ov;
        const rel = (st.vx[i] - st.vx[j]) * nx + (st.vz[i] - st.vz[j]) * nz;
        if (rel > 0) {
          const imp = rel * (1 + REST_B) / 2;
          st.vx[i] -= imp * nx; st.vz[i] -= imp * nz;
          st.vx[j] += imp * nx; st.vz[j] += imp * nz;
        }
      }
    }
  }
  for (let i = 0; i < n; i++) {
    if (st.poc[i]) continue;
    for (const pk of POCKETS) {
      const dx = st.x[i] - pk.x, dz = st.z[i] - pk.z;
      if (dx * dx + dz * dz < pk.r * pk.r) {
        st.poc[i] = { t: st.timp, ex: st.x[i], ez: st.z[i], px: pk.x, pz: pk.z };
        st.vx[i] = 0; st.vz[i] = 0;
        break;
      }
    }
  }
  for (let i = 0; i < n; i++) {
    if (st.poc[i]) continue;
    if (st.x[i] > LIM_X) { st.x[i] = 2 * LIM_X - st.x[i]; st.vx[i] = -Math.abs(st.vx[i]) * REST_C; }
    else if (st.x[i] < -LIM_X) { st.x[i] = -2 * LIM_X - st.x[i]; st.vx[i] = Math.abs(st.vx[i]) * REST_C; }
    if (st.z[i] > LIM_Z) { st.z[i] = 2 * LIM_Z - st.z[i]; st.vz[i] = -Math.abs(st.vz[i]) * REST_C; }
    else if (st.z[i] < -LIM_Z) { st.z[i] = -2 * LIM_Z - st.z[i]; st.vz[i] = Math.abs(st.vz[i]) * REST_C; }
  }
}

function simuleaza(V0, ang, POCKETS, maxT = 10) {
  const st = creeaza();
  st.vx[0] = V0 * Math.cos(ang); st.vz[0] = V0 * Math.sin(ang);
  let settle = maxT;
  const pasi = Math.round(maxT / PAS_FIX);
  for (let k = 0; k < pasi; k++) {
    pas(st, PAS_FIX, POCKETS); st.timp += PAS_FIX;
    let mov = false;
    for (let i = 0; i < 16; i++)
      if (!st.poc[i] && (st.vx[i] !== 0 || st.vz[i] !== 0)) { mov = true; break; }
    if (!mov) { settle = st.timp; break; }
  }
  const ids = [];
  for (let i = 1; i < 16; i++) if (st.poc[i]) ids.push(i);
  let spread = 0;
  for (let i = 1; i < 16; i++) {
    if (st.poc[i]) { spread += 3; continue; }
    const dx = st.x[i] - rack[i - 1][0], dz = st.z[i] - rack[i - 1][1];
    spread += Math.sqrt(dx * dx + dz * dz);
  }
  return { ids, white: !!st.poc[0], settle, spread: spread / 15, wx: st.x[0], wz: st.z[0] };
}

// ——— căutare ———
const radii = [
  { rc: 0.24, rs: 0.22 },
  { rc: 0.22, rs: 0.19 },
];

for (const { rc, rs } of radii) {
  const POCKETS = facePockets(rc, rs);
  const cands = [];
  const dist = {};
  for (let V0 = 10; V0 <= 14.01; V0 += 0.5) {
    for (let ang = -0.06; ang <= 0.0601; ang += 0.002) {
      const r = simuleaza(V0, ang, POCKETS);
      const k = r.white ? "scratch" : String(r.ids.length);
      dist[k] = (dist[k] || 0) + 1;
      if (r.white || r.ids.length !== 1) continue;
      if (r.ids[0] === 8) continue; // nu bila neagră la spargere
      if (r.settle > 6.5 || r.settle < 3) continue;
      // robustețe: perturbații mici trebuie să dea același rezultat
      let ok = true;
      const id0 = r.ids[0];
      for (const dv of [-0.1, 0, 0.1]) {
        for (const da of [-0.002, 0, 0.002]) {
          const q = simuleaza(V0 + dv, ang + da, POCKETS);
          if (q.white || q.ids.length !== 1 || q.ids[0] !== id0) { ok = false; break; }
        }
        if (!ok) break;
      }
      if (!ok) continue;
      cands.push({ V0: +V0.toFixed(2), ang: +ang.toFixed(4), ...r });
    }
  }
  cands.sort((a, b) => b.spread - a.spread);
  console.log(`\n=== raze luze: colț=${rc} lateral=${rs} ===`);
  console.log("distribuție rezultate:", dist);
  console.log("candidați robuști:", cands.length);
  for (const c of cands.slice(0, 8))
    console.log(
      `V0=${c.V0} ang=${c.ang} → bila #${c.ids[0]} în luză, settle=${c.settle.toFixed(2)}s, spread=${c.spread.toFixed(2)}, alb=(${c.wx.toFixed(2)},${c.wz.toFixed(2)})`
    );
}

// ——— alegere finală: fără filtru de robustețe, hardcodăm vx0/vz0 ca literali ———
const PK = facePockets(0.24, 0.22);
const finalisti = [];
for (let V0 = 11; V0 <= 13.51; V0 += 0.25) {
  for (let ang = -0.06; ang <= 0.0601; ang += 0.001) {
    const r = simuleaza(V0, ang, PK);
    if (r.white || r.ids.length !== 1 || r.ids[0] === 8) continue;
    if (r.settle < 3.5 || r.settle > 5.8) continue;
    finalisti.push({ V0: +V0.toFixed(2), ang: +ang.toFixed(4), ...r });
  }
}
finalisti.sort((a, b) => b.spread - a.spread);
console.log("\n=== finaliști (top 12 după spread) ===");
for (const c of finalisti.slice(0, 12)) {
  const vx0 = c.V0 * Math.cos(c.ang), vz0 = c.V0 * Math.sin(c.ang);
  console.log(
    `V0=${c.V0} ang=${c.ang} bila#${c.ids[0]} settle=${c.settle.toFixed(2)} spread=${c.spread.toFixed(2)} alb=(${c.wx.toFixed(2)},${c.wz.toFixed(2)}) vx0=${vx0} vz0=${vz0}`
  );
}
