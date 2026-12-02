// X / Y / Z axis bars along the model's bounding box (from its front-left-bottom corner), each with a label giving
// the size on that axis, in the file's units (blocks for a Bloxelizer export).
import { THREE } from './archive_three.js';

export function createAxes({ scene, camera, overlay, getSize }) {
  let group = null, labels = [], model = null, origin = null, gap = 0, texts = [];
  const tmp = new THREE.Vector3(), ray = new THREE.Raycaster();

  function clear() {
    if (group) {
      scene.remove(group);
      group.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
      group = null;
    }
    labels.forEach((l) => l.el.remove());
    labels = [];
    texts.forEach((m) => {
      scene.remove(m);
      m.geometry.dispose(); m.material.map.dispose(); m.material.dispose();
    });
    texts = [];
  }

  function build(root, box, size) {
    clear();
    model = root;
    const r2 = (v) => Math.round(v * 100) / 100;
    // Sit just outside the model's edges so the bars aren't buried in the outer blocks.
    gap = Math.max(size.x, size.y, size.z, 0.001) * 0.003;
    origin = new THREE.Vector3(box.min.x - gap, box.min.y - gap, box.max.z + gap);
    const thick = Math.max(size.x, size.y, size.z, 0.001) * 0.002;
    const defs = [
      { n: 'X', color: '#ff2d2d', dir: new THREE.Vector3(1, 0, 0), len: size.x },
      { n: 'Y', color: '#32ff32', dir: new THREE.Vector3(0, 1, 0), len: size.y },
      { n: 'Z', color: '#3d78ff', dir: new THREE.Vector3(0, 0, -1), len: size.z }
    ];
    group = new THREE.Group();
    defs.forEach((d) => {
      const geo = new THREE.CylinderGeometry(thick, thick, Math.max(d.len, 0.0001), 10);
      // Normal depth testing: blocks in front of a bar hide it.
      const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(d.color).convertSRGBToLinear() });
      const bar = new THREE.Mesh(geo, mat);
      bar.frustumCulled = false;
      if (d.n === 'X') bar.rotation.z = Math.PI / 2;
      if (d.n === 'Z') bar.rotation.x = Math.PI / 2;
      const mid = origin.clone().addScaledVector(d.dir, d.len / 2);   // bars run along the edges, away from the corner
      bar.position.copy(mid);
      group.add(bar);
      const el = document.createElement('div');
      el.className = 'glbv-axlbl';
      el.style.color = d.color;
      el.textContent = d.n + ' ' + r2(d.len);
      overlay.appendChild(el);
      labels.push({ el, pos: mid, gap });
    });
    scene.add(group);
  }

  // Call after every render: puts each label on its bar, and fades it when a solid part of the model is in front.
  function update() {
    if (!labels.length) return;
    const { w, h } = getSize();
    // Solid parts of the model that can hide a label (translucent glass / water don't).
    const blockers = [];
    if (model) model.children.forEach((m) => { if (m.visible && m.isMesh && !m.material.transparent) blockers.push(m); });
    labels.forEach((l) => {
      let ok = false, hidden = false;
      tmp.copy(l.pos).project(camera);
      ok = tmp.z > -1 && tmp.z < 1;
      if (ok) {
        l.el.style.transform = 'translate(' + ((tmp.x * 0.5 + 0.5) * w) + 'px,' + ((-tmp.y * 0.5 + 0.5) * h) + 'px) translate(-50%,-50%)';
        const dist = camera.position.distanceTo(l.pos);
        ray.set(camera.position, l.pos.clone().sub(camera.position).normalize());
        ray.near = camera.near; ray.far = Math.max(dist - l.gap * 2, 0);
        hidden = blockers.length > 0 && ray.intersectObjects(blockers, false).length > 0;
      }
      l.el.style.display = ok ? '' : 'none';
      l.el.style.opacity = hidden ? '0.25' : '1';
    });
  }

  // World-space text. It does not turn to face the camera: it sits at x,y,z (blocks from the axes corner, 0,0,0)
  // with a fixed rotation [rx, ry, rz] in degrees and a size (height of the label in blocks).
  // list: [{ text: 'Door', rgb: [255, 200, 0], x: 2, y: 1, z: 3, rot: [0, 90, 0], size: 1 }]
  function addLabels(list) {
    if (!origin) return;
    (list || []).forEach((t) => {
      const [r, g, b] = t.rgb || [255, 255, 255];
      const colour = 'rgb(' + r + ',' + g + ',' + b + ')';
      const px = 64, pad = 20;
      const font = '500 ' + px + "px 'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
      const measure = document.createElement('canvas').getContext('2d');
      measure.font = font;
      const cv = document.createElement('canvas');
      cv.width = Math.ceil(measure.measureText(t.text).width) + pad * 2;
      cv.height = px + pad * 2;
      const c = cv.getContext('2d');
      c.fillStyle = 'rgba(0,0,0,0.7)'; c.fillRect(0, 0, cv.width, cv.height);
      c.strokeStyle = colour; c.lineWidth = 4; c.strokeRect(2, 2, cv.width - 4, cv.height - 4);
      c.font = font; c.fillStyle = colour; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(t.text, cv.width / 2, cv.height / 2);

      const tex = new THREE.CanvasTexture(cv);
      tex.encoding = THREE.sRGBEncoding;
      tex.generateMipmaps = false;
      tex.minFilter = THREE.LinearFilter;
      const h = t.size || 1;
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(h * cv.width / cv.height, h),
        new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false })
      );
      mesh.position.copy(origin).add(new THREE.Vector3(t.x || 0, t.y || 0, -(t.z || 0)));
      const rot = t.rot || [0, 0, 0], rad = Math.PI / 180;
      mesh.rotation.set(rot[0] * rad, rot[1] * rad, rot[2] * rad);
      mesh.renderOrder = 2;
      scene.add(mesh);
      texts.push(mesh);
    });
  }

  return { build, update, clear, addLabels };
}