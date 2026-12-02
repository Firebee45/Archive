import { THREE, OrbitControls } from './archive_three.js';
import { createAxes } from './archive_axes.js';

export function createViewer(host, { backgroundColor = 0x000000 } = {}) {
  const element = document.createElement('div');
  element.className = 'glbv';
  const canvas = document.createElement('canvas');
  const overlay = document.createElement('div');
  overlay.className = 'glbv-labels';
  overlay.setAttribute('aria-hidden', 'true');
  element.append(canvas, overlay);
  host.appendChild(element);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(backgroundColor, 1);
  renderer.outputEncoding = THREE.sRGBEncoding;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.01, 2000);
  camera.position.set(14, 12, 16);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.screenSpacePanning = true;

  const key = new THREE.DirectionalLight(0xffedcf, 0.82);
  key.position.set(-1.0, 1.0, 0.0);
  const fill = new THREE.DirectionalLight(0xa9c8ed, 0.07);
  fill.position.set(1.0, 0.15, -0.65);
  scene.add(
    new THREE.AmbientLight(0xffffff, 0.14),
    new THREE.HemisphereLight(0xdceeff, 0x514536, 0.30),
    key, fill
  );

  let width = 1, height = 1, home = null, model = null, dirty = true, frame = 0;
  const axes = createAxes({ scene, camera, overlay, getSize: () => ({ w: width, h: height }) });

  function resize() {
    width = Math.max(1, element.clientWidth);
    height = Math.max(1, element.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    dirty = true;
  }
  const observer = new ResizeObserver(resize);
  observer.observe(element);
  resize();

  function fitDepthRange() {
    if (!home) return;
    const d = camera.position.distanceTo(controls.target);
    const near = Math.max(d * 0.02, home.radius * 1e-4), far = d + home.radius * 200;
    if (Math.abs(near - camera.near) > camera.near * 0.01 || Math.abs(far - camera.far) > camera.far * 0.01) {
      camera.near = near; camera.far = far;
      camera.updateProjectionMatrix();
    }
  }

  function resetView() {
    const r = home.radius;
    controls.target.copy(home.center);
    camera.position.set(home.center.x - r * 1.1, home.center.y + r * 0.9, home.center.z + r * 1.35);    controls.update();
  }

  controls.addEventListener('change', () => { dirty = true; });

  function tick() {
    frame = requestAnimationFrame(tick);
    controls.update();
    if (!dirty) return;
    dirty = false;
    fitDepthRange();
    renderer.render(scene, camera);
    axes.update();
  }
  tick();

  function setModel(kit, labels) {
    if (model) { scene.remove(model.root); model.dispose(); }
    model = kit;
    scene.add(kit.root);

    const box = new THREE.Box3().setFromObject(kit.root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const radius = Math.max(size.x, size.y, size.z, 0.001);
    home = { center, radius };
    axes.build(kit.root, box, size);
    axes.addLabels(labels);
    camera.near = Math.max(radius / 1000, 0.001);
    camera.far = radius * 200;
    camera.updateProjectionMatrix();
    resetView();
    dirty = true;
  }

  function dispose() {
    cancelAnimationFrame(frame);
    observer.disconnect();
    controls.dispose();
    axes.clear();
    if (model) model.dispose();
    renderer.dispose();
    element.remove();
  }

  return { element, canvas, setModel, dispose };
}