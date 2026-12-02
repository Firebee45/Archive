use crate::archive_quad::Quad;

pub struct Scan {
    pub quads: Vec<Quad>,
    pub used: Vec<bool>,
}

fn bounds(pos: &[f32]) -> ([f32; 3], [f32; 3]) {
    let mut lo = [f32::INFINITY; 3];
    let mut hi = [f32::NEG_INFINITY; 3];
    for i in (0..pos.len()).step_by(3) {
        for c in 0..3 {
            let v = pos[i + c];
            if v < lo[c] { lo[c] = v; }
            if v > hi[c] { hi[c] = v; }
        }
    }
    (lo, hi)
}

pub fn tolerance(pos: &[f32]) -> f32 {
    let (lo, hi) = bounds(pos);
    let ext_max = (hi[0] - lo[0]).max(hi[1] - lo[1]).max(hi[2] - lo[2]).max(1e-6);
    ext_max * 2e-5
}

pub fn find_quads(
    pos: &[f32],
    indices: &[u32],
    cls_per_tri: &[u8],
    kind_per_tri: &[u32],
    group_ends: &[u32],
    eps: f32,
) -> Scan {
    let tri_count = indices.len() / 3;
    let mut quads: Vec<Quad> = Vec::with_capacity(tri_count / 2);
    let mut used = vec![false; tri_count];

    let mut g = 0usize;
    let mut t = 0usize;
    while t + 1 < tri_count {
        while g < group_ends.len() && t >= group_ends[g] as usize { g += 1; }
        let end = if g < group_ends.len() { group_ends[g] as usize } else { tri_count };
        if t + 1 >= end { t += 1; continue; }   // last triangle of a primitive has no partner
        let tris = [
            indices[t * 3], indices[t * 3 + 1], indices[t * 3 + 2],
            indices[(t + 1) * 3], indices[(t + 1) * 3 + 1], indices[(t + 1) * 3 + 2],
        ];
        let mut mn = [f32::INFINITY; 3];
        let mut mx = [f32::NEG_INFINITY; 3];
        for &vid in &tris {
            let b = (vid as usize) * 3;
            for c in 0..3 {
                let v = pos[b + c];
                if v < mn[c] { mn[c] = v; }
                if v > mx[c] { mx[c] = v; }
            }
        }

        let mut flat_axis: Option<u8> = None;
        let mut flat_count = 0;
        for c in 0..3u8 {
            if mx[c as usize] - mn[c as usize] <= eps {
                flat_count += 1;
                flat_axis = Some(c);
            }
        }

        if let Some(axis) = flat_axis {
            if flat_count == 1 {
                let u = ((axis + 1) % 3) as usize;
                let v = ((axis + 2) % 3) as usize;
                let a = axis as usize;
                if mx[u] - mn[u] > eps && mx[v] - mn[v] > eps {
                    let i0 = (tris[0] as usize) * 3;
                    let i1 = (tris[1] as usize) * 3;
                    let i2 = (tris[2] as usize) * 3;
                    let cross = (pos[i1 + u] - pos[i0 + u]) * (pos[i2 + v] - pos[i0 + v])
                              - (pos[i1 + v] - pos[i0 + v]) * (pos[i2 + u] - pos[i0 + u]);
                    if cross.abs() > 1e-12 {
                        let sign: i8 = if cross > 0.0 { 1 } else { -1 };
                        quads.push(Quad {
                            axis,
                            sign,
                            plane: 0.5 * (mn[a] + mx[a]),
                            p0: mn[u],
                            p1: mx[u],
                            q0: mn[v],
                            q1: mx[v],
                            cls: cls_per_tri[t],
                            kind: kind_per_tri[t],
                            t0: t,
                            t1: t + 1,
                            culled: false,
                        });
                        used[t] = true;
                        used[t + 1] = true;
                        t += 2;
                        continue;
                    }
                }
            }
        }
        t += 1;
    }
    Scan { quads, used }
}
