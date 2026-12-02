import { THREE as T } from '../archive_three.js';

export function bakeInstances(insts, materials) {
  const tmp = new T.Vector3();
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];

  insts.forEach((ins) => {
    const g = ins.rec.geo, mw = ins.node.matrixWorld, pa = g.attributes.position.array, na = g.attributes.normal.array;
    const n = pa.length / 3, wp = new Float32Array(n * 3), wn = new Float32Array(n * 3);
    const nm = new T.Matrix3().getNormalMatrix(mw);
    for (let k = 0; k < n; k++) {
      tmp.set(pa[k * 3], pa[k * 3 + 1], pa[k * 3 + 2]).applyMatrix4(mw);
      wp[k * 3] = tmp.x; wp[k * 3 + 1] = tmp.y; wp[k * 3 + 2] = tmp.z;
      for (let c = 0; c < 3; c++) {
        if (wp[k * 3 + c] < lo[c]) lo[c] = wp[k * 3 + c];
        if (wp[k * 3 + c] > hi[c]) hi[c] = wp[k * 3 + c];
      }
      tmp.set(na[k * 3], na[k * 3 + 1], na[k * 3 + 2]).applyMatrix3(nm).normalize();
      wn[k * 3] = tmp.x; wn[k * 3 + 1] = tmp.y; wn[k * 3 + 2] = tmp.z;
    }
    const ia = g.index ? g.index.array : null, tc = (ia ? ia.length : n) / 3, flip = mw.determinant() < 0;
    const tr = new Uint32Array(tc * 3);
    for (let t = 0; t < tc; t++) {
      const a = ia ? ia[t * 3] : t * 3, b = ia ? ia[t * 3 + 1] : t * 3 + 1, d = ia ? ia[t * 3 + 2] : t * 3 + 2;
      tr[t * 3] = a; tr[t * 3 + 1] = flip ? d : b; tr[t * 3 + 2] = flip ? b : d;
    }
    ins.wp = wp; ins.wn = wn; ins.tr = tr; ins.faces = []; ins.loose = [];
    ins.uv = g.attributes.uv ? g.attributes.uv.array : null;
    ins.col = g.attributes.color ? g.attributes.color.array : null;
    ins.tex = materials.textureOf(ins.rec.mat);
  });

  return Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2], 1e-6);   // largest extent of the model
}
