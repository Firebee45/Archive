// Public entry of the GLB reader: bytes in, a cleaned-up three.js group out.
import { parseGLB } from './archive_glb_container.js';
import { createAccessorReader } from './archive_glb_accessors.js';
import { loadTextures } from './archive_glb_textures.js';
import { createMaterials } from './archive_glb_materials.js';
import { createGeometries } from './archive_glb_geometry.js';
import { buildNodes } from './archive_glb_nodes.js';
import { cullScene } from '../cull/archive_cull_index.js';

export async function loadGLB(buf, wasm) {
  const { json, bin } = parseGLB(buf);
  const reader = createAccessorReader(json, bin);

  // Materials say which textures to load; they look the finished textures up lazily.
  let textures = null;
  const materials = createMaterials(json, (ti) => textures.get(ti));
  textures = await loadTextures(json, bin, materials.textureIndices());

  const geometries = createGeometries(json, reader);
  const { root, insts } = buildNodes(json, geometries);
  cullScene({ root, insts, materials, textures, wasm });

  return {
    root,
    dispose() {
      root.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
      geometries.dispose();
      materials.dispose();
      textures.dispose();
    }
  };
}
