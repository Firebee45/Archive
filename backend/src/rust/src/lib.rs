mod archive_cull;
mod archive_quad;
mod archive_scan;

use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn cull_coplanar_quads(
    pos: &[f32],
    indices: &[u32],
    cls_per_tri: &[u8],
    kind_per_tri: &[u32],
    group_ends: &[u32],
) -> Vec<u32> {
    if indices.len() / 3 == 0 {
        return Vec::new();
    }
    let eps = archive_scan::tolerance(pos);
    let mut found = archive_scan::find_quads(pos, indices, cls_per_tri, kind_per_tri, group_ends, eps);
    archive_cull::mark_hidden(&mut found.quads, eps);
    archive_cull::surviving_indices(&found.quads, &found.used, indices)
}
