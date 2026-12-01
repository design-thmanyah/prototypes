/* Rounding engine — modelled on how SF Arabic Rounded is built:
     • dots are separate circles (merged dot pairs/triples are split apart)
     • stroke ends become full round caps, as wide as the stroke
     • concave joins stay sharp (inner radius defaults to 0)
     • micro-segments in the source are cleaned out first
   Every glyph is built twice with identical structure:
     base   (ROND 0)   ≈ the original drawing
     design (ROND 100) = fully rounded
   Any ROND value is a straight blend of the two, which is exactly how the
   exported variable font interpolates. */
(function (global) {
  const V = {
    sub: (a, b) => ({ x: a.x - b.x, y: a.y - b.y }),
    add: (a, b) => ({ x: a.x + b.x, y: a.y + b.y }),
    mul: (a, s) => ({ x: a.x * s, y: a.y * s }),
    len: a => Math.hypot(a.x, a.y),
    norm: a => { const l = Math.hypot(a.x, a.y) || 1; return { x: a.x / l, y: a.y / l }; },
    lerp: (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }),
    eq: (a, b) => Math.abs(a.x - b.x) < 1e-6 && Math.abs(a.y - b.y) < 1e-6,
    dot: (a, b) => a.x * b.x + a.y * b.y,
    cross: (a, b) => a.x * b.y - a.y * b.x,
  };
  const cubicAt = (s, t) => { const m = 1 - t; return {
    x: m*m*m*s.p0.x + 3*m*m*t*s.c1.x + 3*m*t*t*s.c2.x + t*t*t*s.p1.x,
    y: m*m*m*s.p0.y + 3*m*m*t*s.c1.y + 3*m*t*t*s.c2.y + t*t*t*s.p1.y }; };

  function segTangent(s, atEnd) {
    if (s.type === 'L') { const d = V.sub(s.p1, s.p0); return V.len(d) > 1e-9 ? V.norm(d) : null; }
    const c = atEnd ? [V.sub(s.p1, s.c2), V.sub(s.p1, s.c1), V.sub(s.p1, s.p0)]
                    : [V.sub(s.c1, s.p0), V.sub(s.c2, s.p0), V.sub(s.p1, s.p0)];
    for (const v of c) if (V.len(v) > 1e-6) return V.norm(v);
    return null;
  }
  const tan = (s, atEnd) => segTangent(s, atEnd) || { x: 1, y: 0 };
  const N = 24;
  function arcTable(s) {
    if (s._tbl) return s._tbl;
    const tbl = [0]; let prev = s.p0, acc = 0;
    for (let i = 1; i <= N; i++) { const p = cubicAt(s, i / N); acc += V.len(V.sub(p, prev)); tbl.push(acc); prev = p; }
    return (s._tbl = tbl);
  }
  const segLen = s => s.type === 'L' ? V.len(V.sub(s.p1, s.p0)) : arcTable(s)[N];
  function tAtLen(s, d) {
    if (s.type === 'L') return d / (segLen(s) || 1);
    const tbl = arcTable(s);
    for (let i = 1; i <= N; i++) if (tbl[i] >= d) { const f = (d - tbl[i-1]) / ((tbl[i] - tbl[i-1]) || 1); return (i - 1 + f) / N; }
    return 1;
  }
  function split(q, t) {
    const a = V.lerp(q.p0, q.c1, t), b = V.lerp(q.c1, q.c2, t), c = V.lerp(q.c2, q.p1, t),
          d = V.lerp(a, b, t), e = V.lerp(b, c, t), f = V.lerp(d, e, t);
    return [{ type: 'C', p0: q.p0, c1: a, c2: d, p1: f }, { type: 'C', p0: f, c1: e, c2: c, p1: q.p1 }];
  }
  function subCubic(s, t0, t1) {
    let q = s;
    if (t1 < 1) q = split(q, t1)[0];
    if (t0 > 0) q = split(q, t1 > 0 ? t0 / t1 : 0)[1];
    return q;
  }
  function frameAt(s, d) {
    if (s.type === 'L') { const L = segLen(s) || 1; return { p: V.lerp(s.p0, s.p1, Math.min(1, d / L)), t: tan(s, false), u: d / L }; }
    const u = Math.max(0, Math.min(1, tAtLen(s, d)));
    const m = 1 - u, dv = {
      x: 3*m*m*(s.c1.x-s.p0.x) + 6*m*u*(s.c2.x-s.c1.x) + 3*u*u*(s.p1.x-s.c2.x),
      y: 3*m*m*(s.c1.y-s.p0.y) + 6*m*u*(s.c2.y-s.c1.y) + 3*u*u*(s.p1.y-s.c2.y) };
    const t = V.len(dv) > 1e-6 ? V.norm(dv) : tan(s, u > 0.5);
    return { p: cubicAt(s, u), t, u };
  }

  /* ---------- parsing ---------- */
  function toContours(cmds, keepZero = false) {
    const out = []; let cur = null, pen = null, start = null;
    const close = () => {
      if (cur && cur.length) {
        if (!V.eq(pen, start)) cur.push({ type: 'L', p0: pen, p1: start });
        const c = keepZero ? cur : cur.filter(s => segLen(s) > 1e-3); if (c.length) out.push(c);
      }
      cur = null;
    };
    for (const c of cmds) {
      if (c.type === 'M') { close(); cur = []; pen = start = { x: c.x, y: c.y }; }
      else if (c.type === 'L') { const p = { x: c.x, y: c.y }; cur.push({ type: 'L', p0: pen, p1: p }); pen = p; }
      else if (c.type === 'Q') { const q = { x: c.x1, y: c.y1 }, p = { x: c.x, y: c.y };
        cur.push({ type: 'C', p0: pen, c1: V.lerp(pen, q, 2/3), c2: V.lerp(p, q, 2/3), p1: p }); pen = p; }
      else if (c.type === 'C') { const p = { x: c.x, y: c.y };
        cur.push({ type: 'C', p0: pen, c1: { x: c.x1, y: c.y1 }, c2: { x: c.x2, y: c.y2 }, p1: p }); pen = p; }
      else if (c.type === 'Z') close();
    }
    close();
    return out;
  }
  function signedArea(contour) {
    let a = 0;
    for (const s of contour) {
      const pts = s.type === 'L' ? [s.p0, s.p1] : [0, .25, .5, .75, 1].map(t => cubicAt(s, t));
      for (let i = 0; i < pts.length - 1; i++) a += pts[i].x * pts[i+1].y - pts[i+1].x * pts[i].y;
    }
    return a / 2;
  }

  /* ---------- 1. clean the source ----------
     Removes micro-segments (a few units long — drawing leftovers that block a
     proper radius) and merges collinear runs of lines. */
  function prep(contours, upm, frozen = () => false) {
    const minLen = upm * 0.008;
    return contours.map(c => {
      let segs = c.map(s => ({ ...s }));
      for (let guard = 0; guard < 40; guard++) {
        let changed = false;
        for (let i = 0; i < segs.length && segs.length > 3; i++) {
          if (segLen(segs[i]) >= minLen || frozen(segs[i].p0) || frozen(segs[i].p1)) continue;
          const n = segs.length, prev = segs[(i - 1 + n) % n], next = segs[(i + 1) % n];
          const d = V.sub(prev.p1, next.p0), nn = { ...next, p0: prev.p1 };
          if (nn.type === 'C') nn.c1 = V.add(next.c1, d);
          delete nn._tbl;
          segs.splice(i, 1); segs[i % segs.length] = nn; changed = true; break;
        }
        for (let i = 0; i < segs.length && segs.length > 3 && !changed; i++) {
          const a = segs[i], b = segs[(i + 1) % segs.length];
          if (a.type !== 'L' || b.type !== 'L' || frozen(a.p1)) continue;
          const ta = segTangent(a, true), tb = segTangent(b, false);
          if (ta && tb && V.dot(ta, tb) > Math.cos(0.6 * Math.PI / 180)) {
            const m = { type: 'L', p0: a.p0, p1: b.p1 };
            if (i + 1 < segs.length) segs.splice(i, 2, m); else { segs.splice(i, 1, m); segs.shift(); }
            changed = true;
          }
        }
        if (!changed) break;
      }
      return segs;
    }).filter(c => c.length >= 2);
  }

  /* ---------- 2. dots ----------
     A dot cluster is a small all-line contour made of diamonds (one, or two/three
     merged into one contour). Each tip of a diamond is a ~90° convex corner; its
     centre lies half a diagonal inward along the corner's bisector. Tips vote for
     centres; every vertex must lie inside one of the found diamonds. */
  // Dots aren't always standard size (heavy weights shrink dots that sit inside a
  // bowl, e.g. چ), so first measure this cluster's own diamond — its longest edge is
  // a full side — and fall back to the font's standard dot.
  // a cubic whose handles sit on its chord is a straight line (weight-compatible
  // outlines store every segment as a cubic)
  function isStraight(s) {
    if (s.type === 'L') return true;
    const d = V.sub(s.p1, s.p0), L = V.len(d); if (L < 1e-6) return V.len(V.sub(s.c1, s.p0)) < 0.5 && V.len(V.sub(s.c2, s.p0)) < 0.5;
    const off = q => Math.abs(V.cross(d, V.sub(q, s.p0))) / L;
    return off(s.c1) < 0.5 && off(s.c2) < 0.5;
  }
  function dotCluster(c, stdHalf, ink) {
    c = c.filter(s => segLen(s) > 1e-3);
    if (c.some(s => !isStraight(s))) return null;
    const maxEdge = Math.max(...c.map(segLen)), own = maxEdge / Math.SQRT2;
    for (const h of [own, stdHalf]) {
      if (!h) continue;
      if (stdHalf && h > stdHalf * 1.8) continue; // dot-sized only (a big ◆ symbol is not a dot)
      const centers = dotCenters(c, h, ink);
      if (centers) return { centers, half: h };
    }
    return null;
  }
  const DOT_SCALE = 1.10;
  function dotCenters(c, half, ink) {
    if (!half || c.some(s => !isStraight(s))) return null;
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const s of c) { x0 = Math.min(x0, s.p0.x); x1 = Math.max(x1, s.p0.x); y0 = Math.min(y0, s.p0.y); y1 = Math.max(y1, s.p0.y); }
    if (Math.max(x1 - x0, y1 - y0) > half * 2 * 3.4 || Math.min(x1 - x0, y1 - y0) < half * 1.2) return null;
    const sign = Math.sign(signedArea(c)) || 1;
    if (sign !== ink) return null; // a counter, not a dot
    const n = c.length, votes = [];
    for (let i = 0; i < n; i++) {
      const tin = tan(c[(i - 1 + n) % n], true), tout = tan(c[i], false);
      const phi = Math.acos(Math.max(-1, Math.min(1, V.dot(tin, tout))));
      const convex = Math.sign(V.cross(tin, tout)) === sign;
      if (convex && phi > 70 * Math.PI / 180 && phi < 110 * Math.PI / 180) {
        const out = V.norm(V.sub(tin, tout));
        votes.push(V.sub(c[i].p0, V.mul(out, half)));
      }
    }
    const centers = [];
    for (const v of votes) {
      const hit = centers.find(k => V.len(V.sub(k.p, v)) < half * 0.35);
      if (hit) { hit.p = V.lerp(hit.p, v, 1 / (hit.n + 1)); hit.n++; } else centers.push({ p: v, n: 1 });
    }
    const good = centers.filter(k => k.n >= 2).map(k => k.p);
    if (!good.length) return null;
    // every vertex must sit inside (or on) one of the diamonds
    for (const s of c) {
      if (!good.some(k => Math.abs(s.p0.x - k.x) + Math.abs(s.p0.y - k.y) <= half * 1.08)) return null;
    }
    // real dots are axis-aligned diamonds: ≥2 of each diamond's 4 tips must be actual
    // outline points (rejects slanted shapes such as acute/grave accents) …
    const tipTol = half * 0.12, AX = [{ x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }];
    for (const k of good) {
      const hits = AX.filter(u => c.some(s => V.len(V.sub(s.p0, V.add(k, V.mul(u, half)))) <= tipTol)).length;
      if (hits < 2) return null;
    }
    // … and the contour's area must match the diamonds (merged dots overlap a little)
    const area = Math.abs(signedArea(c)), one = 2 * half * half;
    if (area > good.length * one * 1.05 || area < good.length * one * 0.7) return null;
    // SF Arabic Rounded keeps a clear gap between dots (~21% of a dot). Where our
    // merged dots sit closer, spread them from the cluster's centre to that gap.
    if (good.length > 1) {
      const D = half * Math.SQRT2 * DOT_SCALE, want = D * 1.21;
      let minDist = Infinity;
      for (let i = 0; i < good.length; i++) for (let j = i + 1; j < good.length; j++) minDist = Math.min(minDist, V.len(V.sub(good[i], good[j])));
      if (minDist < want) {
        const k = want / minDist, cen = V.mul(good.reduce((a, p) => V.add(a, p), { x: 0, y: 0 }), 1 / good.length);
        for (let i = 0; i < good.length; i++) good[i] = V.add(cen, V.mul(V.sub(good[i], cen), k));
      }
    }
    return good.sort((a, b) => a.x - b.x || a.y - b.y);
  }
  // one dot, same structure for diamond (base) and circle (design)
  /* One dot, built so ANY blend between diamond (ROND 0) and circle (ROND 100) is a
     clean, convex rounded diamond. A 4-point diamond and a 4-point circle blend into a
     pinched star (pointed tips, caved-in sides). Instead the dot has 8 segments:
       • 4 corner arcs, one per diamond tip — size zero at the tip in the diamond,
         a 90° quarter of the circle in the design;
       • 4 sides — the full straight diamond side in the diamond, shrunk to nothing
         (at the 45° point) in the design.
     Halfway, every tip is a partly grown arc joined by shorter straight sides — the
     same way all our other corners blend. */
  function dotContour(cen, half, R, sign, round) {
    const dirs = [{ x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }];
    if (sign < 0) dirs.reverse();
    const rot = (u, a) => ({ x: u.x * Math.cos(a) - u.y * Math.sin(a), y: u.x * Math.sin(a) + u.y * Math.cos(a) });
    const tipAng = Math.PI / 4 * sign;          // ±45° from a tip to the side's midpoint (travel direction)
    const k = (4 / 3) * Math.tan(Math.PI / 8) * R; // cubic handle for a 90° arc
    const segs = [];
    for (let j = 0; j < 4; j++) {
      const u = dirs[j], tip = V.add(cen, V.mul(u, half));
      const a0 = rot(u, -tipAng), a1 = rot(u, tipAng);        // arc ends on the circle
      const A = V.add(cen, V.mul(a0, R)), B = V.add(cen, V.mul(a1, R));
      const tA = V.mul({ x: -a0.y, y: a0.x }, sign), tB = V.mul({ x: -a1.y, y: a1.x }, sign);
      // corner arc around this tip
      segs.push(round
        ? { type: 'C', p0: A, c1: V.add(A, V.mul(tA, k)), c2: V.sub(B, V.mul(tB, k)), p1: B }
        : { type: 'C', p0: tip, c1: tip, c2: tip, p1: tip });
      // side from this tip to the next one
      const nextTip = V.add(cen, V.mul(dirs[(j + 1) % 4], half));
      segs.push(round
        ? { type: 'C', p0: B, c1: B, c2: B, p1: B }
        : { type: 'C', p0: tip, c1: V.lerp(tip, nextTip, 1 / 3), c2: V.lerp(tip, nextTip, 2 / 3), p1: nextTip });
    }
    for (let i = 0; i < segs.length; i++) segs[i].p0 = segs[(i - 1 + segs.length) % segs.length].p1;
    return segs;
  }

  /* ---------- joins ----------
     Arabic letters connect by OVERLAP: the connecting stroke reaches past the glyph
     edge into its neighbour, and the neighbour's join is shaped to receive it (SF
     Arabic Rounded uses square-ended connectors the same way). Inside a joining zone
     nothing may change — not rounded, not cleaned — or the seam opens a notch.
     opts.joinLeft / opts.joinRight say which sides of this glyph actually connect
     (from its joining form: initial → left, final → right, medial → both); the zone
     covers the baseline band from 70 units inside that edge to 70 units beyond it.
     Without that knowledge, fall back to the edge itself plus the overlap beyond it. */
  function joinTest(opts) {
    if (!opts.protectJoins || !(opts.advance > 0)) return () => false;
    // band height = this weight's connecting stroke (measured from tatweel) + margin
    const upm = opts.upm || 1000, tol = upm * 0.012, reach = upm * 0.07, top = opts.joinTop || upm * 0.13;
    const band = p => p.y >= -tol && p.y <= top;
    if (opts.joinLeft != null || opts.joinRight != null) {
      return p => band(p) && ((opts.joinLeft && p.x >= -reach && p.x <= reach) ||
                              (opts.joinRight && p.x >= opts.advance - reach && p.x <= opts.advance + reach));
    }
    return p => band(p) && ((p.x >= -reach && p.x <= tol) || (p.x >= opts.advance - tol && p.x <= opts.advance + reach));
  }

  /* ---------- 3. corners ---------- */
  function analyze(contours, opts, ink, forceMask) {
    const minA = opts.minAngle * Math.PI / 180;
    const tol = (opts.upm || 1000) * 0.012;
    // An Arabic join is a VERTICAL cut lying on the glyph's left or right edge, where
    // the connecting stroke continues into the next letter. Only those corners stay
    // sharp; a tail or terminal that merely reaches the edge is still rounded.
    const onEdgeX = x => Math.abs(x) <= tol || Math.abs(x - opts.advance) <= tol;
    const isJoinCut = s => s.type === 'L' && onEdgeX(s.p0.x) && onEdgeX(s.p1.x) &&
      Math.abs(s.p0.x - s.p1.x) <= tol && Math.abs(s.p1.y - s.p0.y) > tol;
    // the connecting stroke runs along the baseline (≈ 0 … 0.13 em); corners on the
    // edge inside that band are joins, corners outside it (tails, terminals) are not
    const joinTop = (opts.upm || 1000) * 0.13;
    // The joining zone. Letters connect by OVERLAP: the connecting stroke reaches past
    // the glyph edge into its neighbour (up to ~35 units in Thmanyah Sans; SF Arabic
    // Rounded does the same with square-ended connectors). Every corner in that zone —
    // just inside the edge or anywhere in the overlap beyond it — must stay exactly as
    // drawn, or the seam opens a notch. So: never round there.
    const inJoinBand = joinTest(opts);
    return contours.map((segs, ci) => {
      const n = segs.length, lens = segs.map(segLen), corners = [];
      const fm = forceMask && forceMask[ci];
      for (let i = 0; i < n; i++) {
        const prev = segs[(i - 1 + n) % n];
        const tin = tan(prev, true), tout = tan(segs[i], false);
        const phi = Math.acos(Math.max(-1, Math.min(1, V.dot(tin, tout))));
        // family builds: the corner set is shared by every weight (union), so a weight
        // where this point is nearly smooth still gets a (tiny) corner here
        if (fm ? !fm[i] : phi < minA) { corners.push(null); continue; }
        const convex = Math.sign(V.cross(tin, tout)) === ink;
        const kept = !!(opts.protectJoins && opts.advance > 0 &&
          inJoinBand(segs[i].p0));
        const phiC = Math.min(phi, Math.PI * 0.96);
        const target = kept ? 0 : (convex ? opts.outer : opts.inner);
        corners.push({ at: segs[i].p0, convex, kept, phi: phiC, t: Math.tan(phiC / 2), r: target, d: 0 });
      }
      // Share each RUN between neighbouring corners: a run is every segment from one
      // corner to the next (smooth joins inside it don't stop a fillet). Constraint:
      // r1·t1 + r2·t2 ≤ run length. Equal radii when space runs out make both arcs
      // part of one circle → true round caps, even when a terminal starts with a
      // short straight leg before its curve.
      // Flag notches (Arabic): a shallow concave notch (< 30°) right beside a sharp
      // convex corner is not a crotch between two strokes — it's where a little flag
      // (the start of ه / ة) tucks back into the bowl. Sharp, it reads as calligraphy;
      // rounded beside a round corner it leaves a knob with a dent. Blend it so the flag
      // melts into the bowl, the way SF Arabic Rounded's ه flows into its loop.
      if (!opts.stemHalf) {
        const capStemF = opts.capStem || 40, short = capStemF * 2 * 1.8;
        for (let i = 0; i < n; i++) {
          const c = corners[i];
          if (!c || c.convex || c.kept || c.phi >= 30 * Math.PI / 180) continue;
          const p = corners[(i - 1 + n) % n], q = corners[(i + 1) % n];
          const flagPrev = p && p.convex && !p.kept && p.phi >= 60 * Math.PI / 180 && lens[(i - 1 + n) % n] <= short;
          const flagNext = q && q.convex && !q.kept && q.phi >= 60 * Math.PI / 180 && lens[i] <= short;
          if (flagPrev || flagNext) { c.r = opts.outer; c.flag = true; }
        }
      }
      const idx = []; for (let i = 0; i < n; i++) if (corners[i]) idx.push(i);
      const runLen = (i, j) => { let L = 0, k = i; do { L += lens[k]; k = (k + 1) % n; } while (k !== j); return L; };
      // SF Rounded is drawn like a round-nib pen: a corner whose convex neighbour is
      // close (≈ one stroke away) is a STROKE END and becomes a full round cap; any
      // other outer corner (bottom-left of E/L, stem corners of B D P R) gets a radius
      // of half the stem, never more.
      const capStem = opts.stemHalf || opts.capStem;
      if (capStem && idx.length > 1) {
        // A stroke end turns the pen around: two neighbouring convex corners, close
        // together, turning ≥ 120° between them (90+90 for a square cut, 90+42 where
        // z's diagonal meets its bar). Each corner belongs to at most one end and the
        // strongest pairing wins — so t's stem top (90+90) claims its corner and the
        // shallow notch below it stays an ordinary corner. Gentle bends (< 30°) don't
        // interrupt a pairing.
        const capMax = capStem * 2 * 1.8, deg = Math.PI / 180; // widest real end: M's slanted top ≈ 1.67× stem
        const strong = idx.filter(ci => corners[ci].phi >= 30 * deg);
        const pairs = [];
        strong.forEach((ci, q) => {
          const ni = strong[(q + 1) % strong.length], a = corners[ci], b = corners[ni];
          if (a === b || !a.convex || !b.convex || a.kept || b.kept) return;
          const L = runLen(ci, ni), turn = a.phi + b.phi;
          if (L <= capMax && turn >= 120 * deg) pairs.push({ a, b, ia: ci, ib: ni, turn, L });
        });
        pairs.sort((p, q) => q.turn - p.turn || p.L - q.L);
        for (const p of pairs) if (!p.a.cap && !p.b.cap) { p.a.cap = p.b.cap = true; p.a.capEnd = { ia: p.ia, ib: p.ib }; }
        // A stroke end whose stroke runs straight back to a protected join is part of
        // the JOINT, not a free end — e.g. final ي's connecting stroke comes in from
        // the join and ends with an angled cut right where the previous letter sits.
        // Rounding/extending it puts a knob on the joint, so it stays as drawn.
        for (const p of pairs) {
          if (!p.a.capEnd) continue;
          const before = corners[(p.ia - 1 + n) % n], after = corners[(p.ib + 1) % n];
          if ((before && before.kept) || (after && after.kept)) {
            for (const c of [p.a, p.b]) { c.cap = false; c.capEnd = null; c.kept = true; c.joint = true; c.r = 0; }
          }
        }
        // Latin only (SF Pro Rounded's round-nib pen): other outer corners = half the stem
        if (opts.stemHalf) for (const ci of idx) { const c = corners[ci]; if (c.convex && !c.kept && !c.cap) c.r = Math.min(c.r, opts.cornerR); }
      }
      if (idx.length === 1) { const a = corners[idx[0]], L = runLen(idx[0], idx[0]) * 0.49; if (a.r * a.t > L) a.r = L / a.t; }
      for (let pass = 0; pass < 2 && idx.length > 1; pass++) {
        for (let q = 0; q < idx.length; q++) {
          const ia = idx[q], ib = idx[(q + 1) % idx.length], a = corners[ia], b = corners[ib];
          const L = runLen(ia, ib) * 0.999;
          if (a.r * a.t + b.r * b.t > L) {
            const ra = a.r, rb = b.r, cap = L / (a.t + b.t);
            a.r = Math.min(ra, cap); b.r = Math.min(rb, cap);
            if (a.r < cap) b.r = Math.min(rb, (L - a.r * a.t) / b.t);
            else if (b.r < cap) a.r = Math.min(ra, (L - b.r * b.t) / a.t);
          }
        }
      }
      for (const c of corners) if (c) { c.d = c.r * c.t; if (c.d < 0.5) { c.d = 0; c.r = 0; } }
      return corners;
    });
  }

  // build one contour; zero=true gives the base master (same structure, no rounding).
  // A fillet of length d may run through several segments: segments it swallows
  // whole collapse to the fillet's end point (kept, so both masters match).
  function construct(segs, corners, zero, fmask) {
    const n = segs.length, lens = segs.map(segLen), res = [];
    const cutS = new Array(n).fill(0), cutE = new Array(n).fill(0), collapse = new Array(n).fill(null);
    const fil = new Array(n).fill(null);
    for (let i = 0; i < n; i++) {
      const c = corners[i]; if (!c || !(fmask ? fmask[i] : c.d)) continue; // fmask: fillet in every weight if any weight rounds it
      const d = zero ? 0 : (c.d || 0);
      // forward from the corner (segments starting at vertex i)
      let rem = d, k = i;
      // zero-length pieces (from weight compatibility) have no direction: step over them
      for (let g = 0; g < n && (rem > lens[k] + 1e-6 || lens[k] < 1e-6) && corners[(k + 1) % n] == null; g++) { rem -= lens[k]; collapse[k] = 'B' + i; k = (k + 1) % n; }
      rem = Math.min(rem, lens[k]); cutS[k] = rem;
      const B = frameAt(segs[k], rem);
      // backward from the corner (segments ending at vertex i)
      rem = d; k = (i - 1 + n) % n;
      for (let g = 0; g < n && (rem > lens[k] + 1e-6 || lens[k] < 1e-6) && corners[k] == null; g++) { rem -= lens[k]; collapse[k] = 'A' + i; k = (k - 1 + n) % n; }
      rem = Math.min(rem, lens[k]); cutE[k] = rem;
      const A = frameAt(segs[k], Math.max(0, lens[k] - rem));
      fil[i] = { A, B, r: zero ? 0 : (c.r || 0) };
    }
    const degenerate = (s, p) => s.type === 'L' ? { type: 'L', p0: p, p1: p } : { type: 'C', p0: p, c1: p, c2: p, p1: p };
    for (let i = 0; i < n; i++) {
      const s = segs[i];
      if (collapse[i]) {
        const f = fil[+collapse[i].slice(1)];
        res.push(degenerate(s, collapse[i][0] === 'A' ? f.A.p : f.B.p));
      } else if (!cutS[i] && !cutE[i]) res.push(s);
      else {
        const L = lens[i], st = frameAt(s, cutS[i]), en = frameAt(s, Math.max(cutS[i], L - cutE[i]));
        res.push(s.type === 'L' ? { type: 'L', p0: st.p, p1: en.p } : subCubic(s, st.u, Math.max(st.u, en.u)));
      }
      const f = fil[(i + 1) % n];
      if (f) { // corner rounded in the design → fillet in both masters
        const { A, B } = f, tA = A.t, tB = B.t;
        const phi = Math.acos(Math.max(-1, Math.min(1, V.dot(tA, tB))));
        const h = (4 / 3) * Math.tan(phi / 4) * f.r;
        res.push({ type: 'C', p0: A.p, c1: V.add(A.p, V.mul(tA, h)), c2: V.sub(B.p, V.mul(tB, h)), p1: B.p });
      }
    }
    for (let i = 0; i < res.length; i++) res[i].p0 = res[(i - 1 + res.length) % res.length].p1;
    return res;
  }

  function contoursToCommands(contours) {
    const cmds = [];
    for (const c of contours) {
      if (!c.length) continue;
      cmds.push({ type: 'M', x: c[0].p0.x, y: c[0].p0.y });
      for (const s of c) {
        if (s.type === 'L') cmds.push({ type: 'L', x: s.p1.x, y: s.p1.y });
        else cmds.push({ type: 'C', x1: s.c1.x, y1: s.c1.y, x2: s.c2.x, y2: s.c2.y, x: s.p1.x, y: s.p1.y });
      }
      cmds.push({ type: 'Z' });
    }
    return cmds;
  }

  /* Stroke-end compensation (how Apple keeps weight when rounding: SF Arabic →
     SF Arabic Rounded keeps total ink at ×1.00 and pushes stroke ends outward by
     ~6–23 units). A round cap removes (1 − π/4)·w²/2 ≈ 0.107·w² of ink from a flat end
     of width w, so the design pushes each end outward by 0.107·w along the stroke:
     the letter keeps its length and its colour. Only the design (ROND 100) moves;
     the base master stays the original drawing, so structure is unchanged. */
  const END_GAIN = 1 - Math.PI / 4 / 1; // (1 − π/4) ≈ 0.2146 → ×½ below
  function extendEnds(segs, corners) {
    const n = segs.length, out = segs.map(s => ({ ...s, _tbl: undefined }));
    const mv = (p, d) => ({ x: p.x + d.x, y: p.y + d.y });
    for (let i = 0; i < n; i++) {
      const e = corners[i] && corners[i].capEnd; if (!e) continue;
      const ia = e.ia, ib = e.ib, sideIn = segs[(ia - 1 + n) % n], sideOut = segs[ib % n];
      const tA = tan(sideIn, true), tB = tan(sideOut, false);
      const u = V.norm(V.sub(tA, tB));                       // outward along the stroke
      const A = segs[ia].p0, B = segs[ib % n].p0;
      const w = Math.abs(V.cross(u, V.sub(B, A)));           // stroke width across the end
      const d = V.mul(u, END_GAIN / 2 * w);                  // 0.107·w
      // move the end: last point (and handle) of the incoming side, every segment of
      // the cap run, first point (and handle) of the outgoing side
      const si = (ia - 1 + n) % n;
      out[si].p1 = mv(out[si].p1, d); if (out[si].type === 'C') out[si].c2 = mv(out[si].c2, d);
      for (let k = ia; k !== ib % n; k = (k + 1) % n) {
        const s = out[k]; s.p0 = mv(s.p0, d); s.p1 = mv(s.p1, d);
        if (s.type === 'C') { s.c1 = mv(s.c1, d); s.c2 = mv(s.c2, d); }
      }
      const so = ib % n;
      out[so].p0 = mv(out[so].p0, d); if (out[so].type === 'C') out[so].c1 = mv(out[so].c1, d);
    }
    for (const s of out) delete s._tbl;
    return out;
  }

  /* opts: { outer, inner, minAngle, advance, upm, protectJoins, dotHalf, dots, rond } */
  // Dot size. A diamond turned into its inscribed circle loses weight; SF Pro
  // Rounded keeps Latin dots ≈1.15× the stem. With opts.minDot (Latin), a dot grows
  // to that size around the same centre — but never closer to the letter body or to
  // a neighbouring dot than a safe gap.
  function makeDots(clusters, regular, opts, ink) {
    const baseDots = [], designDots = [], bodyPts = [];
    if (opts.minDot) for (const c of regular) for (const s of c)
      for (let k = 0; k < 8; k++) { const t = k / 8; bodyPts.push(s.type === 'L' ? V.lerp(s.p0, s.p1, t) : cubicAt(s, t)); }
    for (const cl of clusters) {
      for (const p of cl.centers) {
        // Apple's rounded dots keep ~94–98% of the sharp dot's ink; the inscribed circle
        // keeps only 78.5%, so the design dot is 10% wider (≈96% of the ink)
        let R = cl.half / Math.SQRT2 * DOT_SCALE;
        if (opts.minDot) {
          const gap = (opts.stemHalf || R) * 0.6;
          let lim = Infinity;
          for (const q of bodyPts) lim = Math.min(lim, V.len(V.sub(q, p)) - gap);
          for (const o of cl.centers) if (o !== p) lim = Math.min(lim, V.len(V.sub(o, p)) / 2 * 0.83);
          R = Math.max(R, Math.min(opts.minDot / 2, lim));
        }
        baseDots.push(dotContour(p, cl.half, R, ink, false));
        designDots.push(dotContour(p, cl.half, R, ink, true));
      }
    }
    return { baseDots, designDots };
  }

  /* ---------- family build (weight axis) ----------
     Builds one glyph for several weights at once so every weight × roundness master
     has the SAME structure (needed to interpolate weight). Inputs must already be
     point-compatible across weights (see compat.js). Every structural decision is
     shared:
       • micro-segment cleanup — same pieces removed in every weight;
       • dots — a contour is a dot cluster only if it is one (same count) in all weights;
       • corners — the union of every weight's corners; a corner rounded in ANY weight
         gets a fillet in every weight (zero-size where that weight leaves it sharp). */
  // does the piece at index i sit at a concave turn (a crotch)? Removing a leftover
  // there would shift the crotch (nothing rounds it), so it is kept.
  function atConcave(segs, i, ink) {
    const n = segs.length, prev = segs[(i - 1 + n) % n], cur = segs[i], next = segs[(i + 1) % n];
    const t0 = tan(prev, true), t1 = tan(cur, false), t2 = tan(cur, true), t3 = tan(next, false);
    const turn = (a, b) => ({ c: V.cross(a, b), ang: Math.acos(Math.max(-1, Math.min(1, V.dot(a, b)))) });
    const a = turn(t0, t1), b = turn(t2, t3), lim = 10 * Math.PI / 180;
    return (a.ang > lim && Math.sign(a.c) !== ink) || (b.ang > lim && Math.sign(b.c) !== ink);
  }
  // only a leftover that forms a convex corner (blocking a round end, like ص's
  // spike) needs removing; a smooth sliver of curve is harmless and stays
  function atConvexCorner(segs, i, ink) {
    const n = segs.length, prev = segs[(i - 1 + n) % n], cur = segs[i], next = segs[(i + 1) % n];
    const t0 = tan(prev, true), t1 = tan(cur, false), t2 = tan(cur, true), t3 = tan(next, false), lim = 25 * Math.PI / 180;
    const ang = (a, b) => Math.acos(Math.max(-1, Math.min(1, V.dot(a, b))));
    return (ang(t0, t1) > lim && Math.sign(V.cross(t0, t1)) === ink) || (ang(t2, t3) > lim && Math.sign(V.cross(t2, t3)) === ink) || ang(t0, t3) > Math.PI * 0.75;
  }
  function prepFamily(C, ws, upm, frozen) {
    const inkSign = {};
    for (const w of ws) { let bi = 0, bA = 0; C[w].forEach((c, i) => { const a = Math.abs(signedArea(c)); if (a > bA) { bA = a; bi = i; } }); inkSign[w] = Math.sign(signedArea(C[w][bi])) || 1; }
    // a piece is a leftover if it is tiny in ANY weight and short (< 3× the threshold)
    // in all of them — e.g. ص's 1-unit spike, whose counterparts in other weights are
    // a few units long. Removing it shifts at most ~24 units, inside a rounded end.
    const minLen = upm * 0.008, need = 1;
    const nc = C[ws[0]].length;
    for (let k = 0; k < nc; k++) {
      for (let guard = 0; guard < 60; guard++) {
        const n = C[ws[0]][k].length; if (n <= 3) break;
        let hit = -1;
        for (let i = 0; i < n && hit < 0; i++) {
          const L = ws.map(w => segLen(C[w][k][i]));
          const micro = L.filter(l => l < minLen).length;
          if (micro >= need && Math.max(...L) < minLen * 3 &&
              !ws.some(w => frozen[w](C[w][k][i].p0) || frozen[w](C[w][k][i].p1)) &&
              !ws.some(w => atConcave(C[w][k], i, inkSign[w])) &&
              ws.some(w => atConvexCorner(C[w][k], i, inkSign[w]))) hit = i;
        }
        if (hit < 0) break;
        for (const w of ws) {
          const segs = C[w][k], m = segs.length, prev = segs[(hit - 1 + m) % m], next = segs[(hit + 1) % m];
          const d = V.sub(prev.p1, next.p0), nn = { ...next, p0: prev.p1 };
          if (nn.type === 'C') nn.c1 = V.add(next.c1, d);
          delete nn._tbl;
          segs.splice(hit, 1); segs[hit % segs.length] = nn;
        }
      }
    }
  }
  function buildFamily(cmdsMap, optsMap) {
    const ws = Object.keys(cmdsMap);
    const solo = () => { const out = {}; for (const w of ws) out[w] = build(cmdsMap[w], optsMap[w]); return out; };
    if (ws.length < 2) return solo();
    const C = {}; for (const w of ws) C[w] = toContours(cmdsMap[w], true).map(c => c.map(s => ({ ...s })));
    const sig = cs => cs.map(c => c.length).join(',');
    if (ws.some(w => sig(C[w]) !== sig(C[ws[0]]))) { const o = solo(); o.__incompatible = true; return o; }
    const w0 = ws[0], upm = optsMap[w0].upm || 1000, frozen = {};
    for (const w of ws) frozen[w] = joinTest(optsMap[w]);
    prepFamily(C, ws, upm, frozen);
    const nc = C[w0].length;
    if (!nc) { const o = {}; for (const w of ws) o[w] = { base: [], design: [], corners: [], dots: 0 }; return o; }
    // ink orientation from the same (largest) contour in every weight
    let bi = 0, bA = 0; C[w0].forEach((c, i) => { const a = Math.abs(signedArea(c)); if (a > bA) { bA = a; bi = i; } });
    const ink = {}; for (const w of ws) ink[w] = Math.sign(signedArea(C[w][bi])) || 1;
    // dots: shared decision
    const isDot = [], cls = {}; for (const w of ws) cls[w] = [];
    for (let k = 0; k < nc; k++) {
      const per = ws.map(w => optsMap[w].dots !== false ? dotCluster(C[w][k], optsMap[w].dotHalf, ink[w]) : null);
      const ok = per.every(c => c) && per.every(c => c.centers.length === per[0].centers.length);
      isDot.push(ok); ws.forEach((w, j) => cls[w].push(ok ? per[j] : null));
    }
    const regIdx = []; for (let k = 0; k < nc; k++) if (!isDot[k]) regIdx.push(k);
    const regular = {}; for (const w of ws) regular[w] = regIdx.map(k => C[w][k]);
    // corners: union across weights, then shared fillet mask
    const natural = {}; for (const w of ws) natural[w] = analyze(regular[w], optsMap[w], ink[w]);
    const mask = regIdx.map((k, ci) => regular[w0][ci].map((_, i) => ws.some(w => natural[w][ci][i] != null)));
    const corners = {}; for (const w of ws) corners[w] = analyze(regular[w], optsMap[w], ink[w], mask);
    const fmask = regIdx.map((k, ci) => regular[w0][ci].map((_, i) => ws.some(w => corners[w][ci][i] && corners[w][ci][i].d > 0)));
    const out = {};
    for (const w of ws) {
      const o = optsMap[w];
      const { baseDots, designDots } = makeDots(cls[w].filter(Boolean), regular[w], o, ink[w]);
      const base = regular[w].map((c, ci) => construct(c, corners[w][ci], true, fmask[ci])).concat(baseDots);
      const design = regular[w].map((c, ci) => construct(o.compensate === false ? c : extendEnds(c, corners[w][ci]), corners[w][ci], false, fmask[ci])).concat(designDots);
      out[w] = { base: contoursToCommands(base), design: contoursToCommands(design), corners: corners[w].flat().filter(Boolean), dots: designDots.length };
    }
    return out;
  }

  function build(cmds, opts) {
    const upm = opts.upm || 1000;
    const contours = prep(toContours(cmds), upm, joinTest(opts));
    if (!contours.length) return { base: [], design: [], corners: [], dots: 0 };
    let big = contours[0], bigA = 0;
    for (const c of contours) { const a = Math.abs(signedArea(c)); if (a > bigA) { bigA = a; big = c; } }
    const ink = Math.sign(signedArea(big)) || 1;
    const regular = [], baseDots = [], designDots = [], clusters = [];
    for (const c of contours) {
      const cl = opts.dots !== false ? dotCluster(c, opts.dotHalf, ink) : null; // the largest contour may be a dot too (period, colon)
      if (cl) clusters.push(cl); else regular.push(c);
    }
    const { baseDots: bd, designDots: dd } = makeDots(clusters, regular, opts, ink); baseDots.push(...bd); designDots.push(...dd);
    const corners = analyze(regular, opts, ink);
    const base = regular.map((c, i) => construct(c, corners[i], true)).concat(baseDots);
    const design = regular.map((c, i) => construct(opts.compensate === false ? c : extendEnds(c, corners[i]), corners[i], false)).concat(designDots);
    return { base: contoursToCommands(base), design: contoursToCommands(design),
             corners: corners.flat().filter(Boolean), dots: designDots.length };
  }

  function lerpCmds(a, b, t) {
    if (t <= 0) return a; if (t >= 1) return b;
    const L = (u, v) => u + (v - u) * t;
    return a.map((c, i) => {
      const d = b[i];
      if (c.type === 'Z') return c;
      if (c.type === 'C') return { type: 'C', x1: L(c.x1, d.x1), y1: L(c.y1, d.y1), x2: L(c.x2, d.x2), y2: L(c.y2, d.y2), x: L(c.x, d.x), y: L(c.y, d.y) };
      return { type: c.type, x: L(c.x, d.x), y: L(c.y, d.y) };
    });
  }

  function roundCommands(cmds, opts) {
    const b = build(cmds, opts);
    const t = (opts.rond == null ? 100 : opts.rond) / 100;
    return { commands: lerpCmds(b.base, b.design, t), corners: b.corners, base: b.base, design: b.design, dots: b.dots };
  }

  /* Quality check: a join in the design that bends > 3° and is not one of the
     source's own (unrounded) corners is a defect. */
  function defects(srcCmds, outCmds) {
    const src = toContours(srcCmds);
    const out = toContours(outCmds).map(c => c.filter(s => segLen(s) > 0.05)).filter(c => c.length);
    const verts = [];
    for (const c of src) for (const s of c) verts.push(s.p0);
    const isSrcVertex = p => verts.some(q => Math.abs(q.x - p.x) < 8 && Math.abs(q.y - p.y) < 8);
    const bad = [];
    for (const c of out) for (let i = 0; i < c.length; i++) {
      const a = tan(c[(i - 1 + c.length) % c.length], true), b = tan(c[i], false);
      const ang = Math.acos(Math.max(-1, Math.min(1, V.dot(a, b)))) * 180 / Math.PI;
      if (ang > 3 && !isSrcVertex(c[i].p0)) bad.push({ at: c[i].p0, ang: Math.round(ang) });
    }
    return bad;
  }

  global.Rounder = { _joinTest: o => joinTest(o), _toCommands: c => contoursToCommands(c), _dotCluster: (c, h, ink) => dotCluster(c, h, ink), roundCommands, build, buildFamily, lerpCmds, toContours, segTangent: tan, defects, prep, signedArea, _segLen: segLen, _analyze: analyze };
})(window);
