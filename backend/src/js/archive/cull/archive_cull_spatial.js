export function createSpatial(eps, faces) {
  const sizes = faces.map((f) => Math.max(f.p1 - f.p0, f.q1 - f.q0)).sort((x, y) => x - y);
  const cell = Math.max(sizes.length ? sizes[sizes.length >> 1] : 1, eps * 10);
  const key = (i, j) => (i + 32768) * 65536 + (j + 32768);

  function planes(list, keyFn) {
    const by = {}, out = [];
    list.forEach((f) => { const k = keyFn(f); (by[k] = by[k] || []).push(f); });
    Object.keys(by).forEach((k) => {
      const L = by[k].sort((x, y) => x.c - y.c);
      let cur = [L[0]];
      for (let i = 1; i < L.length; i++) {
        if (L[i].c - L[i - 1].c <= eps) cur.push(L[i]); else { out.push(cur); cur = [L[i]]; }
      }
      out.push(cur);
    });
    return out;
  }

  const cellRange = (f) => [Math.floor(f.p0 / cell), Math.floor((f.p1 - eps) / cell), Math.floor(f.q0 / cell), Math.floor((f.q1 - eps) / cell)];

  function makeGrid(list) {
    const g = new Map();
    list.forEach((f) => {
      const r = cellRange(f);
      for (let i = r[0]; i <= r[1]; i++) for (let j = r[2]; j <= r[3]; j++) {
        const arr = g.get(key(i, j));
        if (arr) arr.push(f); else g.set(key(i, j), [f]);
      }
    });
    return g;
  }

  function near(grid, f) {
    const r = cellRange(f), res = [], seen = new Set();
    for (let i = r[0]; i <= r[1]; i++) for (let j = r[2]; j <= r[3]; j++) {
      const arr = grid.get(key(i, j));
      if (arr) arr.forEach((h) => { if (!seen.has(h)) { seen.add(h); res.push(h); } });
    }
    return res;
  }

  const overlaps = (f, h) => Math.min(f.p1, h.p1) - Math.max(f.p0, h.p0) > eps && Math.min(f.q1, h.q1) - Math.max(f.q0, h.q0) > eps;
  const contains = (h, f) => h.p0 <= f.p0 + eps && h.p1 >= f.p1 - eps && h.q0 <= f.q0 + eps && h.q1 >= f.q1 - eps;

  // Is rectangle f completely covered by the union of the rectangles in C?
  function covered(f, C) {
    for (let i = 0; i < C.length; i++) if (contains(C[i], f)) return true;
    const ps = [f.p0, f.p1], qs = [f.q0, f.q1];
    C.forEach((g) => {
      [g.p0, g.p1].forEach((x) => { if (x > f.p0 + eps && x < f.p1 - eps) ps.push(x); });
      [g.q0, g.q1].forEach((x) => { if (x > f.q0 + eps && x < f.q1 - eps) qs.push(x); });
    });
    ps.sort((x, y) => x - y); qs.sort((x, y) => x - y);
    for (let a = 0; a + 1 < ps.length; a++) {
      if (ps[a + 1] - ps[a] <= eps) continue;
      for (let b = 0; b + 1 < qs.length; b++) {
        if (qs[b + 1] - qs[b] <= eps) continue;
        const cp = (ps[a] + ps[a + 1]) / 2, cq = (qs[b] + qs[b + 1]) / 2;
        let hit = false;
        for (let k = 0; k < C.length && !hit; k++) hit = C[k].p0 <= cp && cp <= C[k].p1 && C[k].q0 <= cq && cq <= C[k].q1;
        if (!hit) return false;
      }
    }
    return true;
  }

  return { planes, makeGrid, near, overlaps, contains, covered };
}
