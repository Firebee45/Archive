import { THREE as T } from '../archive_three.js';
import { buildMesh } from './archive_cull_mesh.js';

export function wasmCull(insts, { materials, classify, kindId }, wasm) {
  let nv = 0, nt = 0, anyUv = false, anyCol = false;
  for (const ins of insts) {
    const g = ins.rec.geo, n = g.attributes.position.count;
    nv += n; nt += (g.index ? g.index.count : n) / 3;
    anyUv = anyUv || !!g.attributes.uv; anyCol = anyCol || !!g.attributes.color;
  }

  const wp = new Float32Array(nv * 3), wn = new Float32Array(nv * 3);
  const uv = anyUv ? new Float32Array(nv * 2) : null;
  const col = anyCol ? new Float32Array(nv * 3).fill(1) : null;
  const tr = new Uint32Array(nt * 3), cls = new Uint8Array(nt), kind = new Uint32Array(nt);
  const ends = new Uint32Array(insts.length), vstart = new Uint32Array(insts.length + 1);
  const ids = [0, 0, 0];
  let vo = 0, to = 0;

  insts.forEach((ins, k) => {
    const g = ins.rec.geo, A = g.attributes, mwm = ins.node.matrixWorld;
    const m = mwm.elements, nm = new T.Matrix3().getNormalMatrix(mwm).elements;
    const pa = A.position.array, na = A.normal.array, n = pa.length / 3;

    for (let i = 0, o = vo * 3; i < n * 3; i += 3, o += 3) {
      const x = pa[i], y = pa[i + 1], z = pa[i + 2];
      wp[o]     = m[0] * x + m[4] * y + m[8] * z + m[12];
      wp[o + 1] = m[1] * x + m[5] * y + m[9] * z + m[13];
      wp[o + 2] = m[2] * x + m[6] * y + m[10] * z + m[14];
      const nx = na[i], ny = na[i + 1], nz = na[i + 2];
      const ax = nm[0] * nx + nm[3] * ny + nm[6] * nz;
      const ay = nm[1] * nx + nm[4] * ny + nm[7] * nz;
      const az = nm[2] * nx + nm[5] * ny + nm[8] * nz;
      const l = 1 / (Math.sqrt(ax * ax + ay * ay + az * az) || 1);
      wn[o] = ax * l; wn[o + 1] = ay * l; wn[o + 2] = az * l;
    }
    ins.uv = A.uv ? A.uv.array : null;
    ins.col = A.color ? A.color.array : null;
    ins.tex = materials.textureOf(ins.rec.mat);
    if (ins.uv) uv.set(ins.uv, vo * 2);
    if (ins.col) col.set(ins.col, vo * 3);

    const ia = g.index ? g.index.array : null, tc = (ia ? ia.length : n) / 3;
    const flip = mwm.determinant() < 0, opaque = materials.isOpaque(ins.rec.mat);
    for (let t = 0; t < tc; t++, to++) {
      const a = ia ? ia[t * 3] : t * 3, b = ia ? ia[t * 3 + 1] : t * 3 + 1, d = ia ? ia[t * 3 + 2] : t * 3 + 2;
      tr[to * 3] = a + vo; tr[to * 3 + 1] = (flip ? d : b) + vo; tr[to * 3 + 2] = (flip ? b : d) + vo;
      if (!opaque) {
        ids[0] = a; ids[1] = b; ids[2] = d;
        const info = classify(ins, ids);
        cls[to] = info.cls;
        if (info.cls === 2) kind[to] = kindId(info.kind);
      }
    }
    vo += n; ends[k] = to; vstart[k + 1] = vo;
  });

  const kept = wasm.cull_coplanar_quads(wp, tr, cls, kind, ends);
  const owner = (v) => {
    let lo = 0, hi = insts.length - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (vstart[mid] <= v) lo = mid; else hi = mid - 1; }
    return lo;
  };
  const counts = new Uint32Array(insts.length);
  for (let i = 0; i < kept.length; i += 3) counts[owner(kept[i])] += 3;
  const outs = Array.from(counts, (c) => new Uint32Array(c)), fill = new Uint32Array(insts.length);
  for (let i = 0; i < kept.length; i += 3) {
    const k = owner(kept[i]), o = outs[k], p = fill[k];
    o[p] = kept[i]; o[p + 1] = kept[i + 1]; o[p + 2] = kept[i + 2];
    fill[k] = p + 3;
  }

  const pAttr = new T.BufferAttribute(wp, 3), nAttr = new T.BufferAttribute(wn, 3);
  const uvAttr = uv ? new T.BufferAttribute(uv, 2) : null, cAttr = col ? new T.BufferAttribute(col, 3) : null;
  let box = null, sphere = null;
  const meshes = [];
  insts.forEach((ins, k) => {
    if (!outs[k].length) return;
    const g = new T.BufferGeometry();
    g.setAttribute('position', pAttr); g.setAttribute('normal', nAttr);
    if (uvAttr) g.setAttribute('uv', uvAttr);
    if (cAttr) g.setAttribute('color', cAttr);
    g.setIndex(new T.BufferAttribute(outs[k], 1));
    if (!box) { g.computeBoundingBox(); g.computeBoundingSphere(); box = g.boundingBox; sphere = g.boundingSphere; }
    else { g.boundingBox = box.clone(); g.boundingSphere = sphere.clone(); }
    meshes.push(buildMesh(g, ins.rec, materials));
  });
  return meshes;
}