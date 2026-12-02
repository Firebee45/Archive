use crate::archive_quad::{contains_2d, Quad};

const NIL: u32 = u32::MAX;
const MAX_SPAN: i32 = 6;
struct Entry { id: u32, next: u32, tag: u32 }
struct Geo { margin: f32, w: f32, inv_w: f32, inv_c: f32, off: f32 }

impl Geo {
    #[inline(always)]
    fn bucket(&self, plane: f32) -> i32 { (plane * self.inv_w).floor() as i32 }
    #[inline(always)]
    fn cell(&self, x: f32) -> i32 { (x * self.inv_c + self.off).floor() as i32 }
}

#[inline(always)]
fn hash_key(axis: u8, bucket: i32, cx: i32, cy: i32) -> u64 {
    const K: u64 = 0x9E37_79B9_7F4A_7C15;
    let mut h = (axis as u64 + 1).wrapping_mul(K) ^ (bucket as u32 as u64);
    h = h.wrapping_mul(K) ^ (cx as u32 as u64);
    h = h.wrapping_mul(K) ^ (cy as u32 as u64);
    h = h.wrapping_mul(K);
    h ^ (h >> 29)
}

#[inline]
fn for_each_key(q: &Quad, g: &Geo, mut f: impl FnMut(u64)) -> bool {
    let b = g.bucket(q.plane);
    let lo = b as f32 * g.w;
    let mut bs = [b, 0, 0];
    let mut nb = 1;
    if q.plane - lo <= g.margin { bs[nb] = b - 1; nb += 1; }
    if lo + g.w - q.plane <= g.margin { bs[nb] = b + 1; nb += 1; }
    let c0 = g.cell(q.p0 - g.margin);
    let c1 = g.cell(q.p1 + g.margin);
    let d0 = g.cell(q.q0 - g.margin);
    let d1 = g.cell(q.q1 + g.margin);
    let big = c1 - c0 >= MAX_SPAN || d1 - d0 >= MAX_SPAN;
    for &bk in &bs[..nb] {
        if big {
            f(hash_key(q.axis, bk, i32::MIN, i32::MIN));
        } else {
            for cx in c0..=c1 {
                for cy in d0..=d1 {
                    f(hash_key(q.axis, bk, cx, cy));
                }
            }
        }
    }
    big
}

#[inline(always)]
fn hides(j: &Quad, jn: usize, i: &Quad, inn: usize, eps: f32) -> bool {
    if j.axis != i.axis || (i.plane - j.plane).abs() > eps { return false; }
    if i.sign == -j.sign {
        (j.cls == 0 || (i.cls == 2 && j.cls == 2 && i.kind == j.kind)) && contains_2d(j, i, eps)
    } else {
        j.cls == 0 && jn > inn && contains_2d(j, i, eps)
    }
}

pub fn mark_hidden(quads: &mut [Quad], eps: f32) {
    let n = quads.len();
    if n < 2 { return; }
    let step = (n / 4096).max(1);
    let mut sizes: Vec<f32> = quads.iter().step_by(step)
        .map(|q| (q.p1 - q.p0).max(q.q1 - q.q0)).collect();
    sizes.sort_unstable_by(|a, b| a.partial_cmp(b).unwrap_or(std::cmp::Ordering::Equal));
    let c = (sizes[sizes.len() / 2] * 2.0).max(eps * 16.0);
    let w = eps * 64.0;
    let g = Geo { margin: eps * 2.0, w, inv_w: 1.0 / w, inv_c: 1.0 / c, off: 0.3719 };
    let mut total = 0usize;
    let mut any_big = false;
    for q in quads.iter() {
        if q.cls == 1 { continue; }
        any_big |= for_each_key(q, &g, |_| total += 1);
    }

    let cap = total.max(16).next_power_of_two();
    let mask = cap - 1;
    let mut heads = vec![NIL; cap];
    let mut entries: Vec<Entry> = Vec::with_capacity(total);
    for (id, q) in quads.iter().enumerate() {
        if q.cls == 1 { continue; }
        for_each_key(q, &g, |h| {
            let slot = (h as usize) & mask;
            entries.push(Entry { id: id as u32, next: heads[slot], tag: (h >> 32) as u32 });
            heads[slot] = (entries.len() - 1) as u32;
        });
    }

    let mut hidden = vec![false; n];
    {
        let qs: &[Quad] = &*quads;
        let find = |i: usize, h: u64| -> bool {
            let tag = (h >> 32) as u32;
            let mut e = heads[(h as usize) & mask];
            while e != NIL {
                let en = &entries[e as usize];
                if en.tag == tag && hides(&qs[en.id as usize], en.id as usize, &qs[i], i, eps) {
                    return true;
                }
                e = en.next;
            }
            false
        };
        for i in 0..n {
            let q = &qs[i];
            let b = g.bucket(q.plane);
            let cx = g.cell(0.5 * (q.p0 + q.p1));
            let cy = g.cell(0.5 * (q.q0 + q.q1));
            hidden[i] = find(i, hash_key(q.axis, b, cx, cy))
                || (any_big && find(i, hash_key(q.axis, b, i32::MIN, i32::MIN)));
        }
    }
    for (q, h) in quads.iter_mut().zip(hidden) { q.culled |= h; }
}

pub fn surviving_indices(quads: &[Quad], used: &[bool], indices: &[u32]) -> Vec<u32> {
    let mut out = Vec::with_capacity(indices.len());
    let mut push_tri = |tri: usize| {
        out.push(indices[tri * 3]);
        out.push(indices[tri * 3 + 1]);
        out.push(indices[tri * 3 + 2]);
    };
    for q in quads {
        if !q.culled {
            push_tri(q.t0);
            push_tri(q.t1);
        }
    }
    for (tri, &is_used) in used.iter().enumerate() {
        if !is_used {
            push_tri(tri);
        }
    }
    out
}
