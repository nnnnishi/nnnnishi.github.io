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
// teaser-scenes.js — K. Kawamura, T. Udagawa, K. Tateno,
// Counterfactual Reciprocal Recommender Systems for User-to-User Matching (KDD 2025 Workshop TSMO). Unofficial explainer.
// Scene 1: the past policy shows popular users more, so the log over-represents them (模式図).
// Scene 2: pair-level display probability theta(u,v) and the IPS weight 1/theta (toy numbers by the explainer).
// Scene 3: clipping at c = 50 (the value used in Section 4.4) and self-normalisation by the sum of weights (toy numbers).
// Scene 4: LFRR vs CFRR-SNIPS on the Synthetic dataset (Table 1 of arXiv v1).
// Scene 5: title card (Coverage@10 0.504 -> 0.763 on Synthetic, NDCG@10 0.459 -> 0.475 on DBLP, Table 1).
// Colours: orange = learning on the biased log as it is (LFRR) and the popular users it favours; blue = CFRR.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '過去の推薦は人気の利用者を多く見せる。<span class="A">ログをそのまま学習</span>すると偏りが強まる。', en: '' },
    { ja: '組ごとの表示確率 θ(u, v) を推定し、観測された組を 1/θ で重みづけする。', en: '' },
    { ja: '<span class="B">CFRR</span> は重みに上限をかけ、重みの和で割って学習を安定させる。', en: '' },
    { ja: '合成データでは、誰かの上位 10 件に入る利用者の割合が 0.504 から 0.763 に増えた。', en: '' },
    { ja: '表示の偏りを、組ごとの逆傾向スコアと自己正規化で補正する相互推薦。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 620;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: exposure concentrates on popular users =====
    var g1 = S.g[0];
    T(g1, 60, 70, '過去の推薦方策で各利用者が表示された回数', { 'font-size': 15, fill: C.muted });
    var ex = [10, 8, 4, 2, 1, 0.5];
    S.rows1 = ex.map(function (v, k) {
      var y = 100 + k * 58, row = el('g', {}, g1);
      el('circle', { cx: 80, cy: y + 18, r: 16, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, row);
      T(row, 80, y + 23, String.fromCharCode(65 + k), { 'font-size': 14, 'text-anchor': 'middle', fill: C.ink });
      el('rect', { x: 110, y: y + 6, width: 400, height: 24, rx: 4, fill: C.panel }, row);
      var bar = el('rect', { x: 110, y: y + 6, width: 0, height: 24, rx: 4, fill: k < 2 ? C.a : C.gray }, row);
      return { bar: bar, w: v * 40, t0: 0.8 + k * 0.35 };
    });
    S.lab1 = el('g', {}, g1);
    T(S.lab1, 520, 140, '人気', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(S.lab1, 520, 430, 'ログにほとんど', { 'font-size': 14, fill: C.muted });
    T(S.lab1, 520, 450, '現れない', { 'font-size': 14, fill: C.muted });
    S.p1 = TZ.panel(g1, PX + 40, 130, 'ログの偏り', C.a, [['ログに残るのは', 16], ['表示した組の結果だけ', 16], null, ['そのまま学習すると', 15, C.muted], ['人気の利用者をさらに推薦し、', 15, C.muted], ['次のログも偏る', 15, C.muted]]);
    TZ.note(g1, '模式図（回数は解説者が置いた例）');

    // ===== scene 2: pair-level propensity and IPS weight =====
    var g2 = S.g[1];
    T(g2, 60, 70, '表示された組 (u, v) ごとの表示確率と重み', { 'font-size': 15, fill: C.muted });
    var pr = [['人気 × 人気', '0.5', 2], ['人気 × 少ない', '0.1', 10], ['少ない × 少ない', '0.01', 100]];
    T(g2, 250, 120, '表示確率 θ̂', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g2, 330, 120, '重み 1/θ̂', { 'font-size': 15, fill: C.muted });
    S.rows2 = pr.map(function (p, k) {
      var y = 150 + k * 90, row = el('g', {}, g2);
      T(row, 60, y + 28, p[0], { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      T(row, 250, y + 28, p[1], { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
      var bar = el('rect', { x: 330, y: y + 8, width: 0, height: 30, fill: C.b }, row);
      var lab = el('text', { x: 0, y: y + 30, 'font-size': 15, 'font-weight': 650, fill: C.b }, row);
      lab.textContent = String(p[2]);
      return { row: row, bar: bar, lab: lab, w: Math.min(p[2] * 2.6, 260), t0: 9.0 + k * 0.9 };
    });
    S.p2 = TZ.panel(g2, PX + 40, 140, '逆傾向スコア（IPS）', C.b, [['めったに表示されない組を', 16], ['重く数えて、全体を', 16], ['均等に見た損失を推定する', 16], null, ['ただし重みが極端になり、', 15, C.muted], ['分散が大きい', 15, C.muted]]);
    TZ.note(g2, '模式図（確率と重みは解説者が置いた例）');

    // ===== scene 3: clipping and self-normalisation =====
    var g3 = S.g[2];
    T(g3, 60, 70, '重みの上限 c = 50 と、重みの和による正規化', { 'font-size': 15, fill: C.muted });
    var W = [2, 10, 100], SC = 2.6, X0 = 200;
    S.bars3 = W.map(function (w, k) {
      var y = 110 + k * 60;
      T(g3, 60, y + 24, ['人気 × 人気', '人気 × 少ない', '少ない × 少ない'][k], { 'font-size': 15, fill: C.ink });
      var r = el('rect', { x: X0, y: y + 4, width: 0, height: 28, fill: C.b, 'fill-opacity': 0.55 }, g3);
      return { r: r, w: w * SC, wc: Math.min(w, 50) * SC, t0: 16.6 + k * 0.4 };
    });
    S.clip = el('g', {}, g3);
    el('line', { x1: X0 + 50 * SC, x2: X0 + 50 * SC, y1: 100, y2: 300, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, S.clip);
    T(S.clip, X0 + 50 * SC + 8, 300, '上限 c = 50', { 'font-size': 14, fill: C.ink, 'font-weight': 600 });
    // normalised stacked bar
    S.norm = el('g', {}, g3);
    T(S.norm, 60, 360, '重みの和で割った後の取り分', { 'font-size': 15, fill: C.muted });
    var tot = 2 + 10 + 50, x = 60, cols = [0.35, 0.6, 1];
    [2, 10, 50].forEach(function (w, k) {
      var ww = w / tot * 520;
      el('rect', { x: x, y: 380, width: ww, height: 34, fill: C.b, 'fill-opacity': cols[k], stroke: '#fff', 'stroke-width': 2 }, S.norm);
      x += ww;
    });
    T(S.norm, 60, 440, '和が 1 になるので、少数の重い組だけに', { 'font-size': 14, fill: C.muted });
    T(S.norm, 60, 460, '学習が引っ張られにくい', { 'font-size': 14, fill: C.muted });
    S.p3 = TZ.panel(g3, PX + 40, 130, 'CFRR の目的関数', C.b, [['SNIPS：重みの和で割る', 16], ['上限：大きすぎる重みを切る', 16], ['DR：結果モデルで補う（任意）', 16], null, ['表示確率は LightGBM で', 15, C.muted], ['利用者の特徴から推定', 15, C.muted]]);
    TZ.note(g3, '模式図（c = 50 は論文の実験の値、重みは解説者が置いた例）');

    // ===== scene 4: results on Synthetic =====
    var g4 = S.g[3];
    T(g4, 60, 70, '合成データ（論文 Table 1、乱数の種 10 通りの平均）', { 'font-size': 15, fill: C.muted });
    S.bars4 = TZ.pairs(g4, {
      x0: 230, x1: 600, v0: 0, v1: 1, y0: 110, rowH: 76, t0: 25.0, dt: 0.6, ticks: [0, 0.25, 0.5, 0.75, 1], fmt: function (v) { return String(v); },
      rows: [
        { label: 'NDCG@10', a: 0.299, b: 0.307, la: '0.299', lb: '0.307' },
        { label: 'MRR', a: 0.511, b: 0.527, la: '0.511', lb: '0.527' },
        { label: 'Coverage@10', a: 0.504, b: 0.763, la: '0.504', lb: '0.763' },
        { label: 'Gini（小さいほどよい）', a: 0.708, b: 0.535, la: '0.708', lb: '0.535' }
      ]
    });
    S.leg4 = el('g', {}, g4);
    el('rect', { x: 700, y: 130, width: 18, height: 18, fill: C.a }, S.leg4);
    T(S.leg4, 726, 144, 'LFRR', { 'font-size': 15, fill: C.ink });
    el('rect', { x: 700, y: 160, width: 18, height: 18, fill: C.b }, S.leg4);
    T(S.leg4, 726, 174, 'CFRR-SNIPS', { 'font-size': 15, fill: C.ink });
    S.p4 = TZ.panel(g4, 700, 240, '', C.b, [['精度はわずかに上がり、', 15], ['露出の広がりは', 15], ['大きく改善した', 15], null, ['DBLP と Epinions の', 14, C.muted], ['露出の改善はより小さい', 14, C.muted]]);

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['Coverage@10（合成データ）', '0.504 から 0.763'], ['NDCG@10（DBLP）', '0.459 から 0.475']],
      venue: 'KDD 2025 WORKSHOP (TSMO)', title: ['Counterfactual Reciprocal Recommender', 'Systems for User-to-User Matching'], tsize: 30,
      sub: '利用者どうしのマッチングのための反実仮想の相互推薦システム',
      authors: ['K. Kawamura, T. Udagawa, K. Tateno'], url: 'arxiv.org/abs/2508.01867'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.rows1.forEach(function (r) { r.bar.setAttribute('width', r.w * seg(t, r.t0, r.t0 + 0.8)); });
    S.lab1.setAttribute('opacity', seg(t, 3.2, 3.8));
    S.p1.setAttribute('opacity', seg(t, 3.8, 4.6));
    S.rows2.forEach(function (r) {
      var w = r.w * seg(t, r.t0, r.t0 + 0.8);
      r.bar.setAttribute('width', w);
      r.lab.setAttribute('x', 330 + w + 8);
      r.lab.setAttribute('opacity', seg(t, r.t0 + 0.5, r.t0 + 0.9));
    });
    S.p2.setAttribute('opacity', seg(t, 12.2, 13.0));
    var cl = seg(t, 18.8, 19.8);
    S.bars3.forEach(function (b) {
      var w = b.w * seg(t, b.t0, b.t0 + 0.7);
      b.r.setAttribute('width', w + (b.wc - b.w) * cl * (w >= b.wc ? 1 : 0));
    });
    S.clip.setAttribute('opacity', seg(t, 18.2, 18.8));
    S.norm.setAttribute('opacity', seg(t, 20.4, 21.2));
    S.p3.setAttribute('opacity', seg(t, 21.4, 22.2));
    S.leg4.setAttribute('opacity', seg(t, 24.6, 25.2));
    TZ.renderBars(S.bars4, t);
    S.p4.setAttribute('opacity', seg(t, 29.0, 29.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
