// Walks the glTF node tree: builds the three.js hierarchy and lists every mesh primitive with the node that places it.
import { THREE as T } from '../archive_three.js';

export function buildNodes(json, geometries) {
  const insts = [];

  function build(i) {
    const n = json.nodes[i], o = new T.Object3D();
    if (n.matrix) { o.matrix.fromArray(n.matrix); o.matrix.decompose(o.position, o.quaternion, o.scale); }
    else {
      if (n.translation) o.position.fromArray(n.translation);
      if (n.rotation) o.quaternion.fromArray(n.rotation);
      if (n.scale) o.scale.fromArray(n.scale);
    }
    if (n.mesh !== undefined) {
      json.meshes[n.mesh].primitives.forEach((_, pi) => {
        const rec = geometries.get(n.mesh, pi);
        if (rec) insts.push({ node: o, rec });
      });
    }
    (n.children || []).forEach((c) => o.add(build(c)));
    return o;
  }

  const nodes = json.nodes || [];
  const sc = json.scenes && json.scenes[json.scene || 0];
  let sceneNodes;
  if (sc && sc.nodes) sceneNodes = sc.nodes;
  else {
    const child = {};
    nodes.forEach((n) => (n.children || []).forEach((c) => { child[c] = 1; }));
    sceneNodes = nodes.map((_, i) => i).filter((i) => !child[i]);
  }

  const root = new T.Group();
  sceneNodes.forEach((i) => root.add(build(i)));
  root.updateMatrixWorld(true);
  return { root, insts };
}
