// Splits a binary glTF (.glb) into its JSON description and its binary buffer.
const MAGIC = 0x46546C67;       // "glTF"
const CHUNK_JSON = 0x4E4F534A;  // "JSON"
const CHUNK_BIN = 0x004E4942;   // "BIN\0"

export function parseGLB(buf) {
  if (buf.byteLength < 20) throw new Error('This file is too small to be a .glb.');
  const head = new DataView(buf);
  if (head.getUint32(0, true) !== MAGIC) {
    const first = String.fromCharCode(new Uint8Array(buf, 0, 1)[0]);
    throw new Error(first === '{' ? 'This is a .gltf text file. Export a single .glb file instead.' : 'This is not a .glb file.');
  }
  let json = null, bin = null, off = 12;
  while (off + 8 <= buf.byteLength) {
    const len = head.getUint32(off, true), type = head.getUint32(off + 4, true), start = off + 8;
    if (type === CHUNK_JSON && !json) json = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, start, len)));
    else if (type === CHUNK_BIN && !bin) bin = buf.slice(start, start + len);
    off = start + len;
  }
  if (!json) throw new Error('This .glb has no scene data.');
  return { json, bin };
}
