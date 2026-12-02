#[derive(Clone, Copy)]
pub struct Quad {
    pub axis: u8,
    pub sign: i8,
    pub plane: f32,
    pub p0: f32,
    pub p1: f32,
    pub q0: f32,
    pub q1: f32,
    pub cls: u8,
    pub kind: u32,
    pub t0: usize,
    pub t1: usize,
    pub culled: bool,
}

#[inline]
pub fn contains_2d(outer: &Quad, inner: &Quad, eps: f32) -> bool {
    outer.p0 <= inner.p0 + eps
        && outer.p1 >= inner.p1 - eps
        && outer.q0 <= inner.q0 + eps
        && outer.q1 >= inner.q1 - eps
}
