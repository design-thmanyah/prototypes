/* Font Studio — Thmanyah Rounded editor */
const WEIGHTS = ['Light', 'Regular', 'Medium', 'Bold', 'Black'];
const DEFAULTS = { wght: 400, rond: 100, outer: 100, inner: 0, angle: 10, textSize: 72 }; // 10°: soften even gentle outer kinks
const GROUPS = [
  { id: 'arabic', title: 'ARABIC', chars: 'ابتثجحخدذرزسشصضطظعغفقكلمنهويءآأإؤئةى', rtl: true },
  { id: 'lower', title: 'LOWERCASE', chars: 'abcdefghijklmnopqrstuvwxyz' },
  { id: 'upper', title: 'UPPERCASE', chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' },
  { id: 'figures', title: 'FIGURES', chars: '٠١٢٣٤٥٦٧٨٩0123456789' },
  { id: 'all', title: 'ALL GLYPHS', all: true, closed: true },
];
const PRESETS = [
  { label: 'ثمانية', text: 'ثمانية\nبودكاست فنجان' },
  { label: 'PANGRAM AR', text: 'نص حكيم له سر قاطع وذو شأن عظيم\nمكتوب على ثوب أخضر ومغلف بجلد أزرق' },
  { label: 'LATIN', text: 'Hamburgefonstiv\nThe quick brown fox' },
  { label: 'NUMBERS', text: '٠١٢٣٤٥٦٧٨٩ 0123456789\n١٢:٣٠ — 45%' },
];

const S = {
  fonts: {}, buffers: {}, w: 'Regular', gName: null,
  tab: 'glyphs', viewMode: 'edit', cmpMode: 'stack',
  p: { ...DEFAULTS }, protectJoins: true, dots: true, compensate: true,
  edits: {}, excluded: new Set(), ver: {},
  undo: [], redo: [], sel: null, view: null, allWeights: false,
};
const $ = id => document.getElementById(id);
const font = (w = S.w) => S.fonts[w];
const glyph = (w = S.w) => { const f = font(w); return f && S.gName != null ? glyphByName(f, S.gName) : null; };
const ekey = (w, g) => w + ':' + g.name;
const clone = o => JSON.parse(JSON.stringify(o));
const fmt = n => Math.round(n * 10) / 10;

function glyphByName(f, name) {
  if (!f._byName) { f._byName = {}; for (let i = 0; i < f.glyphs.length; i++) { const g = f.glyphs.get(i); f._byName[g.name] = g; } }
  return f._byName[name];
}

/* ---------- weight axis ----------
   Any weight 300–900 is a blend of the two nearest drawn weights — exactly how the
   variable font interpolates (its masters sit at the same five weights). Works
   because every weight shares one structure (compat.js + family rounding). */
const WCLASS = { Light: 300, Regular: 400, Medium: 500, Bold: 700, Black: 900 };
function masterAt(u) { return WEIGHTS.find(w => S.fonts[w] && WCLASS[w] === u) || null; }
function weightPair(u) {
  const ws = WEIGHTS.filter(w => S.fonts[w]);
  if (u <= WCLASS[ws[0]]) return { a: ws[0], b: ws[0], t: 0 };
  for (let i = 0; i < ws.length - 1; i++) {
    const a = ws[i], b = ws[i + 1];
    if (u <= WCLASS[b]) return { a, b, t: (u - WCLASS[a]) / (WCLASS[b] - WCLASS[a]) };
  }
  const last = ws[ws.length - 1]; return { a: last, b: last, t: 0 };
}
const nearestMaster = u => WEIGHTS.filter(w => S.fonts[w]).reduce((best, w) => Math.abs(WCLASS[w] - u) < Math.abs(WCLASS[best] - u) ? w : best, 'Regular');
const atMaster = () => !!masterAt(S.p.wght);
// outline + advance of a glyph at weight u ('round' | 'source')
function glyphAtW(name, u, mode = 'round', p = S.p) {
  const { a, b, t } = weightPair(u);
  const ga = glyphByName(S.fonts[a], name), gb = glyphByName(S.fonts[b], name);
  const get = (w, g) => mode === 'source' ? srcCmds(w, g) : rounded(w, g, p).commands;
  const ca = get(a, ga);
  if (t === 0 || !gb) return { cmds: ca, adv: advance(a, ga) };
  const cb = get(b, gb);
  const same = ca.length === cb.length && ca.every((c, i) => c.type === cb[i].type);
  if (!same) return t < 0.5 ? { cmds: ca, adv: advance(a, ga) } : { cmds: cb, adv: advance(b, gb) };
  return { cmds: Rounder.lerpCmds(ca, cb, t), adv: advance(a, ga) + (advance(b, gb) - advance(a, ga)) * t };
}

/* ---------- glyph data ---------- */
// Source outlines: weight-compatible versions (same points in every weight, shapes
// unchanged — see compat.js) so the weight axis can interpolate; edits are made on them.
// Brand glyphs are part of the Thmanyah identity and are NEVER rounded or edited:
// the logo (reached by typing ش.ث — an rlig ligature). They stay exactly as drawn at
// every roundness and every weight.
const BRAND_GLYPHS = new Set(['logo']);
const isBrand = name => BRAND_GLYPHS.has(name) || /^logo(\.|$)/.test(name || '');
const compatCache = new Map();
function compatFor(name) {
  if (compatCache.has(name)) return compatCache.get(name);
  let r = null;
  try {
    // remove drawing leftovers (spikes, slivers < 8 units) in each weight BEFORE
    // matching, joins protected — otherwise they read as corners and throw the
    // point matching off by one
    const gl = {};
    for (const w of WEIGHTS) {
      const g = S.fonts[w] && glyphByName(S.fonts[w], name); if (!g) return null;
      const o = opts(w, g);
      gl[w] = isBrand(name) ? g.path.commands   // brand: untouched, not even cleaned
        : Rounder._toCommands(Rounder.prep(Rounder.toContours(g.path.commands), o.upm, Rounder._joinTest(o)));
    }
    if (gl.Regular.length && window.Compat) r = Compat.make(gl, 'Regular');
  } catch (e) { r = null; }
  compatCache.set(name, r); return r;
}
const baseSrc = (w, g) => (compatFor(g.name) || {})[w] || g.path.commands;
const srcCmds = (w, g) => (!isBrand(g.name) && S.edits[ekey(w, g)]?.cmds) || baseSrc(w, g);
const advance = (w, g) => S.edits[ekey(w, g)]?.adv ?? g.advanceWidth;

// size of a standard dot (half its diagonal), measured from ب's diamond in each weight
function dotHalf(f) {
  if (f._dotHalf != null) return f._dotHalf;
  const g = f.charToGlyph('ب'); let half = 0;
  if (g) {
    const cs = Rounder.toContours(g.path.commands);
    let best = null, bestA = Infinity;
    for (const c of cs) { const a = Math.abs(Rounder.signedArea(c)); if (a < bestA) { bestA = a; best = c; } }
    if (best && cs.length > 1) { const ys = best.map(s => s.p0.y); half = (Math.max(...ys) - Math.min(...ys)) / 2; }
  }
  return (f._dotHalf = half);
}
// stem width per weight and script (Latin from 'l', Arabic from 'ا')
function stemHalf(f, arabic) {
  const key = arabic ? '_stemA' : '_stemL';
  if (f[key] != null) return f[key];
  const g = f.charToGlyph(arabic ? 'ا' : 'l'); let w = 0;
  if (g && g.index) { const b = bbox(g.path.commands); w = b.x1 - b.x0; }
  return (f[key] = w / 2);
}
const isArabicGlyph = g => (g.unicode && ((g.unicode >= 0x0600 && g.unicode <= 0x06FF) || (g.unicode >= 0xFB50 && g.unicode <= 0xFEFF)))
  || /^uni(06|FB|FC|FD|FE)|Ar|arab/i.test(g.name || '');
// Arabic-Indic and Persian digits never join their neighbours
// Which sides of an Arabic glyph connect, from its joining form. Arabic
// Presentation Forms-B encode the form in the code point: dual-joining letters come
// in fours (isolated, final, initial, medial), right-joining ones in twos (isolated,
// final). In right-to-left text a final form connects on its RIGHT edge (to the
// previous letter), an initial form on its LEFT edge, a medial form on both.
const PF_DUAL = [0xFE89, 0xFE8F, 0xFE95, 0xFE99, 0xFE9D, 0xFEA1, 0xFEA5, 0xFEB1, 0xFEB5, 0xFEB9, 0xFEBD, 0xFEC1, 0xFEC5,
  0xFEC9, 0xFECD, 0xFED1, 0xFED5, 0xFED9, 0xFEDD, 0xFEE1, 0xFEE5, 0xFEE9, 0xFEF1];
const PF_RIGHT = [0xFE81, 0xFE83, 0xFE85, 0xFE87, 0xFE8D, 0xFE93, 0xFEA9, 0xFEAB, 0xFEAD, 0xFEAF, 0xFEED, 0xFEEF,
  0xFEF5, 0xFEF7, 0xFEF9, 0xFEFB];
function joinSides(g) {
  const u = g.unicode;
  if (u === 0x0640 || /tatweel|kashida/i.test(g.name || '')) return { left: true, right: true }; // tatweel is pure connector
  if (u >= 0xFE70 && u <= 0xFEFC) {
    for (const b of PF_DUAL) if (u >= b && u < b + 4) { const k = u - b; return { left: k >= 2, right: k === 1 || k === 3 }; }
    for (const b of PF_RIGHT) if (u >= b && u < b + 2) return { left: false, right: u - b === 1 };
    return { left: false, right: false };
  }
  const n = g.name || '';
  if (/\.medi/i.test(n)) return { left: true, right: true };
  if (/\.init/i.test(n)) return { left: true, right: false };
  if (/\.fina/i.test(n)) return { left: false, right: true };
  if (/\.isol/i.test(n) || (u >= 0x0620 && u <= 0x06FF)) return { left: false, right: false }; // base letters render isolated
  return null; // unknown → geometric fallback
}
// height of the connecting stroke in this weight (tatweel is pure connector), plus margin
function joinTop(f) {
  if (f._joinTop != null) return f._joinTop;
  const g = f.charToGlyph('\u0640'); let top = f.unitsPerEm * 0.13;
  if (g && g.index) top = Math.max(top, bbox(g.path.commands).y1 + f.unitsPerEm * 0.03);
  return (f._joinTop = top);
}
const isDigitGlyph = g => (g.unicode && ((g.unicode >= 0x0660 && g.unicode <= 0x0669) || (g.unicode >= 0x06F0 && g.unicode <= 0x06F9)))
  || /^uni(066[0-9]|06F[0-9])/i.test(g.name || '');
// ٠ (and Persian ۰) is a digit, not a nukta: SF Arabic Rounded draws it as a full
// digit-sized circle, so it keeps the area of our diamond instead of shrinking to
// the inscribed circle
const isZeroDigit = g => g.unicode === 0x0660 || g.unicode === 0x06F0;
function zeroSize(w, g) { const b = bbox(srcCmds(w, g)); return (b.y1 - b.y0) * Math.sqrt(2 / Math.PI); }
function opts(w, g, p = S.p) {
  const f = font(w), upm = f.unitsPerEm, arabic = isArabicGlyph(g), sh = stemHalf(f, arabic);
  // outer = radius target for stroke ends (capped to a semicircle by geometry);
  // cornerR = radius for other outer corners: half the stem at CORNERS 100 (SF model)
  // Latin follows SF Pro Rounded's round-nib pen (ends = semicircles, other outer
  // corners = half the stem). Arabic follows SF Arabic Rounded, whose junctions flow
  // as soft curves, so it keeps the generous radius (no stem limit).
  return { outer: upm * 0.15, cornerR: sh * p.outer / 100, stemHalf: arabic ? 0 : sh, capStem: sh, compensate: S.compensate,
           inner: p.inner / 100 * upm * 0.06, minAngle: p.angle,
           advance: advance(w, g), upm, protectJoins: S.protectJoins && arabic && !isDigitGlyph(g) /* only Arabic letters connect — never digits */,
           ...(arabic && joinSides(g) ? { joinLeft: joinSides(g).left, joinRight: joinSides(g).right } : {}),
           joinTop: joinTop(f), dots: S.dots, dotHalf: dotHalf(f), rond: p.rond,
           minDot: isZeroDigit(g) ? zeroSize(w, g) : arabic ? 0 : sh * 2 * 1.15 /* Latin dots ≥ 1.15× stem, like SF Pro Rounded */ };
}
const cache = new Map();
// the two masters depend on the design settings; ROND only blends between them
// The two masters of a glyph, built for ALL weights together (shared corners, dots
// and cleanup) so every weight × roundness master has the same structure.
function built(w, g, p = S.p) {
  const name = g.name, ex = S.excluded.has(name) || isBrand(name);
  const vers = WEIGHTS.map(x => S.ver[x + ':' + name] || 0).join('.');
  const key = `${name}|${vers}|${p.outer}|${p.inner}|${p.angle}|${S.protectJoins}|${S.dots}|${S.compensate}|${ex}`;
  let fam = cache.get(key);
  if (!fam) {
    const cmds = {}, op = {};
    for (const x of WEIGHTS) { const gx = S.fonts[x] && glyphByName(S.fonts[x], name); if (!gx) continue; cmds[x] = srcCmds(x, gx); op[x] = opts(x, gx, p); }
    if (ex) { fam = {}; for (const x in cmds) fam[x] = { base: cmds[x], design: cmds[x], corners: [], dots: 0 }; }
    else fam = Rounder.buildFamily(cmds, op);
    if (cache.size > 6000) cache.clear();
    cache.set(key, fam);
  }
  return fam[w] || Rounder.build(srcCmds(w, g), opts(w, g, p));
}
function rounded(w, g, p = S.p) {
  const b = built(w, g, p);
  return { commands: Rounder.lerpCmds(b.base, b.design, p.rond / 100), corners: b.corners, dots: b.dots, base: b.base, design: b.design };
}
function pathD(cmds, ox = 0, oy = 0, sc = 1, flip = false) {
  const X = x => fmt(ox + x * sc), Y = y => fmt(flip ? oy - y * sc : oy + y * sc);
  let d = '';
  for (const c of cmds) {
    if (c.type === 'M') d += `M${X(c.x)} ${Y(c.y)}`;
    else if (c.type === 'L') d += `L${X(c.x)} ${Y(c.y)}`;
    else if (c.type === 'C') d += `C${X(c.x1)} ${Y(c.y1)} ${X(c.x2)} ${Y(c.y2)} ${X(c.x)} ${Y(c.y)}`;
    else if (c.type === 'Q') d += `Q${X(c.x1)} ${Y(c.y1)} ${X(c.x)} ${Y(c.y)}`;
    else if (c.type === 'Z') d += 'Z';
  }
  return d;
}
function bbox(cmds) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const c of cmds) if (c.x != null) { x0 = Math.min(x0, c.x); x1 = Math.max(x1, c.x); y0 = Math.min(y0, c.y); y1 = Math.max(y1, c.y); }
  return isFinite(x0) ? { x0, x1, y0, y1 } : { x0: 0, x1: 0, y0: 0, y1: 0 };
}
function metrics(f) {
  if (f._m) return f._m;
  const os2 = f.tables.os2 || {};
  const hb = f.charToGlyph('H'), xb = f.charToGlyph('x');
  f._m = {
    asc: f.ascender, desc: f.descender,
    cap: os2.sCapHeight || (hb ? bbox(hb.path.commands).y1 : 700),
    xh: os2.sxHeight || (xb ? bbox(xb.path.commands).y1 : 500),
  };
  return f._m;
}

/* ---------- point structure ---------- */
function nodesOf(cmds) {
  const contours = []; let cur = null;
  cmds.forEach((c, i) => {
    if (c.type === 'M') { cur = [{ refs: [i], inH: null, outH: null }]; contours.push(cur); }
    else if (c.type === 'L' || c.type === 'C' || c.type === 'Q') {
      const prev = cur[cur.length - 1];
      prev.outH = c.type === 'C' || c.type === 'Q' ? { i, f: '1' } : null;
      cur.push({ refs: [i], inH: c.type === 'C' ? { i, f: '2' } : c.type === 'Q' ? { i, f: '1' } : null, outH: null });
    } else if (c.type === 'Z' && cur && cur.length > 1) {
      const a = cmds[cur[0].refs[0]], last = cur[cur.length - 1], b = cmds[last.refs[0]];
      if (Math.abs(a.x - b.x) < 1e-6 && Math.abs(a.y - b.y) < 1e-6) {
        cur[0].refs.push(...last.refs); cur[0].inH = last.inH; cur.pop();
      }
    }
  });
  return contours;
}
const getP = (cmds, h) => h.f === '' ? { x: cmds[h.i].x, y: cmds[h.i].y } : { x: cmds[h.i]['x' + h.f], y: cmds[h.i]['y' + h.f] };
const setP = (cmds, h, p) => { if (h.f === '') { cmds[h.i].x = p.x; cmds[h.i].y = p.y; } else { cmds[h.i]['x' + h.f] = p.x; cmds[h.i]['y' + h.f] = p.y; } };
const nodeP = (cmds, n) => getP(cmds, { i: n.refs[0], f: '' });
function isSmooth(cmds, nodes, k) {
  const n = nodes[k], p = nodeP(cmds, n);
  const prev = n.inH ? getP(cmds, n.inH) : nodeP(cmds, nodes[(k - 1 + nodes.length) % nodes.length]);
  const next = n.outH ? getP(cmds, n.outH) : nodeP(cmds, nodes[(k + 1) % nodes.length]);
  const a = { x: p.x - prev.x, y: p.y - prev.y }, b = { x: next.x - p.x, y: next.y - p.y };
  const la = Math.hypot(a.x, a.y), lb = Math.hypot(b.x, b.y);
  if (!la || !lb) return false;
  return (a.x * b.x + a.y * b.y) / (la * lb) > Math.cos(10 * Math.PI / 180);
}

/* ---------- editing + history ---------- */
function snapshot(w, g) {
  const k = ekey(w, g);
  return { edit: S.edits[k] ? clone(S.edits[k]) : null, excl: S.excluded.has(g.name) };
}
function applySnap(w, name, snap) {
  const g = glyphByName(font(w), name), k = ekey(w, g);
  if (snap.edit) S.edits[k] = clone(snap.edit); else delete S.edits[k];
  if (snap.excl) S.excluded.add(name); else S.excluded.delete(name);
  S.ver[k] = (S.ver[k] || 0) + 1;
}
function commit(w, g, before) {
  const after = snapshot(w, g);
  if (JSON.stringify(before) === JSON.stringify(after)) return;
  S.undo.push({ w, name: g.name, before, after }); S.redo = [];
  afterChange(g);
}
function ensureEdit(w, g) {
  const k = ekey(w, g);
  if (!S.edits[k]) S.edits[k] = { cmds: clone(baseSrc(w, g)), adv: g.advanceWidth };
  return S.edits[k];
}
function bump(w, g) { const k = ekey(w, g); S.ver[k] = (S.ver[k] || 0) + 1; }
function history(dir) {
  const from = dir < 0 ? S.undo : S.redo, to = dir < 0 ? S.redo : S.undo;
  const e = from.pop(); if (!e) return;
  to.push(e);
  applySnap(e.w, e.name, dir < 0 ? e.before : e.after);
  if (e.w !== S.w) selectWeight(e.w);
  S.gName = e.name; S.sel = null;
  afterChange(glyph());
}
function afterChange(g) {
  updateStatus(); renderCanvas(); renderInspector(); refreshCells(g ? [g.name] : null); renderTextViews();
}
function updateStatus() {
  const n = Object.keys(S.edits).length + S.excluded.size;
  const el = $('status');
  el.innerHTML = `<i></i>${n ? n + (n === 1 ? ' CHANGE' : ' CHANGES') : 'NO CHANGES'}`;
  el.classList.toggle('dirty', !!n);
  $('undo').disabled = !S.undo.length; $('redo').disabled = !S.redo.length;
}

/* ---------- tick sliders ---------- */
const RANGES = { wght: [300, 900, v => v], rond: [0, 100, v => v], outer: [0, 100, v => v], inner: [0, 100, v => v], angle: [5, 60, v => v + '°'], textSize: [24, 200, v => v + 'PX'] };
const sliders = {};
function makeTicks(el) {
  const key = el.dataset.ctl, [min, max] = RANGES[key], n = el.closest('.inline-ctl') ? 30 : 40;
  el.innerHTML = '<i></i>'.repeat(n); el.tabIndex = 0;
  const draw = () => {
    const v = S.p[key], idx = Math.round((v - min) / (max - min) * (n - 1));
    [...el.children].forEach((t, i) => t.className = i === idx ? 'm' : i < idx ? 'f' : '');
    document.querySelectorAll(`[data-out="${key}"]`).forEach(o => o.textContent = RANGES[key][2](v));
  };
  const set = v => { v = Math.max(min, Math.min(max, Math.round(v))); if (v === S.p[key]) return; S.p[key] = v; draw(); onParam(key); };
  const fromEvent = e => { const r = el.getBoundingClientRect(); set(min + (e.clientX - r.left) / r.width * (max - min)); };
  el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); fromEvent(e); el.onpointermove = fromEvent; });
  el.addEventListener('pointerup', () => { el.onpointermove = null; refreshCells(); });
  el.addEventListener('keydown', e => {
    const step = e.shiftKey ? 10 : 1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { set(S.p[key] + step); e.preventDefault(); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { set(S.p[key] - step); e.preventDefault(); }
  });
  sliders[key] = draw; draw();
}
let cellTimer = 0, raf = 0;
function onParam(key) {
  if (key === 'wght') { const near = nearestMaster(S.p.wght); if (near !== S.w) { S.w = near; S.sel = null; } renderWeights(); renderInspector(); refreshCells(); }
  $('rondBadge').textContent = S.p.rond;
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(() => { renderCanvas(); renderInspector(); renderTextViews(); });
  if (key !== 'textSize') { clearTimeout(cellTimer); cellTimer = setTimeout(refreshCells, 160); }
}

/* ---------- sidebar ---------- */
function buildSidebar() {
  const f = font(), side = $('side'); side.innerHTML = '';
  for (const grp of GROUPS) {
    let glyphs;
    if (grp.all) { glyphs = []; for (let i = 1; i < f.glyphs.length; i++) { const g = f.glyphs.get(i); if (g.path.commands.length) glyphs.push(g); } }
    else glyphs = [...grp.chars].map(ch => f.charToGlyph(ch)).filter(g => g && g.index > 0);
    const el = document.createElement('section');
    el.className = 'group' + (grp.closed ? ' closed' : '');
    el.innerHTML = `<div class="group-head"><h4>${grp.title}</h4><span class="count">${glyphs.length}</span></div>
      <div class="cells"${grp.rtl ? ' dir="rtl"' : ''}></div>`;
    const cells = el.querySelector('.cells');
    cells.innerHTML = glyphs.map(g => `<div class="cell" data-name="${g.name}" title="${g.name}"><small>${g.unicode ? String.fromCodePoint(g.unicode) : ''}</small><svg></svg></div>`).join('');
    el.querySelector('.group-head').onclick = () => { el.classList.toggle('closed'); grp.closed = el.classList.contains('closed'); refreshCells(); };
    side.appendChild(el);
  }
  side.onclick = e => { const c = e.target.closest('.cell'); if (c) selectGlyph(c.dataset.name); };
  refreshCells();
}
function refreshCells(names) {
  const f = font(), m = metrics(f), h = m.asc - m.desc;
  document.querySelectorAll('.group:not(.closed) .cell').forEach(cell => {
    const name = cell.dataset.name;
    cell.classList.toggle('on', name === S.gName);
    cell.classList.toggle('edited', !!S.edits[S.w + ':' + name] || S.excluded.has(name));
    if (names && !names.includes(name) && cell.dataset.drawn) return;
    const g = glyphByName(f, name); if (!g) return;
    const gw = atMaster() ? { cmds: rounded(S.w, g).commands, adv: advance(S.w, g) } : glyphAtW(name, S.p.wght);
    const adv = Math.max(gw.adv, h * 0.3);
    cell.querySelector('svg').setAttribute('viewBox', `${-adv * 0.05} ${-m.asc} ${adv * 1.1} ${h}`);
    cell.querySelector('svg').innerHTML = `<path d="${pathD(gw.cmds, 0, 0, 1, true)}"/>`;
    cell.dataset.drawn = 1;
  });
}

/* ---------- canvas ---------- */
const svg = $('canvas');
function ppu() { return svg.clientWidth / S.view.w; }
function fit() {
  const g = glyph(); if (!g) return;
  const m = metrics(font()), adv = advance(S.w, g);
  const cw = svg.clientWidth || 800, ch = svg.clientHeight || 600;
  const boxW = Math.max(adv, 300), boxH = m.asc - m.desc;
  const scale = Math.min(cw / (boxW * 1.6), ch / (boxH * 1.35));
  const w = cw / scale, hgt = ch / scale;
  S.view = { x: adv / 2 - w / 2, y: -(m.asc + m.desc) / 2 - hgt / 2, w, h: hgt, fitScale: scale };
  S.userMoved = false; lastCw = cw;
  renderCanvas();
}
function renderCanvas() {
  const f = font(), g = glyph(); if (!f || !g || !S.view) return;
  const v = S.view, k = ppu(), u = 1 / k, m = metrics(f), adv = advance(S.w, g);
  svg.setAttribute('viewBox', `${v.x} ${v.y} ${v.w} ${v.h}`);
  $('zoomPct').textContent = Math.round(k / v.fitScale * 100) + '%';
  let out = '';
  // grid
  const step = k * 50 > 14 ? 50 : k * 100 > 14 ? 100 : 250;
  for (let x = Math.floor(v.x / step) * step; x < v.x + v.w; x += step)
    out += `<line x1="${x}" y1="${v.y}" x2="${x}" y2="${v.y + v.h}" stroke="${x % (step * 5) === 0 ? '#ececea' : '#f2f2f0'}" stroke-width="${u}"/>`;
  for (let y = Math.floor(v.y / step) * step; y < v.y + v.h; y += step)
    out += `<line x1="${v.x}" y1="${y}" x2="${v.x + v.w}" y2="${y}" stroke="${y % (step * 5) === 0 ? '#ececea' : '#f2f2f0'}" stroke-width="${u}"/>`;
  // metric lines
  const lines = [['ASCENDER', m.asc], ['CAP HEIGHT', m.cap], ['X-HEIGHT', m.xh], ['BASELINE', 0], ['DESCENDER', m.desc]];
  for (const [label, y] of lines) {
    out += `<line x1="${v.x}" y1="${-y}" x2="${v.x + v.w}" y2="${-y}" stroke="${y === 0 ? '#c4c4c1' : '#dcdcd9'}" stroke-width="${u}"/>`;
    out += `<text x="${v.x + 16 * u}" y="${-y - 6 * u}" style="font-size:${10 * u}px">${label}  ${Math.round(y)}</text>`;
  }
  for (const x of [0, adv]) out += `<line x1="${x}" y1="${v.y}" x2="${x}" y2="${v.y + v.h}" stroke="#d6d6d3" stroke-width="${u}"/>`;

  $('betweenChip').classList.toggle('on', !atMaster());
  if (!atMaster()) { // in-between weight: preview only (points belong to the drawn weights)
    const gr = glyphAtW(g.name, S.p.wght), gs = glyphAtW(g.name, S.p.wght, 'source');
    out += `<line x1="${gr.adv}" y1="${v.y}" x2="${gr.adv}" y2="${v.y + v.h}" stroke="#ff5a1f" stroke-width="${u}" stroke-dasharray="${4 * u} ${3 * u}"/>`;
    out += '<g transform="scale(1,-1)">';
    if (S.viewMode === 'source') out += `<path d="${pathD(gs.cmds)}" fill="#111"/>`;
    else if (S.viewMode === 'fill') out += `<path d="${pathD(gr.cmds)}" fill="#111"/>`;
    else { out += `<path d="${pathD(gr.cmds)}" fill="#ededeb" stroke="#111" stroke-width="${1.3 * u}"/>`;
      if (S.p.rond) out += `<path d="${pathD(gs.cmds)}" fill="none" stroke="#b5b5b2" stroke-width="${u}" stroke-dasharray="${4 * u} ${3 * u}"/>`; }
    out += '</g>'; svg.innerHTML = out; renderChip(); return;
  }
  const src = srcCmds(S.w, g), r = rounded(S.w, g);
  out += '<g transform="scale(1,-1)">';
  if (S.viewMode === 'fill') out += `<path d="${pathD(r.commands)}" fill="#111"/>`;
  else if (S.viewMode === 'source') out += `<path d="${pathD(src)}" fill="#111"/>`;
  else {
    out += `<path d="${pathD(r.commands)}" fill="#ededeb" stroke="#111" stroke-width="${1.3 * u}"/>`;
    if (S.p.rond) out += `<path d="${pathD(src)}" fill="none" stroke="#b5b5b2" stroke-width="${u}" stroke-dasharray="${4 * u} ${3 * u}"/>`;
    // corner markers
    for (const c of r.corners) {
      if (!c.d && !c.kept) continue;
      out += `<circle cx="${c.at.x}" cy="${c.at.y}" r="${2.6 * u}" fill="${c.kept ? 'var(--kept)' : 'var(--accent)'}"/>`;
    }
    // handles + points
    const contours = nodesOf(src);
    let hl = '', pts = '';
    contours.forEach((nodes, ci) => nodes.forEach((n, ni) => {
      const p = nodeP(src, n);
      for (const [h, which] of [[n.inH, 'in'], [n.outH, 'out']]) {
        if (!h) continue;
        const hp = getP(src, h), id = `h:${ci}:${ni}:${which}`, on = S.sel === id;
        hl += `<line x1="${p.x}" y1="${p.y}" x2="${hp.x}" y2="${hp.y}" stroke="#a8a8a5" stroke-width="${u}"/>`;
        pts += `<circle data-pt="${id}" class="pt" cx="${hp.x}" cy="${hp.y}" r="${3.2 * u}" fill="${on ? '#111' : '#fff'}" stroke="#888" stroke-width="${u}"/>`;
      }
      const id = `n:${ci}:${ni}`, on = S.sel === id, s = 4.6 * u;
      pts += isSmooth(src, nodes, ni)
        ? `<circle data-pt="${id}" class="pt" cx="${p.x}" cy="${p.y}" r="${s}" fill="${on ? '#111' : '#fff'}" stroke="#111" stroke-width="${1.3 * u}"/>`
        : `<rect data-pt="${id}" class="pt" x="${p.x - s}" y="${p.y - s}" width="${2 * s}" height="${2 * s}" fill="${on ? '#111' : '#fff'}" stroke="#111" stroke-width="${1.3 * u}"/>`;
    }));
    out += hl + pts;
  }
  out += '</g>';
  svg.innerHTML = out;
  renderChip();
}
function renderChip() {
  const g = glyph(); if (!g) return;
  const src = srcCmds(S.w, g), b = bbox(src), adv = advance(S.w, g);
  const ch = g.unicode ? String.fromCodePoint(g.unicode) : '';
  $('refChip').style.display = ch ? '' : 'none';
  $('refGlyph').textContent = ch;
  $('refGlyph').style.fontWeight = font().tables.os2.usWeightClass;
  $('glyphChip').innerHTML = `<span class="g">${ch || '◌'}</span><span class="pill">${S.w.toUpperCase()}</span>
    <span>LSB<b>${Math.round(b.x0)}</b></span><span>WIDTH<b>${Math.round(adv)}</b></span><span>RSB<b>${Math.round(adv - b.x1)}</b></span>`;
}
const toFont = e => { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(svg.getScreenCTM().inverse()); return { x: p.x, y: -p.y }; };

function selRefs(cmds, id) {
  const [t, ci, ni, which] = id.split(':'), nodes = nodesOf(cmds)[+ci], n = nodes && nodes[+ni];
  if (!n) return null;
  return { t, n, which, nodes, ni: +ni };
}
function movePoint(cmds, id, target, mirror = true) {
  const s = selRefs(cmds, id); if (!s) return;
  if (s.t === 'n') {
    const p = nodeP(cmds, s.n), dx = target.x - p.x, dy = target.y - p.y;
    const hs = [s.n.inH, s.n.outH].filter(Boolean).map(h => [h, getP(cmds, h)]);
    for (const i of s.n.refs) { cmds[i].x = target.x; cmds[i].y = target.y; }
    for (const [h, hp] of hs) setP(cmds, h, { x: hp.x + dx, y: hp.y + dy });
  } else {
    const h = s.which === 'in' ? s.n.inH : s.n.outH, other = s.which === 'in' ? s.n.outH : s.n.inH;
    const smooth = mirror && other && isSmooth(cmds, s.nodes, s.ni);
    setP(cmds, h, target);
    if (smooth) { // keep the curve smooth: rotate the opposite handle, keep its length
      const p = nodeP(cmds, s.n), op = getP(cmds, other);
      const len = Math.hypot(op.x - p.x, op.y - p.y), dir = { x: p.x - target.x, y: p.y - target.y }, dl = Math.hypot(dir.x, dir.y) || 1;
      setP(cmds, other, { x: p.x + dir.x / dl * len, y: p.y + dir.y / dl * len });
    }
  }
}
let drag = null;
svg.addEventListener('pointerdown', e => {
  if (S.viewMode !== 'edit' && e.target.dataset.pt) return;
  svg.setPointerCapture(e.pointerId);
  const g = glyph(), id = e.target.dataset && e.target.dataset.pt && atMaster() && !(g && isBrand(g.name)) ? e.target.dataset.pt : null; // brand glyphs / in-between weights can't be edited
  if (id && g) {
    S.sel = id;
    const before = snapshot(S.w, g), cmds = ensureEdit(S.w, g).cmds, s = selRefs(cmds, id);
    const start = s.t === 'n' ? nodeP(cmds, s.n) : getP(cmds, s.which === 'in' ? s.n.inH : s.n.outH);
    const f0 = toFont(e);
    drag = { kind: 'pt', id, g, before, off: { x: start.x - f0.x, y: start.y - f0.y } };
    renderCanvas(); renderInspector();
  } else {
    drag = { kind: 'pan', sx: e.clientX, sy: e.clientY, vx: S.view.x, vy: S.view.y, moved: false };
    svg.classList.add('panning');
  }
});
svg.addEventListener('pointermove', e => {
  if (!drag) return;
  if (drag.kind === 'pt') {
    const f0 = toFont(e), t = { x: Math.round(f0.x + drag.off.x), y: Math.round(f0.y + drag.off.y) };
    movePoint(S.edits[ekey(S.w, drag.g)].cmds, drag.id, t, !e.altKey);
    bump(S.w, drag.g); renderCanvas(); renderInspector();
  } else {
    const k = ppu(), dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
    S.view.x = drag.vx - dx / k; S.view.y = drag.vy - dy / k; if (drag.moved) S.userMoved = true; renderCanvas();
  }
});
svg.addEventListener('pointerup', () => {
  if (!drag) return;
  if (drag.kind === 'pt') {
    const k = ekey(S.w, drag.g);
    if (JSON.stringify(S.edits[k].cmds) === JSON.stringify(drag.g.path.commands) && S.edits[k].adv === drag.g.advanceWidth) { delete S.edits[k]; bump(S.w, drag.g); }
    commit(S.w, drag.g, drag.before);
  } else if (!drag.moved) { S.sel = null; renderCanvas(); renderInspector(); }
  svg.classList.remove('panning'); drag = null;
});
svg.addEventListener('wheel', e => {
  e.preventDefault();
  const v = S.view;
  if (e.ctrlKey || e.metaKey) {
    const f = Math.exp(-e.deltaY * 0.01), pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM().inverse());
    zoomAt(p.x, p.y, f);
  } else { const k = ppu(); v.x += e.deltaX / k; v.y += e.deltaY / k; S.userMoved = true; renderCanvas(); }
}, { passive: false });
function zoomAt(px, py, f) {
  const v = S.view, nk = ppu() * f / v.fitScale;
  if (nk < 0.2 || nk > 20) return;
  v.x = px - (px - v.x) / f; v.y = py - (py - v.y) / f; v.w /= f; v.h /= f; S.userMoved = true; renderCanvas();
}
let lastCw = 0;
new ResizeObserver(() => {
  const cw = svg.clientWidth, ch = svg.clientHeight;
  if (!S.view || !cw || !ch) return;
  if (!S.userMoved || !lastCw) { lastCw = cw; fit(); return; }
  // keep zoom level and centre while the window resizes
  const v = S.view, k = lastCw / v.w, cx = v.x + v.w / 2, cy = v.y + v.h / 2;
  v.w = cw / k; v.h = ch / k; v.x = cx - v.w / 2; v.y = cy - v.h / 2; lastCw = cw; renderCanvas();
}).observe(svg);
$('fit').onclick = fit;

/* ---------- inspector ---------- */
function renderInspector() {
  const f = font(), g = glyph(); if (!f || !g) return;
  const src = srcCmds(S.w, g), b = bbox(src), adv = advance(S.w, g);
  const ch = g.unicode ? String.fromCodePoint(g.unicode) : '';
  $('uni').textContent = g.unicode ? 'U+' + g.unicode.toString(16).toUpperCase().padStart(4, '0') : 'UNENCODED';
  $('gName').innerHTML = `${ch ? ch + ' ' : ''}<span style="font:11px var(--mono);color:#999;letter-spacing:.06em">${g.name}</span>`;
  $('fLsb').value = Math.round(b.x0);
  if (document.activeElement !== $('fWidth')) $('fWidth').value = Math.round(adv);
  $('fRsb').value = Math.round(adv - b.x1);
  const s = S.sel && selRefs(src, S.sel);
  const p = s ? (s.t === 'n' ? nodeP(src, s.n) : getP(src, s.which === 'in' ? s.n.inH : s.n.outH)) : null;
  for (const [id, key] of [['fX', 'x'], ['fY', 'y']]) {
    $(id).disabled = !p;
    if (document.activeElement !== $(id)) $(id).value = p ? Math.round(p[key]) : '';
  }
  $('ptHint').textContent = s ? (s.t === 'n' ? 'ON-CURVE' : 'HANDLE') : 'NO POINT';
  $('exclude').checked = S.excluded.has(g.name);
  const r = rounded(S.w, g), all = r.corners.length, kept = r.corners.filter(c => c.kept).length, done = r.corners.filter(c => c.d > 0).length;
  $('cornerStat').textContent = isBrand(g.name) ? 'BRAND GLYPH · LOCKED · NEVER ROUNDED' : S.excluded.has(g.name) ? 'THIS GLYPH IS EXCLUDED' : `${all} CORNERS · ${done} ROUNDED${kept ? ' · ' + kept + ' KEPT AT JOINS' : ''}${r.dots ? ' · ' + r.dots + (r.dots > 1 ? ' DOTS' : ' DOT') : ''}`;
}
function renderWeights() {
  const m = masterAt(S.p.wght);
  $('weights').innerHTML = WEIGHTS.filter(w => S.fonts[w]).map(w =>
    `<button data-w="${w}" class="${w === m ? 'on' : ''}">${w.toUpperCase()}<em>${WCLASS[w]}</em></button>`).join('');
  $('wNum').textContent = S.p.wght;
  const pr = weightPair(S.p.wght);
  $('wName').textContent = m ? m.toUpperCase() : `BETWEEN ${pr.a.toUpperCase()} & ${pr.b.toUpperCase()}`;
  $('wBadge').textContent = m ? 'MASTER' : 'IN-BETWEEN'; $('wBadge').classList.toggle('between', !m);
}
$('weights').onclick = e => { const b = e.target.closest('button'); if (b) { selectWeight(b.dataset.w); } };
function selectWeight(w) {
  S.w = w; S.sel = null; S.p.wght = WCLASS[w]; if (sliders.wght) sliders.wght();
  if (!glyph()) S.gName = font().charToGlyph('ك').name;
  renderWeights(); refreshCells(); renderCanvas(); renderInspector(); renderTextViews();
  document.querySelectorAll('.cell').forEach(c => c.dataset.drawn = '');
  refreshCells();
}
function selectGlyph(name) {
  S.gName = name; S.sel = null; fit(); renderInspector(); refreshCells([]);
}
$('fWidth').onchange = e => {
  const g = glyph(), before = snapshot(S.w, g), v = Math.max(0, Math.round(+e.target.value));
  ensureEdit(S.w, g).adv = v; bump(S.w, g); commit(S.w, g, before);
};
for (const [id, key] of [['fX', 'x'], ['fY', 'y']]) $(id).onchange = e => {
  const g = glyph(); if (!S.sel) return;
  const before = snapshot(S.w, g), cmds = ensureEdit(S.w, g).cmds, s = selRefs(cmds, S.sel);
  const p = s.t === 'n' ? nodeP(cmds, s.n) : getP(cmds, s.which === 'in' ? s.n.inH : s.n.outH);
  p[key] = Math.round(+e.target.value); movePoint(cmds, S.sel, p); bump(S.w, g); commit(S.w, g, before);
};
$('exclude').onchange = e => {
  const g = glyph(), before = snapshot(S.w, g);
  e.target.checked ? S.excluded.add(g.name) : S.excluded.delete(g.name);
  bump(S.w, g); commit(S.w, g, before);
};
$('revertGlyph').onclick = () => {
  const g = glyph(), before = snapshot(S.w, g);
  delete S.edits[ekey(S.w, g)]; S.excluded.delete(g.name); S.sel = null; bump(S.w, g); commit(S.w, g, before);
};
$('protectJoins').onchange = e => { S.protectJoins = e.target.checked; onParam('protect'); };
$('roundDots').onchange = e => { S.dots = e.target.checked; onParam('dots'); };
$('compensate').onchange = e => { S.compensate = e.target.checked; onParam('comp'); };
function segment(el, cb) {
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return;
    el.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); cb(b.dataset.mode); };
}
segment($('viewMode'), m => { S.viewMode = m; renderCanvas(); });
segment($('cmpMode'), m => { S.cmpMode = m; renderTextViews(); });

/* ---------- text + compare ---------- */
// current preview weight: a drawn weight's name, or the slider value when in between
const curW = () => atMaster() ? S.w : S.p.wght;
const wLabel = () => (masterAt(S.p.wght) || 'WGHT').toUpperCase() + ' ' + S.p.wght;
function lineSvg(w, text, size, mode = 'round', p = S.p) {
  if (typeof w === 'number') return lineSvgAt(w, text, size, mode, p);
  const f = font(w), m = metrics(f), sc = size / f.unitsPerEm, pad = size * 0.08;
  const base = pad + m.asc * sc, h = pad * 2 + (m.asc - m.desc) * sc;
  let fill = '', ghost = '', width = pad;
  f.forEachGlyph(text, pad, base, size, { kerning: true }, (g, x, y) => {
    const src = srcCmds(w, g);
    if (mode === 'source') fill += pathD(src, x, y, sc, true);
    else fill += pathD(rounded(w, g, p).commands, x, y, sc, true);
    if (mode === 'overlay') ghost += pathD(src, x, y, sc, true);
    width = Math.max(width, x + advance(w, g) * sc);
  });
  width += pad;
  return `<svg width="${width}" height="${h}" viewBox="0 0 ${width} ${h}">
    <path d="${fill}" fill="${mode === 'overlay' ? '#111' : '#111'}" ${mode === 'overlay' ? 'fill-opacity=".9"' : ''}/>
    ${ghost ? `<path d="${ghost}" fill="none" stroke="var(--accent)" stroke-width="1.2"/>` : ''}</svg>`;
}
// a line at an in-between weight: shape with both neighbouring weights (same glyphs)
// and blend outlines AND positions — advances and kerning interpolate like the font
function lineSvgAt(u, text, size, mode = 'round', p = S.p) {
  const { a, b, t } = weightPair(u), fa = S.fonts[a], fb = S.fonts[b];
  const m = metrics(fa), sc = size / fa.unitsPerEm, pad = size * 0.08, base = pad + m.asc * sc, h = pad * 2 + (m.asc - m.desc) * sc;
  const A = [], B = [];
  fa.forEachGlyph(text, pad, base, size, { kerning: true }, (g, x) => A.push({ g, x }));
  fb.forEachGlyph(text, pad, base, size, { kerning: true }, (g, x) => B.push({ g, x }));
  let fill = '', ghost = '', width = pad;
  A.forEach((ia, i) => {
    const ib = B[i] && B[i].g.name === ia.g.name ? B[i] : ia;
    const x = ia.x + (ib.x - ia.x) * t, gw = glyphAtW(ia.g.name, u, mode === 'source' ? 'source' : 'round', p);
    fill += pathD(gw.cmds, x, base, sc, true);
    if (mode === 'overlay') ghost += pathD(glyphAtW(ia.g.name, u, 'source', p).cmds, x, base, sc, true);
    width = Math.max(width, x + gw.adv * sc);
  });
  width += pad;
  return `<svg width="${width}" height="${h}" viewBox="0 0 ${width} ${h}"><path d="${fill}" fill="#111" ${mode === 'overlay' ? 'fill-opacity=".9"' : ''}/>${ghost ? `<path d="${ghost}" fill="none" stroke="var(--accent)" stroke-width="1.2"/>` : ''}</svg>`;
}
// Arabic-led text gets an RTL card so long lines start (and scroll) from the right
const isRtlText = () => { const t = $('textInput').value; return (t.match(/[؀-ۿ]/g) || []).length > (t.match(/[A-Za-z]/g) || []).length; };
const card = (label, right, body) => `<div class="line-card"${isRtlText() ? ' dir="rtl"' : ''}><div class="lbl" dir="ltr"><span>${label}</span><span>${right || ''}</span></div>${body}</div>`;
function renderTextViews() {
  if (!font()) return;
  renderReview();
  const lines = $('textInput').value.split('\n').filter(l => l.trim());
  const size = S.p.textSize;
  if (S.tab === 'text') {
    const ws = S.allWeights ? WEIGHTS.filter(w => S.fonts[w]) : [curW()];
    $('textOut').innerHTML = ws.map(w => card(`${typeof w === 'number' ? 'WGHT ' + w : w.toUpperCase() + ' ' + WCLASS[w]} · ROND ${S.p.rond}`, '', lines.map(l => lineSvg(w, l, size)).join(''))).join('');
  }
  if (S.tab === 'compare') {
    let html = '';
    if (S.cmpMode === 'stack') {
      html = card('SOURCE', wLabel(), lines.map(l => lineSvg(curW(), l, size, 'source')).join('')) +
             card(`ROUNDED · ROND ${S.p.rond}`, wLabel(), lines.map(l => lineSvg(curW(), l, size)).join(''));
    } else if (S.cmpMode === 'overlay') {
      html = card('ROUNDED (FILL) OVER SOURCE (OUTLINE)', wLabel(), lines.map(l => lineSvg(curW(), l, size, 'overlay')).join(''));
    } else if (S.cmpMode === 'ref') {
      const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
      const wt = font().tables.os2.usWeightClass;
      html = card(`THMANYAH ROUNDED · ROND ${S.p.rond}`, wLabel(), lines.map(l => lineSvg(curW(), l, size)).join('')) +
             card('REFERENCE · SF ARABIC ROUNDED (APPLE)', 'WEIGHT ' + wt,
               `<div class="ref-text" style="--sz:${size}px;font-weight:${wt}">${lines.map(esc).join('\n')}</div>`) +
             card('SOURCE · THMANYAH SANS', wLabel(), lines.map(l => lineSvg(curW(), l, size, 'source')).join(''));
    } else {
      html = [0, 25, 50, 75, 100].map(o => {
        const p = { ...S.p, rond: o };
        return card(`ROND ${o}`, '', lineSvg(curW(), lines[0] || 'ثمانية', size, 'round', p));
      }).join('');
    }
    $('cmpOut').innerHTML = html;
  }
}
/* ---------- review board ---------- */
const CORE = GROUPS[0].chars; // the 36 core Arabic letters
const REV_SETS = { arabic: CORE, lower: GROUPS[1].chars, upper: GROUPS[2].chars, digits: '0123456789', ardigits: '٠١٢٣٤٥٦٧٨٩' };
S.revMode = 'grid'; S.revChar = 'ج'; S.revSet = 'arabic';
const isLatinChar = ch => /[A-Za-z0-9]/.test(ch); // reference: SF Pro Rounded
function glyphSvg(w, ch, size, mode = 'round') {
  // a single isolated letter, drawn at `size` px per em, baseline-aligned box
  const f = font(w), g = f.charToGlyph(ch); if (!g || !g.index) return '';
  const cmds = mode === 'source' ? srcCmds(w, g) : rounded(w, g).commands;
  const m = metrics(f), sc = size / f.unitsPerEm, b = bbox(srcCmds(w, g));
  const top = Math.max(m.asc, b.y1 + 20), bot = Math.min(m.desc, b.y0 - 20); // tails can drop below the descender
  const asc = top * sc, h = (top - bot) * sc;
  // tails often reach past the advance width — size the box to the ink, not the advance
  const left = Math.min(0, b.x0 - 20), right = Math.max(advance(w, g), b.x1 + 20), wd = (right - left) * sc;
  return `<svg width="${wd}" height="${h}" viewBox="0 0 ${wd} ${h}"><path d="${pathD(cmds, -left * sc, asc, sc, true)}" fill="#111"/></svg>`;
}
// reference: SF Arabic Rounded for Arabic, SF Pro Rounded for Latin
const refSpan = (ch, size, wt) => `<span class="ref-text${isLatinChar(ch) ? ' ref-latin' : ''}" style="--sz:${size}px;font-weight:${wt}">${ch}</span>`;
function renderReview() {
  if (S.tab !== 'review' || !font()) return;
  const size = 110;
  if (S.revMode === 'grid') {
    const wt = font().tables.os2.usWeightClass;
    $('revOut').innerHTML = `<div class="rev-grid">${[...REV_SETS[S.revSet]].map(ch => `
      <div class="rev-card${ch === S.revChar ? ' on' : ''}" data-ch="${ch}">
        <div class="lbl"><span>${ch}  U+${ch.codePointAt(0).toString(16).toUpperCase()}</span><span>${S.w.toUpperCase()}</span></div>
        <div class="rev-pair"><div>${refSpan(ch, size, wt)}<small>${isLatinChar(ch) ? 'SF PRO ROUNDED' : 'SF ARABIC ROUNDED'}</small></div><div>${glyphSvg(S.w, ch, size)}<small>OURS · ROND ${S.p.rond}</small></div></div>
      </div>`).join('')}</div>`;
  } else {
    const ch = S.revChar;
    $('revOut').innerHTML = `<div class="rev-rows">${WEIGHTS.filter(w => S.fonts[w]).map(w => {
      const wt = S.fonts[w].tables.os2.usWeightClass;
      return `<div class="rev-row"><span class="w">${w.toUpperCase()} ${wt}</span>
        <div>${refSpan(ch, 150, wt)}<small>${isLatinChar(ch) ? 'SF PRO ROUNDED' : 'SF ARABIC ROUNDED'}</small></div>
        <div>${glyphSvg(w, ch, 150)}<small>OURS · ROND ${S.p.rond}</small></div>
        <div>${glyphSvg(w, ch, 150, 'source')}<small>SOURCE</small></div></div>`;
    }).join('')}</div>`;
  }
  $('revHint').textContent = S.revMode === 'grid' ? 'Click a letter to see it in every weight' : `${S.revChar} in every weight — click "36 LETTERS" to go back`;
}
$('revOut').onclick = e => {
  const c = e.target.closest('.rev-card'); if (!c) return;
  S.revChar = c.dataset.ch; S.revMode = 'letter';
  $('revMode').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.mode === 'letter'));
  selectGlyph(font().charToGlyph(S.revChar).name); renderReview();
};
segment($('revMode'), m => { S.revMode = m; renderReview(); });
segment($('revSet'), m => { S.revSet = m; S.revMode = 'grid'; $('revMode').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.mode === 'grid')); renderReview(); });
// close-up sheet: SF and ours side by side for a few letters (used for detailed review)
window.reviewSheet = (chars, w = S.w, size = 190) => {
  const wt = S.fonts[w].tables.os2.usWeightClass;
  $('revOut').innerHTML = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${[...chars].map(ch => `
    <div class="rev-card" style="cursor:default"><div class="lbl"><span>${ch}</span><span>${w.toUpperCase()}</span></div>
    <div class="rev-pair"><div>${refSpan(ch, size, wt)}<small>SF</small></div><div>${glyphSvg(w, ch, size)}<small>OURS</small></div></div></div>`).join('')}</div>`;
};
window.revFocus = on => {
  const a = document.querySelector('.app'), st = document.querySelector('.stage');
  for (const sel of ['.side', '.inspector', '.top']) document.querySelector(sel).style.display = on ? 'none' : '';
  a.style.gridTemplateColumns = on ? '1fr' : ''; a.style.gridTemplateRows = on ? '1fr' : '';
  st.style.gridColumn = on ? '1 / -1' : ''; st.style.gridRow = on ? '1 / -1' : '';
};
$('textInput').oninput = () => { document.querySelectorAll('#presets button').forEach(b => b.classList.remove('on')); renderTextViews(); };
$('allWeights').onchange = e => { S.allWeights = e.target.checked; renderTextViews(); };
$('presets').innerHTML = PRESETS.map((p, i) => `<button data-i="${i}" class="${i ? '' : 'on'}">${p.label}</button>`).join('');
$('presets').onclick = e => { const b = e.target.closest('button'); if (!b) return;
  $('presets').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  $('textInput').value = PRESETS[+b.dataset.i].text; renderTextViews(); };
$('textInput').value = PRESETS[0].text;
// share the text box between Text and Compare
$('tabs').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  S.tab = b.dataset.tab;
  $('tabs').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('on', v.id === 'view-' + S.tab));
  if (S.tab === 'text') $('view-text').querySelector('.text-head').after($('textInput'));
  if (S.tab === 'compare') $('cmpOut').before($('textInput'));
  if (S.tab === 'glyphs') requestAnimationFrame(() => renderCanvas());
  renderTextViews();
};

/* ---------- top actions ---------- */
$('undo').onclick = () => history(-1);
$('redo').onclick = () => history(1);
$('reset').onclick = () => {
  if (!confirm('Reset all point edits, exclusions and roundness settings?')) return;
  S.edits = {}; S.excluded.clear(); S.undo = []; S.redo = []; S.ver = {}; cache.clear();
  Object.assign(S.p, DEFAULTS); Object.values(sliders).forEach(d => d());
  $('rondBadge').textContent = S.p.rond;
  document.querySelectorAll('.cell').forEach(c => c.dataset.drawn = '');
  afterChange(null);
};
$('copy').onclick = async () => {
  const settings = { font: 'Thmanyah Sans', weight: S.w, rond: S.p.rond, cornerRadius: S.p.outer, inner: S.p.inner, sensitivity: S.p.angle, roundDots: S.dots,
    keepArabicJoins: S.protectJoins, excluded: [...S.excluded],
    edited: Object.keys(S.edits) };
  try { await navigator.clipboard.writeText(JSON.stringify(settings, null, 2)); toast('Settings copied'); }
  catch { toast('Could not access the clipboard'); }
};
/* ---------- export (built server-side with fontTools) ---------- */
const MASTER_VALUES = [0, 100]; // ROND 0 = original, 100 = full design; values between interpolate
const EX = { mode: 'family', scope: 'one' };
const pack = cmds => cmds.map(c => c.type === 'M' || c.type === 'L' ? [c.type, fmt2(c.x), fmt2(c.y)]
  : c.type === 'C' ? ['C', fmt2(c.x1), fmt2(c.y1), fmt2(c.x2), fmt2(c.y2), fmt2(c.x), fmt2(c.y)]
  : c.type === 'Q' ? ['C', ...qToC(c)] : ['Z']);
const fmt2 = n => Math.round(n * 100) / 100;
function qToC(c) { return [c.x1, c.y1, c.x1, c.y1, c.x, c.y].map(fmt2); }
function exportNote() {
  $('exNote').textContent = EX.mode === 'family'
    ? 'One variable font with two sliders: Weight (300–900) and Roundness (0 = original, 100 = rounded). Defaults to Regular, rounded. Works in Figma, CSS and macOS.'
    : EX.mode === 'variable'
    ? 'One file per weight with only a Roundness (ROND) axis from 0 (original) to 100 (the full rounded design).'
    : `A fixed font at ROND ${S.p.rond}.`;
  $('exScope').style.display = EX.mode === 'family' ? 'none' : '';
}
function payloadFor(w, mode = EX.mode) {
  const f = font(w), glyphs = {};
  for (let i = 1; i < f.glyphs.length; i++) {
    const g = f.glyphs.get(i), src = srcCmds(w, g), adv = advance(w, g);
    if (!S.edits[ekey(w, g)] && !src.length) continue;
    if (mode === 'static') glyphs[g.name] = { adv, cmds: pack(rounded(w, g).commands) };
    else {
      const masters = {};
      if (S.excluded.has(g.name) || isBrand(g.name) || !src.length) { masters[0] = masters[100] = pack(src); } // brand: exact original in every master
      else { const b = built(w, g); /* family build: compatible across weights */ masters[0] = pack(b.base); masters[100] = pack(b.design); }
      glyphs[g.name] = { adv, masters };
    }
  }
  return { weight: w, mode, rond: S.p.rond, values: MASTER_VALUES, glyphs };
}
/* Static hosting (Vercel) has no font builder, so export hands out the ready-made
   files in exports/, which were built with the default settings. */
let apiLive = null;
async function hasBuilder() {
  if (apiLive === null) { try { apiLive = (await fetch('/api/ping', { cache: 'no-store' })).ok; } catch { apiLive = false; } }
  return apiLive;
}
function prebuiltName(w) {
  if (w === '__family') return 'ThmanyahRounded[ROND,wght].otf';
  if (EX.mode === 'variable') return `ThmanyahRounded-${w}[ROND].otf`;
  if (S.p.rond !== 100) throw new Error('Ready-made static fonts are ROND 100 only. Use the one-file variable font, or run the studio locally for other values.');
  return `ThmanyahRounded-${w}-R100.otf`;
}
async function exportWeight(w) {
  if (!(await hasBuilder())) {
    const name = prebuiltName(w), res = await fetch('exports/' + encodeURIComponent(name));
    if (!res.ok) throw new Error('Ready-made file not found: ' + name);
    const blob = await res.blob(), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name; a.click();
    return { name, bytes: blob.size, prebuilt: true };
  }
  const body = w === '__family'
    ? { mode: 'family', weights: Object.fromEntries(WEIGHTS.filter(x => S.fonts[x]).map(x => [x, payloadFor(x, 'variable').glyphs])) }
    : payloadFor(w);
  const res = await fetch('/api/export', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!res.ok) { let m = res.statusText; try { m = (await res.json()).error; } catch {} throw new Error(m); }
  const blob = await res.blob(), name = res.headers.get('X-Filename') || `ThmanyahRounded-${w}.otf`;
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
  return { name, bytes: blob.size };
}
$('export').onclick = e => { e.stopPropagation(); exportNote(); $('exportMenu').classList.toggle('on'); };
$('exportMenu').onclick = e => e.stopPropagation();
document.addEventListener('click', () => $('exportMenu').classList.remove('on'));
segment($('exMode'), m => { EX.mode = m; exportNote(); });
segment($('exScope'), m => { EX.scope = m; });
$('exGo').onclick = async () => {
  const ws = EX.mode === 'family' ? ['__family'] : EX.scope === 'all' ? WEIGHTS.filter(w => S.fonts[w]) : [S.w], done = [];
  $('exGo').disabled = true;
  try {
    for (const w of ws) {
      $('exProgress').textContent = w === '__family' ? 'BUILDING ONE FONT FROM 10 MASTERS… (about a minute)' : `BUILDING ${w.toUpperCase()}… (${done.length + 1}/${ws.length})`;
      await new Promise(r => setTimeout(r, 20));
      done.push(await exportWeight(w));
    }
    $('exProgress').textContent = done.map(d => d.name).join(' · ');
    toast(done[0] && done[0].prebuilt
      ? `Downloaded the ready-made font${done.length > 1 ? 's' : ''} (default settings)`
      : `Exported ${done.length} font${done.length > 1 ? 's' : ''} to the exports folder`, 4000);
    window.__lastExport = done;
  } catch (err) {
    $('exProgress').textContent = 'FAILED: ' + err.message;
    toast('Export failed: ' + err.message, 6000);
    window.__lastExport = { error: err.message };
  } finally { $('exGo').disabled = false; }
};
let toastT = 0;
function toast(msg, ms = 2200) { const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms); }

/* ---------- keyboard ---------- */
window.addEventListener('keydown', e => {
  const typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { if (typing) return; e.preventDefault(); history(e.shiftKey ? 1 : -1); return; }
  if (typing || S.tab !== 'glyphs') return;
  if (e.key === '=' || e.key === '+') zoomAt(S.view.x + S.view.w / 2, S.view.y + S.view.h / 2, 1.2);
  if (e.key === '-') zoomAt(S.view.x + S.view.w / 2, S.view.y + S.view.h / 2, 1 / 1.2);
  if (e.key === '0') fit();
  if (e.key === 'Escape') { S.sel = null; renderCanvas(); renderInspector(); }
  const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
  if (arrows && S.sel && document.activeElement.classList.contains('ticks') === false) {
    e.preventDefault();
    const g = glyph(), before = snapshot(S.w, g), cmds = ensureEdit(S.w, g).cmds, s = selRefs(cmds, S.sel), n = e.shiftKey ? 10 : 1;
    const p = s.t === 'n' ? nodeP(cmds, s.n) : getP(cmds, s.which === 'in' ? s.n.inH : s.n.outH);
    movePoint(cmds, S.sel, { x: p.x + arrows[0] * n, y: p.y + arrows[1] * n }); bump(S.w, g); commit(S.w, g, before);
  }
});

/* ---------- boot ---------- */
(async function boot() {
  await Promise.all(WEIGHTS.map(async w => {
    try {
      const r = await fetch(`fonts/thmanyahsans-${w}.otf`); if (!r.ok) return;
      const buf = await r.arrayBuffer(); S.buffers[w] = buf; S.fonts[w] = opentype.parse(buf.slice(0));
    } catch (e) { console.warn('Could not load', w, e); }
  }));
  if (!S.fonts[S.w]) S.w = WEIGHTS.find(w => S.fonts[w]);
  if (!S.w) { toast('Could not load Thmanyah Sans from /fonts', 6000); return; }
  document.querySelectorAll('.ticks').forEach(makeTicks);
  $('rondBadge').textContent = S.p.rond;
  S.gName = font().charToGlyph('ك').name;
  renderWeights(); buildSidebar(); fit(); renderInspector(); updateStatus();
})();

/* ---------- dev helpers (console) ---------- */
// inspect('ر', 'Regular') → segments and corners the engine sees
window.inspect = (ch, w = S.w) => {
  const f = S.fonts[w], g = f.charToGlyph(ch);
  const cs = Rounder.prep(Rounder.toContours(g.path.commands), f.unitsPerEm), b = Rounder.build(g.path.commands, opts(w, g));
  return { adv: g.advanceWidth,
    segs: cs.map(c => c.map(s => `${s.type}(${Math.round(s.p0.x)},${Math.round(s.p0.y)})→(${Math.round(s.p1.x)},${Math.round(s.p1.y)}) L=${Math.round(Rounder._segLen(s))}`)),
    corners: b.corners.map(c => `(${Math.round(c.at.x)},${Math.round(c.at.y)}) ${Math.round(c.phi * 180 / Math.PI)}° ${c.convex ? 'cvx' : 'cav'}${c.kept ? ' KEPT' : ''} r=${Math.round(c.r)}`) };
};
// check(chars) → master compatibility + defect scan in every weight
window.check = chars => {
  const sig = c => c.map(x => x.type).join(''), out = {};
  for (const w of WEIGHTS) {
    const f = S.fonts[w], probs = [];
    for (const ch of chars) {
      const g = f.charToGlyph(ch); if (!g || !g.index) continue;
      const b = Rounder.build(g.path.commands, opts(w, g));
      if (sig(b.base) !== sig(b.design)) probs.push('INCOMPAT ' + ch);
      const d = Rounder.defects(g.path.commands, b.design);
      if (d.length) probs.push('DEFECT ' + ch + JSON.stringify(d.slice(0, 2)));
    }
    out[w] = probs.join(' ') || 'ok';
  }
  return out;
};
// duo('ع','Regular') → one letter, SF beside ours, large
window.duo = (ch, w = S.w, size = 330) => {
  const wt = S.fonts[w].tables.os2.usWeightClass;
  $('revOut').innerHTML = `<div class="rev-card" style="cursor:default"><div class="lbl"><span>${ch}</span><span>${w.toUpperCase()}</span></div>
    <div class="rev-pair"><div>${refSpan(ch, size, wt)}<small>SF</small></div><div>${glyphSvg(w, ch, size)}<small>OURS</small></div></div></div>`;
};

/* ---------- join checker ----------
   Arabic letters connect, so at every seam the rounded design must be IDENTICAL to
   the original drawing. joinCheck renders shaped letter pairs (and medial triples),
   then measures the connecting stroke's top and bottom edge in every pixel column
   within ±40 units of each seam — rounded vs original. Any difference > 2 units is
   a broken join. */
const JOIN_DUAL = 'بتثجحخسشصضطظعغفقكلمنهيئ';     // connect on both sides
const JOIN_RIGHT = 'اأإآدذرزوؤةى';                // connect only to the previous letter
window.joinPairs = () => {
  const out = [];
  for (const a of JOIN_DUAL) for (const b of JOIN_DUAL + JOIN_RIGHT) out.push(a + b);
  for (const a of JOIN_DUAL) out.push('ب' + a + 'ب', 'ـ' + a + 'ـ');
  return out;
};
window.joinCheck = (w = S.w, texts = joinPairs(), tolU = 2) => {
  const f = S.fonts[w], cv = document.createElement('canvas');
  cv.height = 520;
  const ctx = cv.getContext('2d', { willReadFrequently: true }), base = 330;
  const profile = (t, mode) => {
    let width = 240; f.forEachGlyph(t, 0, 0, f.unitsPerEm, { kerning: true }, (g, x) => { width = Math.max(width, x + advance(w, g) + 240); });
    if (cv.width !== Math.ceil(width)) cv.width = Math.ceil(width);
    ctx.clearRect(0, 0, cv.width, cv.height); ctx.fillStyle = '#000';
    const seams = [], glyphs = [];
    f.forEachGlyph(t, 120, base, f.unitsPerEm, { kerning: true }, (g, x, y) => {
      const cmds = mode === 'src' ? srcCmds(w, g) : rounded(w, g).commands;
      if (cmds.length) ctx.fill(new Path2D(pathD(cmds, x, y, 1, true)));
      glyphs.push({ g, x: Math.round(x) });
    });
    // a seam is a JOIN only if the glyph on the left connects left and the one on the
    // right connects right (glyphs are laid out left→right here)
    for (let i = 1; i < glyphs.length; i++) {
      const L = joinSides(glyphs[i - 1].g), R = joinSides(glyphs[i].g);
      if (L && R && L.left && R.right) seams.push(glyphs[i].x);
    }
    const img = ctx.getImageData(0, 0, cv.width, cv.height).data, cols = {};
    const ink = (x, y) => img[(y * cv.width + x) * 4 + 3] > 127;
    for (const s of seams) for (let x = s - 40; x <= s + 40; x++) {
      let top = null, bot = null;
      for (let y = base - 170; y <= base + 30; y++) if (ink(x, y)) { top = base - y; break; }
      for (let y = base + 30; y >= base - 170; y--) if (ink(x, y)) { bot = base - y; break; }
      cols[x] = [top, bot];
    }
    return cols;
  };
  const bad = [];
  for (const t of texts) {
    const a = profile(t, 'src'), b = profile(t, 'round');
    let worst = 0, at = null;
    for (const x in a) {
      const [t1, b1] = a[x], [t2, b2] = b[x] || [null, null];
      const d = (t1 == null) !== (t2 == null) ? 99 : Math.max(Math.abs((t1 || 0) - (t2 || 0)), Math.abs((b1 || 0) - (b2 || 0)));
      if (d > worst) { worst = d; at = +x; }
    }
    if (worst > tolU) bad.push({ text: t, worst, at });
  }
  return { weight: w, tested: texts.length, broken: bad.length, examples: bad.sort((p, q) => q.worst - p.worst).slice(0, 12) };
};
