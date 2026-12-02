import { createClassifier } from './archive_cull_classify.js';
import { jsCull } from './archive_cull_js_cull.js';
import { wasmCull } from './archive_cull_wasm_cull.js';
import { rawMeshes } from './archive_cull_mesh.js';

export function cullScene({ root, insts, materials, textures, wasm }) {
  const ctx = { materials, ...createClassifier(textures, materials) };
  let meshes = null;

  if (wasm && insts.length >= 1) {
    try { meshes = wasmCull(insts, ctx, wasm); }
    catch (err) { console.warn('Rust culler failed, using the JS culler:', err); }
  }
  if (!meshes) {
    try { meshes = jsCull(insts, ctx); }
    catch (err) {
      console.error('Face clean-up skipped:', err);
      meshes = rawMeshes(insts, materials);
    }
  }
  meshes.forEach((m) => root.add(m));
}
