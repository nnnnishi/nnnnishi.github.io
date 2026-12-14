// ---- shared helpers for the reciprocal-rec explainer teasers (Japanese-only pages) ----
window.TZ = (function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  function T(g, x, y, s, attrs) { return H.t2(g, x, y, s, '', attrs || {}); }
  // explanation column: title + lines [[text, size?, fill?, weight?], ...]
  function panel(g, x, y, title, color, lines) {
    var p = el('g', {}, g), yy = y;
    if (title) { T(p, x, yy, title, { 'font-size': 18, 'font-weight': 650, fill: color || C.ink }); yy += 44; }
    lines.forEach(function (l) {
      if (l === null) { yy += 22; return; }
      if (typeof l === 'string') l = [l];
      T(p, x, yy, l[0], { 'font-size': l[1] || 16, fill: l[2] || C.ink, 'font-weight': l[3] || 400 });
      yy += (l[1] || 16) + 10;
    });
    return p;
  }
  // paired horizontal bars (orange vs blue) on a common linear axis
  // o: {x0, x1, v0, v1, y0, rowH, rows:[{label, a, b, la, lb}], t0, dt, ticks:[..], fmt}
  function pairs(g, o) {
    var sc = function (v) { return o.x0 + (v - o.v0) / (o.v1 - o.v0) * (o.x1 - o.x0); };
    var yEnd = o.y0 + o.rows.length * o.rowH;
    (o.ticks || []).forEach(function (v) {
      el('line', { x1: sc(v), x2: sc(v), y1: o.y0 - 8, y2: yEnd, stroke: C.hair, 'stroke-width': 1 }, g);
      el('text', { x: sc(v), y: yEnd + 22, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.fmt ? o.fmt(v) : String(v);
    });
    el('line', { x1: o.x0, x2: o.x0, y1: o.y0 - 8, y2: yEnd, stroke: C.ink, 'stroke-width': 1.5 }, g);
    var items = [];
    o.rows.forEach(function (r, i) {
      var y = o.y0 + i * o.rowH, bh = (o.rowH - 14) / 2;
      T(g, o.x0 - 12, y + bh + 6, r.label, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      [['a', C.a, 0], ['b', C.b, 1]].forEach(function (k) {
        if (r[k[0]] == null) return;
        var rect = el('rect', { x: o.x0, y: y + k[2] * (bh + 2), width: 0, height: bh, fill: k[1] }, g);
        var lab = el('text', { x: sc(r[k[0]]) + 6, y: y + k[2] * (bh + 2) + bh - 3, 'font-size': 14, 'font-weight': 600, fill: k[1] }, g);
        lab.textContent = r['l' + k[0]] || String(r[k[0]]);
        items.push({ rect: rect, lab: lab, w: sc(r[k[0]]) - o.x0, t0: o.t0 + i * (o.dt || 0.5) + k[2] * 0.25 });
      });
    });
    return items;
  }
  function renderBars(items, t) {
    items.forEach(function (b) {
      b.rect.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.7))));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
  }
  // title card: o = {cards:[[label, value]...], venue, title:[l1,l2], sub, authors:[..lines], url}
  function title(g, o) {
    var n = o.cards.length, w = 300, gap = 60, x = 480 - (n * w + (n - 1) * gap) / 2;
    o.cards.forEach(function (c, i) {
      var cx = x + i * (w + gap);
      el('rect', { x: cx, y: 40, width: w, height: 70, rx: 12, fill: C.bsoft }, g);
      T(g, cx + w / 2, 68, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g, cx + w / 2, 96, c[1], { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 170, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g).textContent = o.venue;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 220 + i * 40, 'font-size': o.tsize || 32, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 220 + o.title.length * 40;
    T(g, 480, y + 2, o.sub, { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 50 + i * 26, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 60 + o.authors.length * 26 + 20, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
    T(g, 480, 512, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
  }
  function note(g, s) { return T(g, 940, 520, s, { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }); }
  function fades(gs, B, t) {
    gs.forEach(function (g, i) {
      var a = B[i], b = B[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
  }
  // a small binary tree drawn from a nested spec: {l:'B', y:[..], n:[..]} or {leaf:'1'}
  // returns {g, nodes:[{el, depth}], edges:[...]} ; dx halves per level
  function tree(g, spec, x, y, dx, dy, color) {
    var out = { nodes: [], edges: [] };
    (function rec(s, x, y, dx, d) {
      if (s.leaf != null) {
        var r = el('rect', { x: x - 20, y: y - 16, width: 40, height: 32, rx: 6, fill: '#fff', stroke: color, 'stroke-width': 1.8 }, g);
        var tx = el('text', { x: x, y: y + 6, 'font-size': 16, 'text-anchor': 'middle', fill: C.ink }, g); tx.textContent = s.leaf;
        out.nodes.push({ el: r, tx: tx, d: d, leaf: true });
        return;
      }
      [[s.yes, -1, '1'], [s.no, 1, '0']].forEach(function (c) {
        var e = el('line', { x1: x, y1: y + 18, x2: x + c[1] * dx, y2: y + dy - 18, stroke: color, 'stroke-width': 1.8 }, g);
        var lb = el('text', { x: x + c[1] * dx / 2 + c[1] * 10, y: y + dy / 2 + 4, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g); lb.textContent = c[2];
        out.edges.push({ el: e, lb: lb, d: d });
        rec(c[0], x + c[1] * dx, y + dy, dx / 2, d + 1);
      });
      var ci = el('circle', { cx: x, cy: y, r: 20, fill: color }, g);
      var tx = el('text', { x: x, y: y + 6, 'font-size': 17, 'font-weight': 650, 'text-anchor': 'middle', fill: '#fff' }, g); tx.textContent = s.l;
      out.nodes.push({ el: ci, tx: tx, d: d });
    })(spec, x, y, dx, 0);
    return out;
  }
  return { T: T, panel: panel, pairs: pairs, renderBars: renderBars, title: title, note: note, fades: fades, tree: tree };
})();
// =====================================================================
// teaser-scenes.js — Saito, Joachims, Fair Ranking as Fair Division: Impact-Based Individual Fairness
// in Ranking (KDD 2022). Unofficial explainer.
// Every number comes from the paper's two-user, two-item example (Tables 1-3, arXiv v2), where only
// the top position is seen (e(1) = 1, e(2) = 0). The drawings are the explainer's.
// Colours: orange = utility maximisation / exposure-based fairness; blue = NSW and alpha-NSW.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '利用者 2 人、項目 2 つ、1 位だけが見られる例。<span class="A">効用を最大化</span>すると、項目 2 は一度も見られない。', en: '' },
    { ja: '<span class="A">露出を関連度に比例</span>させても、項目 2 は一様ランダムより悪く、項目 1 の配分をうらやむ。', en: '' },
    { ja: '<span class="B">インパクトの積を最大化</span>すると、嫉妬がなく、どちらの項目も一様ランダムを上回る。', en: '' },
    { ja: '<span class="B">α-NSW</span> の α で、利用者の効用と項目の公平性の釣り合いを動かせる。', en: '' },
    { ja: '順位の公平性を、位置という資源の公平分配として定め直した研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var I1 = '#5B6676', I2 = '#AEB7C4';

  // relevance table (top-left)
  function relTable(g) {
    T(g, 60, 92, '関連度 r(u, i)', { 'font-size': 15, fill: C.muted });
    T(g, 200, 122, '項目1', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(g, 280, 122, '項目2', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    [['利用者1', 0.8, 0.3], ['利用者2', 0.5, 0.4]].forEach(function (r, k) {
      var y = 150 + k * 32;
      T(g, 60, y, r[0], { 'font-size': 14, fill: C.ink });
      T(g, 200, y, r[1].toFixed(1), { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      T(g, 280, y, r[2].toFixed(1), { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    });
  }
  // who gets the top position: shares[u] = share of item 1
  function alloc(g, shares, label) {
    var out = el('g', {}, g);
    T(out, 60, 250, label, { 'font-size': 15, fill: C.muted });
    shares.forEach(function (s, k) {
      var y = 270 + k * 56, W = 300;
      T(out, 60, y + 26, '利用者' + (k + 1), { 'font-size': 14, fill: C.ink });
      if (s > 0) el('rect', { x: 130, y: y + 6, width: W * s, height: 30, fill: I1 }, out);
      if (s < 1) el('rect', { x: 130 + W * s, y: y + 6, width: W * (1 - s), height: 30, fill: I2 }, out);
      if (s >= 0.3) T(out, 130 + W * s / 2, y + 27, '項目1 ' + Math.round(s * 100) + '%', { 'font-size': 13, fill: '#fff', 'text-anchor': 'middle' });
      if (s <= 0.7) T(out, 130 + W * s + W * (1 - s) / 2, y + 27, '項目2 ' + Math.round((1 - s) * 100) + '%', { 'font-size': 13, fill: C.ink, 'text-anchor': 'middle' });
    });
    return out;
  }
  // impact bars (right) with uniform-ranking markers
  function impacts(g, vals, color, U) {
    var X0 = 560, W = 300, VMAX = 1.4, out = { bars: [] };
    function sx(v) { return X0 + v / VMAX * W; }
    T(g, 480, 92, '項目が受けるインパクト', { 'font-size': 15, fill: C.muted });
    ['項目1', '項目2'].forEach(function (nm, k) {
      var y = 120 + k * 70;
      T(g, 548, y + 24, nm, { 'font-size': 14, fill: C.ink, 'text-anchor': 'end' });
      var r = el('rect', { x: X0, y: y + 6, width: 0, height: 26, fill: color }, g);
      var lab = el('text', { x: Math.max(sx(vals[k]), sx([0.65, 0.35][k])) + 8, y: y + 25, 'font-size': 14, 'font-weight': 600, fill: color }, g);
      lab.textContent = vals[k].toFixed(2);
      var ux = sx([0.65, 0.35][k]);
      el('line', { x1: ux, x2: ux, y1: y, y2: y + 38, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, g);
      out.bars.push({ rect: r, lab: lab, w: sx(vals[k]) - X0 });
    });
    T(g, 560, 278, '点線：一様ランダムのときのインパクト', { 'font-size': 13, fill: C.muted });
    out.u = T(g, 480, 320, '利用者の効用 U = ' + U, { 'font-size': 17, 'font-weight': 650, fill: color });
    out.sx = sx;
    return out;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: utility maximisation =====
    var g1 = S.g[0];
    relTable(g1);
    S.al1 = alloc(g1, [1, 1], '1 位に置く項目（効用最大）');
    S.im1 = impacts(g1, [1.3, 0], C.a, '1.30');
    S.n1 = T(g1, 480, 360, '項目2 は関連度があるのに一度も見られない', { 'font-size': 15, fill: C.a });
    TZ.note(g1, '論文 Table 1 の例を解説者が作図');

    // ===== scene 2: exposure-based fairness =====
    var g2 = S.g[1];
    relTable(g2);
    S.al2 = alloc(g2, [1, 0.3], '1 位に置く項目（露出を関連度 1.3 : 0.7 に比例）');
    S.im2 = impacts(g2, [0.95, 0.28], C.a, '1.23');
    var sx = S.im2.sx;
    S.env2 = el('g', {}, g2);
    el('rect', { x: 560, y: 196 + 30, width: sx(0.42) - 560, height: 12, fill: 'none', stroke: C.a, 'stroke-width': 1.6, 'stroke-dasharray': '4 3' }, S.env2);
    T(S.env2, sx(0.42) + 6, 238, '項目1 の配分なら 0.42', { 'font-size': 13, fill: C.a });
    S.n2 = TZ.panel(g2, 480, 360, '', null, [['項目2 は一様ランダム（0.35）を下回り、', 15, C.a], ['項目1 の配分をうらやむ', 15, C.a]]);
    TZ.note(g2, '論文 Table 1 の例を解説者が作図');

    // ===== scene 3: NSW =====
    var g3 = S.g[2];
    relTable(g3);
    S.al3 = alloc(g3, [1, 0], '1 位に置く項目（インパクトの積を最大化）');
    S.im3 = impacts(g3, [0.8, 0.4], C.b, '1.20');
    S.n3 = TZ.panel(g3, 480, 360, '', null, [['どちらも一様ランダムを上回り、嫉妬もない', 15, C.b], ['max Π Imp_i ＝ max Σ log Imp_i（凸計画）', 15, C.ink]]);
    TZ.note(g3, '論文 Table 2 の例を解説者が作図');

    // ===== scene 4: alpha-NSW trade-off =====
    var g4 = S.g[3];
    T(g4, 60, 70, '同じ例での比較（論文 Table 1〜3）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    T(g4, 290, 108, '利用者の効用 U', { 'font-size': 14, fill: C.muted });
    T(g4, 620, 108, '項目2 のインパクト', { 'font-size': 14, fill: C.muted });
    var rows = [['効用最大', 1.30, 0.00, C.a], ['2-NSW', 1.24, 0.24, C.b], ['露出の公平性', 1.23, 0.28, C.a], ['1-NSW', 1.21, 0.36, C.b], ['NSW（α = 0）', 1.20, 0.40, C.b], ['一様ランダム', 1.00, 0.35, C.muted]];
    var UX = 290, UW = 220, IX = 620, IW = 240;
    S.bars4 = [];
    rows.forEach(function (r, k) {
      var y = 126 + k * 52;
      T(g4, 270, y + 24, r[0], { 'font-size': 15, fill: r[3], 'text-anchor': 'end', 'font-weight': 600 });
      var a = el('rect', { x: UX, y: y + 8, width: 0, height: 24, fill: r[3] }, g4);
      var la = el('text', { x: UX + r[1] / 1.4 * UW + 6, y: y + 26, 'font-size': 14, 'font-weight': 600, fill: r[3] }, g4); la.textContent = r[1].toFixed(2);
      var b = el('rect', { x: IX, y: y + 8, width: 0, height: 24, fill: r[3] }, g4);
      var lb = el('text', { x: IX + Math.max(r[2], 0.35) / 0.5 * IW + 8, y: y + 26, 'font-size': 14, 'font-weight': 600, fill: r[3] }, g4); lb.textContent = r[2].toFixed(2);
      var t0 = 24.6 + k * 0.5;
      S.bars4.push({ rect: a, lab: la, w: r[1] / 1.4 * UW, t0: t0 }, { rect: b, lab: lb, w: r[2] / 0.5 * IW, t0: t0 + 0.2 });
    });
    var ux = IX + 0.35 / 0.5 * IW;
    el('line', { x1: ux, x2: ux, y1: 118, y2: 126 + 6 * 52, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, g4);
    T(g4, ux, 126 + 6 * 52 + 20, '一様ランダム 0.35', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    TZ.note(g4, 'α を大きくするほど効用に寄り、項目2 の取り分は減る');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['例：項目2 のインパクト', '0.28 → 0.40'], ['合成データで 1-NSW の嫉妬', '露出の公平性より 40% 超減']],
      venue: 'KDD 2022', title: ['Fair Ranking as Fair Division:', 'Impact-Based Individual Fairness in Ranking'], tsize: 28,
      sub: '公平分配としての公平な順位づけ', authors: ['Yuta Saito, Thorsten Joachims'], url: 'arxiv.org/abs/2206.07247'
    });
    return S;
  }

  function showImp(im, t, t0) {
    im.bars.forEach(function (b, k) {
      var a = t0 + k * 0.4;
      b.rect.setAttribute('width', b.w * H.ease(seg(t, a, a + 0.7)));
      b.lab.setAttribute('opacity', seg(t, a + 0.5, a + 0.9));
    });
    im.u.setAttribute('opacity', seg(t, t0 + 1.4, t0 + 2.0));
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.al1.setAttribute('opacity', seg(t, 1.0, 1.6));
    showImp(S.im1, t, 2.0);
    S.n1.setAttribute('opacity', seg(t, 4.2, 4.8));
    S.al2.setAttribute('opacity', seg(t, 9.0, 9.6));
    showImp(S.im2, t, 10.0);
    S.env2.setAttribute('opacity', seg(t, 12.0, 12.6));
    S.n2.setAttribute('opacity', seg(t, 12.8, 13.4));
    S.al3.setAttribute('opacity', seg(t, 17.0, 17.6));
    showImp(S.im3, t, 18.0);
    S.n3.setAttribute('opacity', seg(t, 20.2, 20.8));
    TZ.renderBars(S.bars4, t);
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
