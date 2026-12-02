import { THREE as T } from '../archive_three.js';
import { bakeInstances } from './archive_cull_bake.js';
import { findFaces } from './archive_cull_faces.js';
import { createSpatial } from './archive_cull_spatial.js';
import { buildMesh } from './archive_cull_mesh.js';

function markHiddenAndLayer(faces, eps) {
  const S = createSpatial(eps, faces);

  function cullAgainst(list, others) {
    const grid = S.makeGrid(others.filter((g) => !g.tri));
    list.forEach((f) => {
      const C = S.near(grid, f).filter((g) => S.overlaps(f, g) && (g.cls === 0 || (f.cls === 2 && g.cls === 2 && g.kind === f.kind)));
      if (C.length && S.covered(f, C)) f.cut = true;
    });
  }
  S.planes(faces, (f) => f.a).forEach((cl) => {
    const pos = cl.filter((f) => f.s > 0), neg = cl.filter((f) => f.s < 0);
    if (pos.length && neg.length) { cullAgainst(pos, neg); cullAgainst(neg, pos); }
  });

  const kept = faces.filter((f) => !f.cut && !f.tri);
  const rank = (f) => f.cls * 1e9 + f.id;
  S.planes(kept, (f) => f.a * 2 + (f.s > 0 ? 1 : 0)).forEach((cl) => {
    if (cl.length < 2) return;
    const grid = S.makeGrid(cl), partners = new Map();
    cl.forEach((f) => partners.set(f, S.near(grid, f).filter((h) => h !== f && S.overlaps(f, h))));
    cl.forEach((f) => partners.get(f).forEach((h) => { if (rank(h) > rank(f) && h.cls === 0 && S.contains(h, f)) f.cut = true; }));
    cl.filter((f) => !f.cut).sort((x, y) => rank(x) - rank(y)).forEach((f) => {
      partners.get(f).forEach((h) => { if (!h.cut && rank(h) < rank(f) && h.lvl + 1 > f.lvl) f.lvl = h.lvl + 1; });
    });
  });
}

function emit(ins, list, loose, lift, materials) {
  if (!list.length && !loose.length) return null;
  const gmap = new Map(), pos = [], nor = [], uv = [], col = [], index = [];
  function add(id, map, a, off) {
    let k = map.get(id);
    if (k === undefined) {
      k = pos.length / 3; map.set(id, k);
      const p = [ins.wp[id * 3], ins.wp[id * 3 + 1], ins.wp[id * 3 + 2]];
      if (off) p[a] += off;
      pos.push(p[0], p[1], p[2]);
      nor.push(ins.wn[id * 3], ins.wn[id * 3 + 1], ins.wn[id * 3 + 2]);
      if (ins.uv) uv.push(ins.uv[id * 2], ins.uv[id * 2 + 1]);
      if (ins.col) col.push(ins.col[id * 3], ins.col[id * 3 + 1], ins.col[id * 3 + 2]);
    }
    index.push(k);
  }
  list.forEach((f) => {
    const map = f.lvl ? new Map() : gmap, off = f.lvl ? f.s * f.lvl * lift : 0;
    for (let i = 0; i < f.ids.length; i++) add(f.ids[i], map, f.a, off);
  });
  loose.forEach((t) => { for (let i = 0; i < 3; i++) add(ins.tr[t * 3 + i], gmap, 0, 0); });

  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('normal', new T.BufferAttribute(new Float32Array(nor), 3));
  if (ins.uv) g.setAttribute('uv', new T.BufferAttribute(new Float32Array(uv), 2));
  if (ins.col) g.setAttribute('color', new T.BufferAttribute(new Float32Array(col), 3));
  g.setIndex(new T.BufferAttribute(new Uint32Array(index), 1));
  g.computeBoundingBox(); g.computeBoundingSphere();
  return buildMesh(g, ins.rec, materials);
}

export function jsCull(insts, { materials, classify }) {
  const extMax = bakeInstances(insts, materials);
  const eps = extMax * 2e-5;
  const lift = extMax * 6e-5;
  const faces = findFaces(insts, eps, classify);
  markHiddenAndLayer(faces, eps);

  const meshes = [];
  insts.forEach((ins) => {
    meshes.push(emit(ins, ins.faces.filter((f) => !f.cut), [], lift, materials));
    meshes.push(emit(ins, [], ins.loose, lift, materials));
  });
  return meshes.filter(Boolean);
}
