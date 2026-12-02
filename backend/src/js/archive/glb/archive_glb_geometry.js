// glTF mesh primitives -> three.js BufferGeometry (triangle lists only).
import { THREE as T } from '../archive_three.js';

export function createGeometries(json, reader) {
  const cache = {};

  function get(mi, pi) {
    const key = mi + ':' + pi;
    if (cache[key] !== undefined) return cache[key];
    const pr = json.meshes[mi].primitives[pi], at = pr.attributes;
    if ((pr.mode === undefined ? 4 : pr.mode) !== 4 || at.POSITION === undefined) return (cache[key] = null);

    const g = new T.BufferGeometry();
    const pos = reader.readAttr(at.POSITION);
    g.setAttribute('position', new T.BufferAttribute(pos.data, 3));
    if (at.NORMAL !== undefined) g.setAttribute('normal', new T.BufferAttribute(reader.readAttr(at.NORMAL).data, 3));
    if (at.TEXCOORD_0 !== undefined) g.setAttribute('uv', new T.BufferAttribute(reader.readAttr(at.TEXCOORD_0).data, 2));
    let hasColor = false;
    if (at.COLOR_0 !== undefined) {
      const c = reader.readAttr(at.COLOR_0), count = pos.data.length / 3, rgb = new Float32Array(count * 3);
      for (let k = 0; k < count; k++) {
        rgb[k * 3] = c.data[k * c.n]; rgb[k * 3 + 1] = c.data[k * c.n + 1]; rgb[k * 3 + 2] = c.data[k * c.n + 2];
      }
      g.setAttribute('color', new T.BufferAttribute(rgb, 3));
      hasColor = true;
    }
    if (pr.indices !== undefined) g.setIndex(new T.BufferAttribute(reader.readIndices(pr.indices), 1));
    if (at.NORMAL === undefined) g.computeVertexNormals();
    g.computeBoundingBox();
    g.computeBoundingSphere();
    return (cache[key] = { geo: g, hasColor, mat: pr.material });
  }

  return {
    get,
    dispose() { Object.keys(cache).forEach((k) => { if (cache[k]) cache[k].geo.dispose(); }); }
  };
}
