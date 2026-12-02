import { createViewer } from './archive_viewer.js';
import { loadGLB } from './glb/archive_glb_index.js';
import { loadWasm } from './archive_wasm.js';

async function readBuffer(file) {
  if (typeof file === 'string') {
    const res = await fetch(file);
    if (!res.ok) throw new Error('Could not load ' + file + ' (' + res.status + ')');
    return res.arrayBuffer();
  }
  if (file instanceof ArrayBuffer) return file;
  return file.arrayBuffer();
}

export async function renderBuild(file, target = document.body, { labels = [], backgroundColor = 0x000000 } = {}) {
  const host = typeof target === 'string' ? document.querySelector(target) : target;
  if (!host) throw new Error('renderBuild: target not found (' + target + ')');

  const viewer = createViewer(host, { backgroundColor });
  try {
    const [buf, wasm] = await Promise.all([readBuffer(file), loadWasm()]);
    viewer.setModel(await loadGLB(buf, wasm), labels);
  } catch (err) {
    viewer.dispose();
    throw err;
  }
  return viewer;
}

export default renderBuild;