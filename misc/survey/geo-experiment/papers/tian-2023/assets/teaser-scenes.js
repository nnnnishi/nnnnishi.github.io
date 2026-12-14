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
  // a row of slot cells (one resource's timeline). returns array of rects; fill set in render or here
  // o: {x, y, n, w, h, label, states:[0 free | 1 booked | 2 highlight-a | 3 highlight-b], gap}
  function slots(g, o) {
    var cells = [], gap = o.gap == null ? 3 : o.gap;
    if (o.label) T(g, o.x - 12, o.y + o.h / 2 + 6, o.label, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
    for (var k = 0; k < o.n; k++) {
      var s = o.states ? o.states[k] : 0;
      cells.push(el('rect', { x: o.x + k * o.w, y: o.y, width: o.w - gap, height: o.h, rx: 4,
        fill: s === 1 ? C.gray : s === 2 ? C.a : s === 3 ? C.b : '#fff', stroke: s ? 'none' : C.hair, 'stroke-width': 1.4 }, g));
    }
    return cells;
  }
  function fillOf(s) { return s === 1 ? C.gray : s === 2 ? C.a : s === 3 ? C.b : s === 4 ? '#FCEBDF' : s === 5 ? C.bsoft : '#fff'; }
  return { T: T, panel: panel, pairs: pairs, renderBars: renderBars, title: title, note: note, fades: fades, tree: tree, slots: slots, fillOf: fillOf };
})();
// =====================================================================
// teaser-scenes.js — Tian, Lee & Panchenko, Synthetic Controls with Multiple Outcomes (arXiv 2304.02272v2).
// Unofficial explainer. Scenes 1–3 are schematics (labelled 模式図); scene 3 draws the rates 1/sqrt(K T0)
// for K = 1, 3, 10 (orders only). Scene 4 uses Table 1 of the paper (d = 1 bias and d = 0 rejection, T0 = 5).
// Colours: orange = conventional single-outcome SC; blue = multiple-outcome SC.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '処置前の期間が短いと、合成コントロールの重みが<span class="A">一時的なノイズに合わせ込まれる</span>。', en: '' },
    { ja: '同じ要因で動く<span class="B">関連した結果変数を積み増し</span>、1組の重みで K × T₀ 個の値に合わせる。', en: '' },
    { ja: 'バイアスは <span class="A">1/√T₀</span> から <span class="B">1/√(K T₀)</span> の速さで小さくなる。', en: '' },
    { ja: '結果変数を増やすとバイアスが減り、<span class="B">並べ替え検定の棄却率も名目の 10% に近づく</span>。', en: '' },
    { ja: '時間の次元を、関連した結果変数の次元で補う合成コントロール法。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 25, 33, 40];

  function bars(g, o) {
    // o: {x0, x1, vmax, y0, rowH, rows:[{label, v, col, lab}], ref, refLab, title, t0}
    var sc = function (v) { return o.x0 + v / o.vmax * (o.x1 - o.x0); }, items = [];
    T(g, o.x0, o.y0 - 30, o.title, { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    var yEnd = o.y0 + o.rows.length * o.rowH;
    el('line', { x1: o.x0, x2: o.x0, y1: o.y0 - 8, y2: yEnd, stroke: C.ink, 'stroke-width': 1.5 }, g);
    if (o.ref != null) {
      el('line', { x1: sc(o.ref), x2: sc(o.ref), y1: o.y0 - 8, y2: yEnd + 6, stroke: C.muted, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, g);
      T(g, sc(o.ref), yEnd + 24, o.refLab, { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    }
    o.rows.forEach(function (r, i) {
      var y = o.y0 + i * o.rowH, bh = o.rowH - 18;
      if (o.labels) T(g, o.x0 - 12, y + bh / 2 + 6, r.label, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: o.x0, y: y, width: 0, height: bh, fill: r.col }, g);
      var lab = el('text', { x: sc(r.v) + 6, y: y + bh / 2 + 5, 'font-size': 14, 'font-weight': 600, fill: r.col }, g);
      lab.textContent = r.lab;
      items.push({ rect: rect, lab: lab, w: sc(r.v) - o.x0, t0: o.t0 + i * 0.45 });
    });
    return items;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: overfitting with short pre-period =====
    var g1 = S.g[0];
    var X0 = 90, DX = 60, T0 = 3, NT = 9, Y0 = 290;
    function px(t) { return X0 + t * DX; }
    var rnd = H.rng(11), ctrls = [];
    for (var j = 0; j < 7; j++) {
      var lvl = (rnd() - 0.5) * 140, slope = (rnd() - 0.5) * 10, pts = [];
      for (var t = 0; t < NT; t++) pts.push(Y0 + lvl + slope * t + (rnd() - 0.5) * 30);
      ctrls.push(pts);
    }
    function path(pts) { return pts.map(function (y, t) { return (t ? 'L' : 'M') + px(t) + ' ' + y.toFixed(1); }).join(''); }
    ctrls.forEach(function (p) { el('path', { d: path(p), fill: 'none', stroke: C.gray, 'stroke-width': 2 }, g1); });
    var treated = [], sc = [];
    for (var t2 = 0; t2 < NT; t2++) {
      var base = Y0 - 20 - 4 * t2 + Math.sin(t2 * 1.3) * 12;
      treated.push(t2 < T0 ? base : base - 20 * (t2 - T0 + 1) / 3);
      sc.push(t2 < T0 ? base : base + 18 * Math.sin(t2 * 1.7) + 12 * (t2 - T0));
    }
    el('rect', { x: px(0) - 10, y: 110, width: px(T0 - 1) - px(0) + 30, height: 340, fill: C.panel }, g1).parentNode.insertBefore(g1.lastChild, g1.firstChild);
    T(g1, px(0), 130, '処置前 T₀ = 3', { 'font-size': 14, fill: C.muted });
    el('line', { x1: px(T0 - 1) + 30, x2: px(T0 - 1) + 30, y1: 110, y2: 450, stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, g1);
    el('path', { d: path(treated), fill: 'none', stroke: C.ink, 'stroke-width': 3.5 }, g1);
    S.sc1 = el('path', { d: path(sc), fill: 'none', stroke: C.a, 'stroke-width': 3.5, 'stroke-dasharray': '8 6' }, g1);
    T(g1, px(NT - 1) + 10, treated[NT - 1] + 5, '処置単位', { 'font-size': 15, 'font-weight': 600, fill: C.ink });
    T(g1, px(NT - 1) + 10, sc[NT - 1] + 5, '合成コントロール', { 'font-size': 15, 'font-weight': 600, fill: C.a });
    S.p1 = TZ.panel(g1, 745, 170, '', C.a, [['3点にはぴったり合うが', 16], ['重みがノイズを拾い', 16, C.a, 600], ['処置後の反実仮想がずれる', 16, C.a, 600], null, ['灰 = 対照単位', 14, C.muted]]);
    TZ.note(g1, '模式図（真の効果は 0 とした）');

    // ===== scene 2: stacking outcomes =====
    var g2 = S.g[1];
    var names = ['GDP', '物価', '貿易', '税収', 'エネルギー'];
    S.cells2 = [];
    names.forEach(function (nm, k) {
      T(g2, 200, 150 + k * 62 + 26, nm, { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
      for (var t = 0; t < 3; t++) {
        var r = el('rect', { x: 220 + t * 90, y: 150 + k * 62, width: 80, height: 44, rx: 6, fill: k === 0 ? C.a : C.b, opacity: 0 }, g2);
        S.cells2.push({ r: r, k: k, t: t });
      }
    });
    [0, 1, 2].forEach(function (t) { T(g2, 260 + t * 90, 135, 't = ' + (t + 1), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }); });
    S.cnt2 = el('text', { x: 560, y: 240, 'font-size': 30, 'font-weight': 650, fill: C.b }, g2);
    S.p2 = TZ.panel(g2, 560, 290, '', C.b, [['重みは1組（非負で和が 1）', 16], ['共通の要因 μᵢ が前提', 16], null, ['平均を引いた版で', 15, C.muted], ['水準の差も許す', 15, C.muted]]);
    TZ.note(g2, '模式図（K = 5、T₀ = 3）');

    // ===== scene 3: bias orders =====
    var g3 = S.g[2];
    var BX0 = 110, BX1 = 560, BY0 = 440, BY1 = 130;
    function bx(t) { return BX0 + (t - 1) / 19 * (BX1 - BX0); }
    function by(v) { return BY0 - v * (BY0 - BY1); }
    el('line', { x1: BX0, x2: BX1, y1: BY0, y2: BY0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: BX0, x2: BX0, y1: BY0, y2: BY1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    [1, 5, 10, 15, 20].forEach(function (t) { T(g3, bx(t), BY0 + 22, String(t), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }); });
    T(g3, BX1, BY0 + 48, '処置前の期間 T₀', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g3, BX0 - 10, BY1 - 24, 'バイアスの上界のオーダー', { 'font-size': 15, fill: C.muted });
    S.cv3 = [[1, C.a, 'K = 1（従来）'], [3, '#5B7FE0', 'K = 3'], [10, C.b, 'K = 10']].map(function (k, i) {
      var d = '';
      for (var t = 1; t <= 20; t += 0.25) d += (t > 1 ? 'L' : 'M') + bx(t).toFixed(1) + ' ' + by(1 / Math.sqrt(k[0] * t)).toFixed(1);
      var p = el('path', { d: d, fill: 'none', stroke: k[1], 'stroke-width': 3.5, 'stroke-dasharray': 1000, 'stroke-dashoffset': 1000 }, g3);
      var l = T(g3, BX1 + 10, by(1 / Math.sqrt(k[0] * 20)) + 5 - (i === 2 ? 0 : 0) + (i === 1 ? -6 : 0) + (i === 2 ? 8 : 0), k[2], { 'font-size': 15, 'font-weight': 650, fill: k[1] });
      return { p: p, l: l };
    });
    S.p3 = TZ.panel(g3, 680, 200, '命題1', C.b, [['従来：O(1/√T₀)', 16, C.a, 600], ['複数：O(1/√(K T₀))', 16, C.b, 600], null, ['T₀ = 2 でも K = 10 なら', 15], ['T₀ = 20 の従来と同じオーダー', 15]]);
    TZ.note(g3, '模式図（オーダーのみ、定数は省略）');

    // ===== scene 4: Table 1 =====
    var g4 = S.g[3];
    var rows = [['従来 SC', C.a], ['K = 1', C.b], ['K = 3', C.b], ['K = 10', C.b]];
    S.b4a = bars(g4, { x0: 190, x1: 430, vmax: 2.2, y0: 150, rowH: 64, t0: 26.0, labels: true, title: '平均絶対バイアス（d = 1、T₀ = 5）', ref: 0.8, refLab: '理想 ≈ 0.8',
      rows: [1.94, 1.43, 1.32, 1.22].map(function (v, i) { return { label: rows[i][0], v: v, col: rows[i][1], lab: v.toFixed(2) }; }) });
    S.b4b = bars(g4, { x0: 600, x1: 860, vmax: 0.65, y0: 150, rowH: 64, t0: 27.6, labels: false, title: '10%検定の棄却率（d = 0、T₀ = 5）', ref: 0.10, refLab: '名目 0.10',
      rows: [0.57, 0.48, 0.19, 0.13].map(function (v, i) { return { label: rows[i][0], v: v, col: rows[i][1], lab: v.toFixed(2) }; }) });
    TZ.note(g4, '論文の表1より（5000回のシミュレーション）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['バイアスのオーダー', 'O(1/√(K T₀))'], ['西ドイツの例', '1989年の9変数だけで合わせる']],
      venue: 'ARXIV 2023', title: ['Synthetic Controls with Multiple Outcomes'], tsize: 32,
      sub: '複数の結果変数を使う合成コントロール法',
      authors: ['Wei Tian, Seojeong Lee, Valentyn Panchenko'], url: 'arxiv.org/abs/2304.02272'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.sc1.setAttribute('opacity', seg(t, 1.5, 2.5));
    S.p1.setAttribute('opacity', seg(t, 3.5, 4.3));
    var a = seg(t, 9.0, 10.0), b = seg(t, 10.6, 13.0);
    S.cells2.forEach(function (c) {
      var o = c.k === 0 ? a : H.clamp(b * 4 - (c.k - 1) + 0.0);
      c.r.setAttribute('opacity', o);
    });
    var n = 3 + Math.round(12 * b);
    S.cnt2.textContent = (b > 0 ? 'K × T₀ = ' : 'T₀ = ') + n + ' 個';
    S.cnt2.setAttribute('fill', b > 0 ? C.b : C.a);
    S.cnt2.setAttribute('opacity', a);
    S.p2.setAttribute('opacity', seg(t, 13.2, 14.0));
    S.cv3.forEach(function (c, i) {
      c.p.setAttribute('stroke-dashoffset', 1000 * (1 - seg(t, 16.8 + i * 1.3, 18.4 + i * 1.3)));
      c.l.setAttribute('opacity', seg(t, 18.0 + i * 1.3, 18.6 + i * 1.3));
    });
    S.p3.setAttribute('opacity', seg(t, 21.0, 21.8));
    TZ.renderBars(S.b4a, t);
    TZ.renderBars(S.b4b, t);
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
