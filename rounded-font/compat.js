/* Weight compatibility.
   The five Thmanyah Sans weights were exported as separate static fonts, so the same
   glyph is often drawn with a different number of points in each weight. A weight
   axis needs every weight to share one point structure. This pass makes them
   compatible WITHOUT changing any shape:
     1. match each contour across weights (by position and size), fix direction;
     2. find anchors (corners, else horizontal/vertical extremes) and line them up
        across weights with a cyclic sequence alignment;
     3. map each weight's outline onto the reference by arc length between anchors;
     4. split every weight's curves at the union of all weights' points.
   Splitting a Bézier never changes its shape, so each weight still renders exactly as
   drawn — it just gains points so the weights correspond one-to-one. */
(function (global) {
  const R = global.Rounder;
  let lastError = '';
  const fail = msg => { lastError = msg; return null; };
  const V = {
    sub: (a, b) => ({ x: a.x - b.x, y: a.y - b.y }), len: a => Math.hypot(a.x, a.y),
    lerp: (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }),
  };
  const toCubic = s => s.type === 'C' ? s : { type: 'C', p0: s.p0, c1: V.lerp(s.p0, s.p1, 1 / 3), c2: V.lerp(s.p0, s.p1, 2 / 3), p1: s.p1 };
  const cubicAt = (s, t) => { const m = 1 - t; return {
    x: m*m*m*s.p0.x + 3*m*m*t*s.c1.x + 3*m*t*t*s.c2.x + t*t*t*s.p1.x,
    y: m*m*m*s.p0.y + 3*m*m*t*s.c1.y + 3*m*t*t*s.c2.y + t*t*t*s.p1.y }; };
  function split(q, t) {
    const a = V.lerp(q.p0, q.c1, t), b = V.lerp(q.c1, q.c2, t), c = V.lerp(q.c2, q.p1, t),
          d = V.lerp(a, b, t), e = V.lerp(b, c, t), f = V.lerp(d, e, t);
    return [{ type: 'C', p0: q.p0, c1: a, c2: d, p1: f }, { type: 'C', p0: f, c1: e, c2: c, p1: q.p1 }];
  }
  // arc length table per cubic
  function lenTable(s, N = 32) { const t = [0]; let p = s.p0, a = 0; for (let i = 1; i <= N; i++) { const q = cubicAt(s, i / N); a += V.len(V.sub(q, p)); t.push(a); p = q; } return t; }
  function tAt(tbl, d) { const N = tbl.length - 1; if (d <= 0) return 0; if (d >= tbl[N]) return 1;
    for (let i = 1; i <= N; i++) if (tbl[i] >= d) { const f = (d - tbl[i - 1]) / ((tbl[i] - tbl[i - 1]) || 1); return (i - 1 + f) / N; } return 1; }

  function prepContour(c) {
    const segs = c.map(toCubic).filter(s => V.len(V.sub(s.p1, s.p0)) > 1e-6 || V.len(V.sub(s.c1, s.p0)) > 1e-6);
    const tbls = segs.map(s => lenTable(s)), lens = tbls.map(t => t[t.length - 1]);
    const total = lens.reduce((a, b) => a + b, 0) || 1, starts = [];
    let acc = 0; for (const L of lens) { starts.push(acc / total); acc += L; }
    // per on-curve point: arc position, tangent in/out, turn
    const n = segs.length, pts = [];
    for (let i = 0; i < n; i++) {
      const ti = R.segTangent(segs[(i - 1 + n) % n], true), to = R.segTangent(segs[i], false);
      const turn = Math.acos(Math.max(-1, Math.min(1, ti.x * to.x + ti.y * to.y)));
      pts.push({ s: starts[i], p: segs[i].p0, ti, to, turn });
    }
    let area = 0; for (const s of segs) for (let k = 0; k < 4; k++) { const a = cubicAt(s, k / 4), b = cubicAt(s, (k + 1) / 4); area += a.x * b.y - b.x * a.y; }
    let cx = 0, cy = 0; for (const s of segs) { cx += s.p0.x; cy += s.p0.y; }
    return { segs, tbls, lens, total, starts, pts, area: area / 2, cen: { x: cx / n, y: cy / n } };
  }
  function reverseContour(c) {
    return c.slice().reverse().map(s => s.type === 'C'
      ? { type: 'C', p0: s.p1, c1: s.c2, c2: s.c1, p1: s.p0 } : { type: 'L', p0: s.p1, p1: s.p0 });
  }
  // anchors: corners; for smooth contours, axis extremes
  function anchors(P) {
    let a = P.pts.map((p, i) => ({ ...p, i })).filter(p => p.turn > 20 * Math.PI / 180);
    if (a.length < 2) {
      a = P.pts.map((p, i) => ({ ...p, i })).filter(p => Math.abs(p.to.x) > 0.985 || Math.abs(p.to.y) > 0.985);
    }
    if (a.length < 2) a = P.pts.map((p, i) => ({ ...p, i }));
    return a;
  }
  const angDiff = (u, v) => Math.acos(Math.max(-1, Math.min(1, u.x * v.x + u.y * v.y)));
  // cyclic alignment of anchor sequences A (ref) and B; returns matched pairs [ia, ib]
  function align(A, B) {
    const cost = (a, b, ds) => angDiff(a.ti, b.ti) + angDiff(a.to, b.to) + 0.6 * Math.abs(a.turn - b.turn) + 6 * ds;
    let best = null;
    for (let off = 0; off < B.length; off++) {
      // B rotated so B[off] pairs with A[0]; arc shift so their positions coincide
      const shift = B[off].s - A[0].s;
      const pos = b => ((b.s - shift) % 1 + 1) % 1;
      const Br = B.slice(off).concat(B.slice(0, off));
      const n = A.length, m = Br.length, INF = 1e9;
      const D = Array.from({ length: n + 1 }, () => new Float64Array(m + 1).fill(INF)), Pm = Array.from({ length: n + 1 }, () => new Int8Array(m + 1));
      D[0][0] = 0;
      const SKIP = 1.2;
      for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
        if (i > 0 && j > 0) { const ds = Math.abs(A[i - 1].s - pos(Br[j - 1])); const c = D[i - 1][j - 1] + cost(A[i - 1], Br[j - 1], Math.min(ds, 1 - ds)); if (c < D[i][j]) { D[i][j] = c; Pm[i][j] = 1; } }
        if (i > 0 && D[i - 1][j] + SKIP < D[i][j]) { D[i][j] = D[i - 1][j] + SKIP; Pm[i][j] = 2; }
        if (j > 0 && D[i][j - 1] + SKIP < D[i][j]) { D[i][j] = D[i][j - 1] + SKIP; Pm[i][j] = 3; }
      }
      if (!best || D[n][m] < best.cost) {
        const pairs = []; let i = n, j = m;
        while (i > 0 || j > 0) { const k = Pm[i][j]; if (k === 1) { pairs.push([A[i - 1], Br[j - 1]]); i--; j--; } else if (k === 2) i--; else j--; }
        best = { cost: D[n][m], pairs: pairs.reverse() };
      }
    }
    // keep only monotone pairs (cyclic, starting from the first)
    const out = []; let lastA = -1, lastB = -1;
    const baseB = best.pairs.length ? best.pairs[0][1].s : 0;
    for (const [a, b] of best.pairs) {
      const sb = ((b.s - baseB) % 1 + 1) % 1;
      if (a.s > lastA && sb > lastB) { out.push([a, b]); lastA = a.s; lastB = sb; }
    }
    return { pairs: out, cost: best.cost };
  }
  // piecewise-linear cyclic map ref-param → other-param through anchor pairs
  function makeMap(pairs) {
    const pa = pairs.map(p => p[0].s), pb = pairs.map(p => p[1].s), k = pairs.length;
    return s => {
      for (let i = 0; i < k; i++) {
        const a0 = pa[i], a1 = i + 1 < k ? pa[i + 1] : pa[0] + 1;
        const ss = s < a0 ? s + 1 : s;
        if (ss >= a0 && ss <= a1) {
          const b0 = pb[i]; let b1 = i + 1 < k ? pb[i + 1] : pb[0]; if (b1 <= b0) b1 += 1;
          const f = (ss - a0) / ((a1 - a0) || 1);
          return ((b0 + f * (b1 - b0)) % 1 + 1) % 1;
        }
      }
      return s;
    };
  }
  function invertMap(fwd) { // numeric inverse on a fine grid (monotone cyclic)
    const N = 2000, grid = []; for (let i = 0; i < N; i++) grid.push([i / N, fwd(i / N)]);
    return s => {
      let best = 0, bd = 9; for (const [a, b] of grid) { let d = Math.abs(b - s); d = Math.min(d, 1 - d); if (d < bd) { bd = d; best = a; } }
      return best;
    };
  }
  /* Split a prepared contour at the given params (this weight's arc positions, in
     cyclic order; the first is the new start). Every original on-curve point must be
     one of the breaks (positions within 0.3% snap onto it), so each output piece lies
     inside a single original segment and the shape is reproduced exactly. */
  function resample(P, params) {
    // params: [{ s, vtx }] in output order; vtx = index of this weight's own on-curve
    // point (exact), or null for a cut at arc position s inside a segment
    const n = P.segs.length;
    const norm = s => ((s % 1) + 1) % 1;
    const locs = params.map((p, k) => {
      if (p.vtx != null) return { seg: p.vtx, t: 0, k };
      let d = norm(p.s) * P.total;
      for (let i = 0; i < n; i++) {
        if (d <= P.lens[i] || i === n - 1) {
          let t = tAt(P.tbls[i], Math.min(d, P.lens[i]));
          t = Math.min(Math.max(t, 1e-4), 1 - 1e-4); // never land exactly on a vertex
          return { seg: i, t, k };
        }
        d -= P.lens[i];
      }
    });
    for (let i = 0; i < n; i++) if (!locs.some(l => l.seg === i && l.t === 0)) return fail('own vertex ' + i + ' of ' + n + ' not a break');
    const order = locs.slice().sort((a, b) => a.seg - b.seg || a.t - b.t);
    const pieces = [];
    for (let i = 0; i < order.length; i++) {
      const a = order[i], b = order[(i + 1) % order.length];
      const seg = P.segs[a.seg];
      if (b.seg === a.seg && b.t - a.t < 1e-7 && i + 1 < order.length) {
        // two breaks on the same spot → a zero-length piece (never a duplicate curve)
        const p = a.t === 0 ? seg.p0 : cubicAt(seg, a.t);
        pieces.push({ q: { type: 'C', p0: p, c1: p, c2: p, p1: p }, k: a.k });
        continue;
      }
      const tb = (b.seg === a.seg && b.t > a.t) ? b.t : 1;
      let q = seg;
      if (tb < 1) q = split(q, tb)[0];
      if (a.t > 0) q = split(q, a.t / tb)[1];
      pieces.push({ q, k: a.k });
    }
    // output in the requested order (params order == contour order, starting at k=0)
    const start = pieces.findIndex(p => p.k === 0);
    const out = pieces.slice(start).concat(pieces.slice(0, start)).map(p => p.q);
    for (let i = 0; i < out.length; i++) out[i].p0 = out[(i - 1 + out.length) % out.length].p1;
    return out;
  }

  /* glyphs: { weight: commands }, ref: weight name. Returns { weight: commands } with an
     identical structure, or null if the glyph can't be matched. */
  function make(glyphs, ref) {
    const ws = Object.keys(glyphs);
    const C = {}; for (const w of ws) C[w] = R.toContours(glyphs[w]);
    const nc = C[ref].length;
    if (ws.some(w => C[w].length !== nc)) return fail('contour count differs');
    if (!nc) return glyphs;
    // NOTE: no shortcut for glyphs whose point counts already match — their contours
    // may be listed in a different order (e.g. '!' dot/stem) or start at a different
    // point, which would twist a weight blend. Every glyph is matched and aligned.
    const Pref = C[ref].map(prepContour);
    let bb = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
    for (const c of C[ref]) for (const s of c) { bb.x0 = Math.min(bb.x0, s.p0.x); bb.x1 = Math.max(bb.x1, s.p0.x); bb.y0 = Math.min(bb.y0, s.p0.y); bb.y1 = Math.max(bb.y1, s.p0.y); }
    const scale = Math.max(bb.x1 - bb.x0, bb.y1 - bb.y0) || 1;
    // 1. match contours to the reference. Every weight grows, so compare RELATIVE
    //    measures: each contour's share of the glyph's total area and its centre
    //    relative to that weight's own bounding box; then take the best overall
    //    assignment (lowest-cost pairs first), not a greedy pass in order.
    const rel = (Ps, cs) => {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, tot = 0;
      for (const c of cs) for (const s of c) { x0 = Math.min(x0, s.p0.x); x1 = Math.max(x1, s.p0.x); y0 = Math.min(y0, s.p0.y); y1 = Math.max(y1, s.p0.y); }
      for (const p of Ps) tot += Math.abs(p.area);
      const W = (x1 - x0) || 1, H = (y1 - y0) || 1;
      return Ps.map(p => ({ cx: (p.cen.x - x0) / W, cy: (p.cen.y - y0) / H, a: Math.abs(p.area) / (tot || 1), sign: Math.sign(p.area) }));
    };
    const Rref = rel(Pref, C[ref]);
    const matched = {};
    for (const w of ws) {
      if (w === ref) { matched[w] = C[w]; continue; }
      const P = C[w].map(prepContour), Rw = rel(P, C[w]);
      const pairs = [];
      Rref.forEach((r, i) => Rw.forEach((q, j) => {
        const cost = Math.hypot(r.cx - q.cx, r.cy - q.cy) + Math.abs(Math.log((q.a || 1e-9) / (r.a || 1e-9))) * 1.0 + (r.sign !== q.sign ? 0.5 : 0);
        pairs.push({ i, j, cost });
      }));
      const M = Array.from({ length: nc }, () => new Array(nc).fill(0));
      for (const p of pairs) M[p.i][p.j] = p.cost;
      let ofRef = new Array(nc).fill(-1);
      if (nc <= 7) {
        // best overall assignment (lowest TOTAL cost) — exhaustive for small glyphs
        let best = Infinity; const perm = [], used = new Array(nc).fill(false);
        const rec = (i, acc) => {
          if (acc >= best) return;
          if (i === nc) { best = acc; ofRef = perm.slice(); return; }
          for (let j = 0; j < nc; j++) if (!used[j]) { used[j] = true; perm[i] = j; rec(i + 1, acc + M[i][j]); used[j] = false; }
        };
        rec(0, 0);
      } else {
        pairs.sort((a, b) => a.cost - b.cost);
        const usedW = new Set();
        for (const p of pairs) if (ofRef[p.i] < 0 && !usedW.has(p.j)) { ofRef[p.i] = p.j; usedW.add(p.j); }
      }
      matched[w] = ofRef.map((j, i) => Math.sign(P[j].area) !== Math.sign(Pref[i].area) ? reverseContour(C[w][j]) : C[w][j]);
    }
    // 2–4. per contour: align anchors, map, union breaks, resample
    const result = {}; for (const w of ws) result[w] = [];
    for (let k = 0; k < nc; k++) {
      const P = {}; for (const w of ws) P[w] = prepContour(matched[w][k]);
      const Aref = anchors(P[ref]);
      const fwd = {}, inv = {};
      for (const w of ws) {
        if (w === ref) { fwd[w] = s => s; inv[w] = s => s; continue; }
        const al = align(Aref, anchors(P[w]));
        if (al.pairs.length >= 2) { fwd[w] = makeMap(al.pairs); inv[w] = invertMap(fwd[w]); continue; }
        // smooth contour with too few anchors (rings, bowls): align by arc length,
        // starting from the point nearest the reference start (relative to the contour box)
        const box = Pp => { let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const p of Pp.pts) { x0 = Math.min(x0, p.p.x); x1 = Math.max(x1, p.p.x); y0 = Math.min(y0, p.p.y); y1 = Math.max(y1, p.p.y); } return { x0, y0, W: (x1 - x0) || 1, H: (y1 - y0) || 1 }; };
        const br = box(P[ref]), bw = box(P[w]), r0 = P[ref].pts[0].p;
        const rx = (r0.x - br.x0) / br.W, ry = (r0.y - br.y0) / br.H;
        let bestS = 0, bd = Infinity;
        for (let i = 0; i <= 400; i++) { const s = i / 400; const pt = (() => { let d = s * P[w].total; for (let j = 0; j < P[w].segs.length; j++) { if (d <= P[w].lens[j] || j === P[w].segs.length - 1) return cubicAt(P[w].segs[j], tAt(P[w].tbls[j], Math.min(d, P[w].lens[j]))); d -= P[w].lens[j]; } })();
          const e = Math.hypot((pt.x - bw.x0) / bw.W - rx, (pt.y - bw.y0) / bw.H - ry); if (e < bd) { bd = e; bestS = s; } }
        const off = bestS - P[ref].pts[0].s;
        fwd[w] = s => ((s + off) % 1 + 1) % 1; inv[w] = s => ((s - off) % 1 + 1) % 1;
      }
      // Every weight's own points, in reference params. Points from DIFFERENT weights
      // that land close together are the same feature → one group. A weight's own
      // points never merge with each other, so none is lost.
      const items = [];
      for (const w of ws) P[w].pts.forEach((p, i) => items.push({ w, i, r: ((inv[w](p.s) % 1) + 1) % 1 }));
      items.sort((a, b) => a.r - b.r);
      const groups = [];
      for (const it of items) {
        const g = groups[groups.length - 1];
        if (g && it.r - g.r0 < 0.006 && !g.m[it.w]) { g.m[it.w] = it; }
        else groups.push({ r0: it.r, m: { [it.w]: it } });
      }
      // a group spanning the wrap-around: merge last into first when compatible
      if (groups.length > 1) {
        const f = groups[0], l = groups[groups.length - 1];
        if (1 - l.r0 + f.r0 < 0.006 && Object.keys(l.m).every(w => !f.m[w])) { Object.assign(f.m, l.m); groups.pop(); }
      }
      for (const g of groups) g.r = g.m[ref] ? g.m[ref].r : Object.values(g.m).reduce((a, it) => a + it.r, 0) / Object.keys(g.m).length;
      groups.sort((a, b) => a.r - b.r);
      // start at the group holding the reference's first anchor point
      let startG = groups.findIndex(g => g.m[ref] && g.m[ref].i === Aref[0].i); if (startG < 0) startG = 0;
      const order = groups.slice(startG).concat(groups.slice(0, startG));
      for (const w of ws) {
        const params = order.map(g => g.m[w] ? { s: P[w].pts[g.m[w].i].s, vtx: g.m[w].i } : { s: fwd[w](g.r), vtx: null });
        const r = resample(P[w], params); if (!r) { lastError += ' (' + w + ', contour ' + k + ')'; return null; }
        result[w].push(r);
      }
    }
    // verify identical segment counts
    for (let k = 0; k < nc; k++) if (ws.some(w => result[w][k].length !== result[ref][k].length)) return fail('segment counts differ after resampling');
    const out = {}; for (const w of ws) out[w] = toCommands(result[w]);
    return out;
  }
  function toCommands(contours) {
    const cmds = [];
    for (const c of contours) {
      cmds.push({ type: 'M', x: c[0].p0.x, y: c[0].p0.y });
      for (const s of c) cmds.push({ type: 'C', x1: s.c1.x, y1: s.c1.y, x2: s.c2.x, y2: s.c2.y, x: s.p1.x, y: s.p1.y });
      cmds.push({ type: 'Z' });
    }
    return cmds;
  }
  global.Compat = { make, get lastError() { return lastError; } };
})(window);
