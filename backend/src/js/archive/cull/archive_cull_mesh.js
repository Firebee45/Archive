import { THREE as T } from '../archive_three.js';

export function buildMesh(geometry, rec, materials) {
  const mesh = new T.Mesh(geometry, materials.get(rec.mat, rec.hasColor));
  mesh.frustumCulled = false;
  if (materials.isBlend(rec.mat)) mesh.renderOrder = 1;
  return mesh;
}

export function rawMeshes(insts, materials) {
  return insts.map((ins) => {
    const mesh = buildMesh(ins.rec.geo, ins.rec, materials);
    mesh.matrixAutoUpdate = false;
    mesh.matrix.copy(ins.node.matrixWorld);
    return mesh;
  });
}
