import { THREE as T } from '../archive_three.js';

const FILTER = {
  9728: T.NearestFilter, 9729: T.LinearFilter, 9984: T.NearestMipmapNearestFilter,
  9985: T.LinearMipmapNearestFilter, 9986: T.NearestMipmapLinearFilter, 9987: T.LinearMipmapLinearFilter
};
const WRAP = { 33071: T.ClampToEdgeWrapping, 33648: T.MirroredRepeatWrapping, 10497: T.RepeatWrapping };

export async function loadTextures(json, bin, textureIndices) {
  const bitmaps = {}, texCache = {}, pixCache = {}, alphaMemo = {};

  async function getBitmap(i) {
    if (bitmaps[i] !== undefined) return bitmaps[i];
    const im = (json.images || [])[i];
    let bytes = null;
    if (im && im.bufferView !== undefined && bin) {
      const bv = json.bufferViews[im.bufferView];
      bytes = new Uint8Array(bin, bv.byteOffset || 0, bv.byteLength);
    } else if (im && im.uri && im.uri.indexOf('data:') === 0) {
      const s = atob(im.uri.slice(im.uri.indexOf(',') + 1));
      bytes = new Uint8Array(s.length);
      for (let k = 0; k < s.length; k++) bytes[k] = s.charCodeAt(k);
    }
    if (!bytes) return (bitmaps[i] = null);
    const blob = new Blob([bytes], { type: im.mimeType || 'image/png' });
    let bmp;
    try { bmp = await createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); }
    catch (e) { bmp = await createImageBitmap(blob); }
    return (bitmaps[i] = bmp);
  }

  async function loadTexture(ti) {
    if (texCache[ti] !== undefined) return texCache[ti];
    const t = (json.textures || [])[ti];
    const bmp = t && t.source !== undefined ? await getBitmap(t.source) : null;
    if (!bmp) return (texCache[ti] = null);
    const s = t.sampler !== undefined && json.samplers ? json.samplers[t.sampler] : null;
    const tex = new T.Texture(bmp);
    tex.magFilter = s && FILTER[s.magFilter] ? FILTER[s.magFilter] : T.NearestFilter;
    tex.minFilter = s && FILTER[s.minFilter] ? FILTER[s.minFilter] : T.NearestFilter;
    tex.wrapS = s && WRAP[s.wrapS] ? WRAP[s.wrapS] : T.RepeatWrapping;
    tex.wrapT = s && WRAP[s.wrapT] ? WRAP[s.wrapT] : T.RepeatWrapping;
    tex.generateMipmaps = tex.minFilter !== T.NearestFilter && tex.minFilter !== T.LinearFilter;
    tex.flipY = false;
    tex.encoding = T.sRGBEncoding;
    tex.needsUpdate = true;
    return (texCache[ti] = tex);
  }

  for (const ti of textureIndices) await loadTexture(ti);

  function getPixels(ti) {
    if (pixCache[ti] !== undefined) return pixCache[ti];
    const t = (json.textures || [])[ti];
    const bmp = t && t.source !== undefined ? bitmaps[t.source] : null;
    let res = null;
    if (bmp) {
      try {
        const cv = document.createElement('canvas');
        cv.width = bmp.width; cv.height = bmp.height;
        const cx = cv.getContext('2d', { willReadFrequently: true });
        cx.drawImage(bmp, 0, 0);
        res = { w: bmp.width, h: bmp.height, d: cx.getImageData(0, 0, bmp.width, bmp.height).data };
      } catch (e) { res = null; }
    }
    return (pixCache[ti] = res);
  }

  function minAlpha(ti, u0, u1, v0, v1) {
    const px = ti === undefined ? null : getPixels(ti);
    if (!px) return 255;
    const cl = (v, m) => Math.max(0, Math.min(m - 1, v));
    const x0 = cl(Math.floor(u0 * px.w + 1e-3), px.w), x1 = cl(Math.max(Math.floor(u0 * px.w + 1e-3), Math.ceil(u1 * px.w - 1e-3) - 1), px.w);
    const y0 = cl(Math.floor(v0 * px.h + 1e-3), px.h), y1 = cl(Math.max(Math.floor(v0 * px.h + 1e-3), Math.ceil(v1 * px.h - 1e-3) - 1), px.h);
    const memo = px.memo || (px.memo = new Map());
    const key = ((x0 * 8192 + x1) * 8192 + y0) * 8192 + y1;
    const hit = memo.get(key);
    if (hit !== undefined) return hit;
    let mn = 255;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const a = px.d[(y * px.w + x) * 4 + 3]; if (a < mn) mn = a; }
    memo.set(key, mn);
    return mn;
  }

  return {
    get: (ti) => texCache[ti] || null,
    getPixels,
    minAlpha,
    dispose() { Object.keys(texCache).forEach((k) => { if (texCache[k]) texCache[k].dispose(); }); }
  };
}
