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
// teaser-scenes.js — Patro, Chakraborty, Ganguly, Gummadi, Incremental Fairness in Two-Sided Market Platforms:
// On Smoothly Updating Recommendations (AAAI 2020). Unofficial explainer.
// Scenes 1 and 3 are schematics with explainer-chosen toy numbers (labelled 模式図).
// Scene 2 uses Table 1 of the paper; scene 4 uses the Π column of Table 2 (η = 10, k = 10).
// Colours: orange = immediate update and the baselines (CanD, IRF); blue = the ILP-based incremental update.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '新しい推薦モデルを<span class="A">すぐに全員へ適用する</span>と、提供者の露出が一度に入れ替わる。', en: '' },
    { ja: '3 種類の更新を再現すると、69.2〜98.7% の提供者で露出が 100% 以上変わった。', en: '' },
    { ja: '<span class="B">整数計画</span>は利用者が来るたびに、目標の露出に近く効用の下限も満たす k 件を選ぶ。', en: '' },
    { ja: '1 段階での最大の変化は、ILP-EL では即時更新の 11〜13% にとどまった。', en: '' },
    { ja: '提供者には露出の滑らかな変化を、利用者には最低限の効用を保証する段階的な更新の提案。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: immediate update (toy) =====
    var g1 = S.g[0];
    T(g1, 60, 80, '提供者ごとの露出の割合', { 'font-size': 15, fill: C.muted });
    S.lab1a = T(g1, 60, 106, '期間 0：旧モデルの上位 k 件', { 'font-size': 15, 'font-weight': 600, fill: C.muted });
    S.lab1b = T(g1, 60, 106, '期間 1：新モデルの上位 k 件', { 'font-size': 15, 'font-weight': 600, fill: C.a });
    var olds = [0.30, 0.22, 0.18, 0.14, 0.10, 0.06], news = [0.04, 0.10, 0.32, 0.06, 0.22, 0.26];
    S.b1 = [];
    olds.forEach(function (v, i) {
      var y = 130 + i * 52, W = 1100;
      T(g1, 60, y + 20, '提供者 ' + (i + 1), { 'font-size': 15, fill: C.ink });
      var ghost = el('rect', { x: 150, y: y + 4, width: W * v, height: 22, rx: 4, fill: 'none', stroke: C.gray, 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }, g1);
      var bar = el('rect', { x: 150, y: y + 4, width: W * v, height: 22, rx: 4, fill: C.gray }, g1);
      S.b1.push({ bar: bar, ghost: ghost, w0: W * v, w1: W * news[i] });
    });
    S.p1 = TZ.panel(g1, PX, 140, '即時更新', C.a, [['次の期間から全員の推薦を', 16], ['新しいモデルの上位 k 件にする', 16], null, ['露出の割合が一度に', 15, C.muted], ['大きく入れ替わる', 15, C.muted]]);
    TZ.note(g1, '模式図（数値は解説者が置いた例）');

    // ===== scene 2: Table 1 =====
    var g2 = S.g[1];
    T(g2, 60, 80, '即時更新で露出が 100% 以上変わった提供者の割合（論文 Table 1）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.b2 = TZ.pairs(g2, {
      x0: 230, x1: 820, v0: 0, v1: 100, y0: 130, rowH: 90, t0: 9.0, dt: 1.0,
      ticks: [0, 25, 50, 75, 100], fmt: function (v) { return v + '%'; },
      rows: [
        { label: 'Amazon-M', a: 83.8, la: '83.8%' },
        { label: 'Amazon-D', a: 69.2, la: '69.2%' },
        { label: 'GoogleLoc-F', a: 98.71, la: '98.71%' }
      ]
    });
    S.t2 = T(g2, 60, 472, 'Amazon-M はモデルの変更、Amazon-D は学習データの追加、GoogleLoc-F は特徴（距離）の追加', { 'font-size': 15, fill: C.muted });
    TZ.note(g2, '論文 Table 1 の数値から作図');

    // ===== scene 3: the ILP (toy) =====
    var g3 = S.g[2];
    var X0 = 90, X1 = 560, Y0 = 400, Y1 = 120;
    var sx = function (i) { return X0 + (X1 - X0) * i / 10; };
    var sy = function (v) { return Y0 - (Y0 - Y1) * v / 0.35; };
    T(g3, 60, 80, '段階 i の目標の露出（推定した最終の分布へ一直線）', { 'font-size': 15, fill: C.muted });
    el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: X0, x2: X0, y1: Y0, y2: Y1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    [0, 2, 4, 6, 8, 10].forEach(function (i) {
      T(g3, sx(i), Y0 + 24, String(i), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    T(g3, (X0 + X1) / 2, Y0 + 50, '段階 i（η = 10）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    var lines3 = [[0.30, 0.04, '提供者 1'], [0.18, 0.32, '提供者 3'], [0.10, 0.22, '提供者 5']];
    S.l3 = [];
    lines3.forEach(function (d) {
      var pts = [];
      for (var i = 0; i <= 10; i++) pts.push(sx(i) + ',' + sy(d[0] + (d[1] - d[0]) * i / 10));
      var pl = el('polyline', { points: pts.join(' '), fill: 'none', stroke: C.b, 'stroke-width': 3, 'stroke-dasharray': '1000', 'stroke-dashoffset': '1000' }, g3);
      var lb = T(g3, sx(10) + 8, sy(d[1]) + 5, d[2], { 'font-size': 14, fill: C.b });
      S.l3.push({ pl: pl, lb: lb });
    });
    S.p3 = TZ.panel(g3, PX, 140, '段階的な更新（ILP）', C.b, [['利用者が来るたびに', 16], ['整数計画で k 件を選ぶ', 16], null, ['目的：目標の露出との差を最小に', 15, C.muted], ['制約：新しいスコアでの効用が', 15, C.muted], ['　θᵢ ×（最大の効用）以上', 15, C.muted], null, ['θᵢ は段階ごとに 1 へ上げる', 15, C.muted]]);
    TZ.note(g3, '模式図（数値は解説者が置いた例）');

    // ===== scene 4: Π from Table 2 =====
    var g4 = S.g[3];
    T(g4, 60, 64, '1 段階での最大の変化 Π（即時更新を 1 とした比、論文 Table 2）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var BX = 300, BW = 480;
    var data = [['Amazon-M', 0.17, 0.95, 0.12], ['Amazon-D', 0.21, 0.19, 0.13], ['GoogleLoc-F', 0.16, 0.98, 0.11]];
    var meth = [['CanD', C.a, 0.45], ['IRF', C.a, 1], ['ILP-EL', C.b, 1]];
    el('line', { x1: BX, x2: BX, y1: 90, y2: 470, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: BX + BW, x2: BX + BW, y1: 90, y2: 470, stroke: C.muted, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, g4);
    T(g4, BX + BW, 490, '即時更新 = 1', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.b4 = [];
    data.forEach(function (d, i) {
      var y = 100 + i * 124;
      T(g4, 60, y + 52, d[0], { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      meth.forEach(function (m, k) {
        var yy = y + k * 34, w = BW * d[k + 1];
        T(g4, BX - 10, yy + 21, m[0], { 'font-size': 14, fill: m[1], 'text-anchor': 'end' });
        var rect = el('rect', { x: BX, y: yy + 4, width: 0, height: 24, fill: m[1], 'fill-opacity': m[2] }, g4);
        var lab = el('text', { x: BX + w + 8, y: yy + 22, 'font-size': 14, 'font-weight': 600, fill: m[1] }, g4);
        lab.textContent = d[k + 1].toFixed(2);
        S.b4.push({ rect: rect, lab: lab, w: w, t0: 24.6 + i * 1.4 + k * 0.35 });
      });
    });
    TZ.note(g4, '論文 Table 2 の数値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['1 段階の最大の変化（ILP-EL）', '即時更新の 0.11〜0.13'], ['利用者の効用', '各段階で下限 θᵢ を保証']],
      venue: 'AAAI 2020', title: ['Incremental Fairness in Two-Sided Market Platforms:', 'On Smoothly Updating Recommendations'], tsize: 28,
      sub: '二面市場での漸進的な公平性：推薦を滑らかに更新する',
      authors: ['Gourab K Patro, Abhijnan Chakraborty,', 'Niloy Ganguly, Krishna P. Gummadi'], url: 'doi.org/10.1609/aaai.v34i01.5349'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var j = H.ease(seg(t, 3.6, 4.0));
    S.b1.forEach(function (b) {
      b.bar.setAttribute('width', b.w0 + (b.w1 - b.w0) * j);
      b.bar.setAttribute('fill', j > 0.5 ? C.a : C.gray);
      b.ghost.setAttribute('opacity', j);
    });
    S.lab1a.setAttribute('opacity', 1 - j);
    S.lab1b.setAttribute('opacity', j);
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));
    TZ.renderBars(S.b2, t);
    S.t2.setAttribute('opacity', seg(t, 12.4, 13.0));
    S.l3.forEach(function (l, i) {
      var v = H.ease(seg(t, 17.0 + i * 0.4, 20.5 + i * 0.4));
      l.pl.setAttribute('stroke-dashoffset', String(1000 * (1 - v)));
      l.lb.setAttribute('opacity', seg(t, 20.4 + i * 0.4, 20.9 + i * 0.4));
    });
    S.p3.setAttribute('opacity', seg(t, 18.0, 18.8));
    S.b4.forEach(function (b) {
      b.rect.setAttribute('width', b.w * H.ease(seg(t, b.t0, b.t0 + 0.7)));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
