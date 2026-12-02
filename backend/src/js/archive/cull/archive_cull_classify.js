export function createClassifier(textures, materials) {
  const kinds = new Map();

    function classify(ins, ids) {
      let minAlpha = 255, u0 = 0, v0 = 0;
      if (ins.uv) {
        let u1 = -Infinity, v1 = -Infinity;
        u0 = Infinity; v0 = Infinity;
        for (let i = 0; i < ids.length; i++) {
          const tu = ins.uv[ids[i] * 2], tv = ins.uv[ids[i] * 2 + 1];
          if (tu < u0) u0 = tu; if (tu > u1) u1 = tu; if (tv < v0) v0 = tv; if (tv > v1) v1 = tv;
        }
        minAlpha = textures.minAlpha(ins.tex, u0, u1, v0, v1);
      }
      const cls = materials.classOf(ins.rec.mat, minAlpha);
      let kind = '';
      if (cls === 2) {
        let tile = '';
        if (ins.uv) {
          const atlas = ins.tex === undefined ? null : textures.getPixels(ins.tex);   // which 16 px tile of the atlas the face starts in
          tile = Math.floor(u0 * (atlas ? atlas.w : 1024) / 16 + 1e-3) + ',' + Math.floor(v0 * (atlas ? atlas.h : 1024) / 16 + 1e-3);
        }
      const col = ins.col
        ? [ins.col[ids[0] * 3], ins.col[ids[0] * 3 + 1], ins.col[ids[0] * 3 + 2]].map((x) => Math.round(x * 100)).join('.')
        : '';
      kind = ins.rec.mat + '|' + tile + '|' + col;
    }
    return { cls, kind };
  }

  function kindId(kind) {
    let id = kinds.get(kind);
    if (!id) { id = kinds.size + 1; kinds.set(kind, id); }
    return id;
  }

  return { classify, kindId };
}
