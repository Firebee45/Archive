const COMPONENT = {
  5120: { get: 'getInt8', size: 1, div: 127 }, 5121: { get: 'getUint8', size: 1, div: 255 },
  5122: { get: 'getInt16', size: 2, div: 32767 }, 5123: { get: 'getUint16', size: 2, div: 65535 },
  5125: { get: 'getUint32', size: 4, div: 1 }, 5126: { get: 'getFloat32', size: 4, div: 1 }
};
const COUNT = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT2: 4, MAT3: 9, MAT4: 16 };

export function createAccessorReader(json, bin) {
  const dv = bin ? new DataView(bin) : null;

  function readAttr(i) {
    const a = json.accessors[i], n = COUNT[a.type], info = COMPONENT[a.componentType];
    const out = new Float32Array(a.count * n);
    if (a.bufferView === undefined || !dv) return { data: out, n };
    const bv = json.bufferViews[a.bufferView];
    const stride = bv.byteStride || n * info.size;
    const base = (bv.byteOffset || 0) + (a.byteOffset || 0);
    if (a.componentType === 5126 && stride === n * 4 && base % 4 === 0) {
      out.set(new Float32Array(bin, base, a.count * n));
      return { data: out, n };
    }
    const div = a.normalized ? info.div : 1;
    for (let k = 0; k < a.count; k++) {
      for (let c = 0; c < n; c++) {
        const v = dv[info.get](base + k * stride + c * info.size, true) / div;
        out[k * n + c] = a.normalized && v < -1 ? -1 : v;
      }
    }
    return { data: out, n };
  }

  function readIndices(i) {
    const a = json.accessors[i], info = COMPONENT[a.componentType];
    const bv = json.bufferViews[a.bufferView];
    const stride = bv.byteStride || info.size;
    const base = (bv.byteOffset || 0) + (a.byteOffset || 0);
    if (stride === info.size && base % info.size === 0) {
      if (a.componentType === 5125) return new Uint32Array(bin, base, a.count).slice();
      if (a.componentType === 5123) return Uint32Array.from(new Uint16Array(bin, base, a.count));
      if (a.componentType === 5121) return Uint32Array.from(new Uint8Array(bin, base, a.count));
    }
    const out = new Uint32Array(a.count);
    for (let k = 0; k < a.count; k++) out[k] = dv[info.get](base + k * stride, true);
    return out;
  }

  return { readAttr, readIndices };
}
