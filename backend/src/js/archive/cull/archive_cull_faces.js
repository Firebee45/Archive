export function findFaces(insts, eps, classify) {
  const faces = [];
  let idc = 0;

  function orient(ins, t3, a) {
    const p = ins.wp, i = t3[0] * 3, j = t3[1] * 3, k = t3[2] * 3, u = (a + 1) % 3, v = (a + 2) % 3;
    const d = (p[j + u] - p[i + u]) * (p[k + v] - p[i + v]) - (p[j + v] - p[i + v]) * (p[k + u] - p[i + u]);
    return d > 1e-12 ? 1 : (d < -1e-12 ? -1 : 0);
  }
  function triArea(ins, t3) {
    const p = ins.wp, i = t3[0] * 3, j = t3[1] * 3, k = t3[2] * 3;
    const e1 = [p[j] - p[i], p[j + 1] - p[i + 1], p[j + 2] - p[i + 2]], e2 = [p[k] - p[i], p[k + 1] - p[i + 1], p[k + 2] - p[i + 2]];
    const cx = e1[1] * e2[2] - e1[2] * e2[1], cy = e1[2] * e2[0] - e1[0] * e2[2], cz = e1[0] * e2[1] - e1[1] * e2[0];
    return Math.sqrt(cx * cx + cy * cy + cz * cz) / 2;
  }
  function bounds(wp, ids) {
    const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < ids.length; i++) for (let k = 0; k < 3; k++) {
      const q = wp[ids[i] * 3 + k];
      if (q < mn[k]) mn[k] = q;
      if (q > mx[k]) mx[k] = q;
    }
    return { mn, mx };
  }
  function describe(f) {
    const info = classify(f.ins, f.ids);
    f.cls = info.cls;
    f.kind = info.kind;
    return f;
  }
  function face(ins, ids, a, s, mn, mx, tri) {
    const u = (a + 1) % 3, v = (a + 2) % 3;
    return describe({ ins, ids, a, s, c: (mn[a] + mx[a]) / 2, p0: mn[u], p1: mx[u], q0: mn[v], q1: mx[v], id: idc++, cut: false, lvl: 0, cls: 0, kind: '', tri });
  }

  function tryQuad(ins, t) {
    const tr = ins.tr, wp = ins.wp;
    const A = [tr[t * 3], tr[t * 3 + 1], tr[t * 3 + 2]], B = [tr[t * 3 + 3], tr[t * 3 + 4], tr[t * 3 + 5]], ids = A.concat(B);
    const { mn, mx } = bounds(wp, ids);
    const ext = [mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]];
    let a = -1;
    for (let k = 0; k < 3; k++) if (ext[k] <= eps) { if (a >= 0) return null; a = k; }
    if (a < 0) return null;
    const u = (a + 1) % 3, v = (a + 2) % 3;
    if (ext[u] <= eps || ext[v] <= eps) return null;
    let seen = 0;
    for (let i = 0; i < 6; i++) {
      const pu = wp[ids[i] * 3 + u], pv = wp[ids[i] * 3 + v];
      const cu = Math.abs(pu - mn[u]) <= eps ? 0 : (Math.abs(pu - mx[u]) <= eps ? 1 : -1);
      const cv = Math.abs(pv - mn[v]) <= eps ? 0 : (Math.abs(pv - mx[v]) <= eps ? 1 : -1);
      if (cu < 0 || cv < 0) return null;
      seen |= 1 << (cu * 2 + cv);
    }
    if (seen !== 15) return null;
    const s0 = orient(ins, A, a), s1 = orient(ins, B, a);
    if (!s0 || s0 !== s1) return null;
    if (Math.abs(triArea(ins, A) + triArea(ins, B) - ext[u] * ext[v]) > 1e-3 * ext[u] * ext[v]) return null;
    return face(ins, ids, a, s0, mn, mx, false);
  }

  function tryTri(ins, t) {
    const tr = ins.tr, ids = [tr[t * 3], tr[t * 3 + 1], tr[t * 3 + 2]];
    const { mn, mx } = bounds(ins.wp, ids);
    let a = -1;
    for (let k = 0; k < 3; k++) if (mx[k] - mn[k] <= eps) { if (a >= 0) return null; a = k; }
    if (a < 0) return null;
    const s = orient(ins, ids, a), u = (a + 1) % 3, v = (a + 2) % 3;
    if (!s || mx[u] - mn[u] <= eps || mx[v] - mn[v] <= eps) return null;
    return face(ins, ids, a, s, mn, mx, true);
  }

  insts.forEach((ins) => {
    const tc = ins.tr.length / 3;
    let t = 0;
    while (t < tc) {
      let f = t + 1 < tc ? tryQuad(ins, t) : null;
      if (f) { faces.push(f); ins.faces.push(f); t += 2; continue; }
      f = tryTri(ins, t);
      if (f) { faces.push(f); ins.faces.push(f); } else ins.loose.push(t);
      t++;
    }
  });
  return faces;
}
