let loading = null;

export function loadWasm() {
  if (!loading) {
    loading = (async () => {
      try {
        const mod = await import('../../wasm/voxel_culler.js');
        await mod.default();
        return mod;
      } catch (_) {
        return null;
      }
    })();
  }
  return loading;
}
