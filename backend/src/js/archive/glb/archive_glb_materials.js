import { THREE as T } from '../archive_three.js';

export function createMaterials(json, getTexture) {
  const mats = json.materials || [];
  const cache = {};
  const at = (idx) => (idx !== undefined ? mats[idx] : null);

  return {
    textureIndices() {
      const out = [];
      mats.forEach((m) => { const t = m.pbrMetallicRoughness && m.pbrMetallicRoughness.baseColorTexture; if (t) out.push(t.index); });
      return out;
    },
    textureOf(idx) {
      const m = at(idx), t = m && m.pbrMetallicRoughness && m.pbrMetallicRoughness.baseColorTexture;
      return t ? t.index : undefined;
    },
    isBlend(idx) { const m = at(idx); return !!m && m.alphaMode === 'BLEND'; },
    isOpaque(idx) { const m = at(idx); return !m || !m.alphaMode || m.alphaMode === 'OPAQUE'; },

    get(idx, hasColor) {
      const key = idx + '|' + hasColor;
      if (cache[key]) return cache[key];
      const m = at(idx), pbr = (m && m.pbrMetallicRoughness) || {};
      const f = pbr.baseColorFactor || [1, 1, 1, 1];
      const p = {
        color: new T.Color(f[0], f[1], f[2]),
        map: pbr.baseColorTexture ? getTexture(pbr.baseColorTexture.index) : null,
        vertexColors: hasColor,
        side: T.FrontSide
      };
      const mode = (m && m.alphaMode) || 'OPAQUE';
      if (mode === 'MASK') p.alphaTest = m.alphaCutoff !== undefined ? m.alphaCutoff : 0.5;
      if (mode === 'BLEND') { p.transparent = true; p.opacity = f[3]; p.depthWrite = false; }
      return (cache[key] = new T.MeshLambertMaterial(p));
    },

    classOf(idx, minAlpha) {
      const m = at(idx), mode = (m && m.alphaMode) || 'OPAQUE';
      if (mode === 'OPAQUE') return 0;
      if (mode === 'MASK') return minAlpha / 255 >= (m.alphaCutoff !== undefined ? m.alphaCutoff : 0.5) ? 0 : 1;
      const fa = ((m.pbrMetallicRoughness || {}).baseColorFactor || [1, 1, 1, 1])[3];
      return minAlpha * fa >= 254.5 ? 0 : 2;
    },

    dispose() { Object.keys(cache).forEach((k) => cache[k].dispose()); }
  };
}
