// ---- shared helpers for the response-budget explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Gangopadhyay, Wang, Chiappa, Takamatsu, Adaptive Budget Optimization for Multichannel
// Advertising Using Combinatorial Bandits (arXiv 2502.02920). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses Table 1 (clicks / 1000, Predictive Analysis Tool).
// Colours: orange = baselines and their failure modes; blue = TUCB-MAE.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '毎日、総予算をサブキャンペーンに配る。予算に対するクリック数の反応はサブキャンペーンごとに違う。', en: '' },
    { ja: '数か月の運用では<span class="A">反応の曲線そのものが変わり</span>、変化の前の観測は今の反応を表さなくなる。', en: '' },
    { ja: '<span class="B">TUCB-MAE</span> は最良の予算より上だけを効率に応じて探索し、変化点でデータを切り替える。', en: '' },
    { ja: '予測分析ツールのグループでは、5つの比較手法よりクリック数が多かった（ほかの4グループでも同じ）。', en: '' },
    { ja: 'ログに残る担当者の配分と比べて、クリック数は19%以上多かった。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 680;
  var ox = 110, oy = 420, w = 460, h = 280;

  function axes(g, xl, yl) {
    el('line', { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g);
    el('line', { x1: ox, y1: oy, x2: ox, y2: oy - h, stroke: C.ink, 'stroke-width': 1.5 }, g);
    T(g, ox + w, oy + 28, xl, { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g, ox - 10, oy - h - 14, yl, { 'font-size': 15, fill: C.muted });
  }
  function pw(a, om) { var p = []; for (var i = 0; i <= 40; i++) { var u = i / 40; p.push((ox + u * w) + ' ' + (oy - a * Math.pow(u, om) * h)); } return 'M' + p.join(' L'); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: three sub-campaign curves =====
    var g1 = S.g[0];
    axes(g1, '予算', 'クリック数');
    S.cv1 = [[0.9, 0.45, 'A1'], [0.65, 0.6, 'A2'], [0.4, 0.8, 'A3']].map(function (c) {
      var g = el('g', {}, g1);
      el('path', { d: pw(c[0], c[1]), fill: 'none', stroke: C.ink, 'stroke-width': 2.5 }, g);
      T(g, ox + w + 8, oy - c[0] * h + 5, c[2], { 'font-size': 15, fill: C.ink });
      return g;
    });
    S.p1 = TZ.panel(g1, PX, 150, '毎日の配分', C.ink, [['N 個のサブキャンペーン', 15], ['総予算には上下限', 15], null, ['報酬はクリック数', 15, C.muted], ['（疑似コンバージョンも）', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: curve shifts =====
    var g2 = S.g[1];
    axes(g2, '予算', 'クリック数');
    S.old2 = el('path', { d: pw(0.85, 0.5), fill: 'none', stroke: C.gray, 'stroke-width': 2.5 }, g2);
    S.new2 = el('path', { d: pw(0.5, 0.5), fill: 'none', stroke: C.a, 'stroke-width': 3 }, g2);
    T(g2, ox + w - 4, oy - 0.85 * h - 12, '先月の反応', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    S.nl2 = T(g2, ox + w - 4, oy - 0.5 * h - 12, '今月の反応', { 'font-size': 14, fill: C.a, 'text-anchor': 'end' });
    S.p2 = TZ.panel(g2, PX, 150, '変わる反応', C.a, [['変化のあとは', 15], ['新しい観測が要る', 15], null, ['平均0の事前分布では', 15, C.muted], ['高い予算を探索しにくい', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: saturating mean + targeted UCB =====
    var g3 = S.g[2];
    axes(g3, '予算', 'クリック数');
    var bmax = 0.45, cap = 0.62;
    var mu = [], up = [], lo = [];
    for (var i = 0; i <= 40; i++) {
      var u = i / 40, m = u < bmax ? cap * Math.pow(u / bmax, 0.6) : cap;
      mu.push((ox + u * w) + ' ' + (oy - m * h));
      if (u >= bmax) { var s = 0.05 + 0.4 * (u - bmax); up.push((ox + u * w) + ' ' + (oy - Math.min(1, m + s) * h)); lo.unshift((ox + u * w) + ' ' + (oy - m * h)); }
    }
    S.band3 = el('path', { d: 'M' + up.join(' L') + ' L' + lo.join(' L') + 'Z', fill: C.bsoft }, g3);
    S.mu3 = el('path', { d: 'M' + mu.join(' L'), fill: 'none', stroke: C.b, 'stroke-width': 2.8 }, g3);
    S.bm3 = el('g', {}, g3);
    el('line', { x1: ox + bmax * w, x2: ox + bmax * w, y1: oy, y2: oy - h, stroke: C.b, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, S.bm3);
    T(S.bm3, ox + bmax * w, oy + 28, 'b_max', { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
    S.l3a = T(g3, ox + bmax * w + 16, oy - cap * h + 30, '最良の予算より上は推定値を止める', { 'font-size': 14, fill: C.b });
    S.l3b = T(g3, ox + bmax * w + 20, oy - h + 8, '上乗せはここだけ（効率で重み）', { 'font-size': 14, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 150, 'TUCB-MAE', C.b, [['① 飽和する平均', 15], ['② 狙いを絞った UCB', 15], ['③ 変化点の検出', 15], null, ['直近7日のモデルとの差が', 15, C.muted], ['しきい値を超えたら切替', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: clicks (Table 1, Predictive Analysis Tool) =====
    var g4 = S.g[3];
    T(g4, 70, 70, 'クリック数（千。予測分析ツールのグループ。論文の Table 1）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.b4 = TZ.pairs(g4, { x0: 200, x1: 580, v0: 0, v1: 250, y0: 110, rowH: 58, t0: 25, dt: 0.5, ticks: [0, 50, 100, 150, 200, 250],
      rows: [{ label: 'TUCB-MAE', b: 243.11, lb: '243.1' }, { label: 'UCB-NCPD', a: 220.98, la: '221.0' }, { label: 'UCB-MAE', a: 218.84, la: '218.8' },
             { label: 'UCB-SW', a: 217.44, la: '217.4' }, { label: 'UCB-DS', a: 187.71, la: '187.7' }, { label: 'TS-SW', a: 138.75, la: '138.8' }] });
    S.p4 = TZ.panel(g4, PX, 150, '5 グループすべてで最多', C.b, [['regret とクリック単価も', 15], ['すべてのグループで最小', 15], null, ['乱数の種 3 つの平均', 15, C.muted]]);
    TZ.note(g4, '論文の表の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['担当者の配分と比べたクリック数', '+19% 以上'], ['疑似コンバージョン', '+5.8%']],
      venue: 'ARXIV 2025', title: ['Adaptive Budget Optimization for Multichannel', 'Advertising Using Combinatorial Bandits'], tsize: 28,
      sub: '組合せバンディットによる複数チャネルの広告の適応的な予算最適化', authors: ['B. Gangopadhyay, Z. Wang, A. S. Chiappa, S. Takamatsu'], url: 'arxiv.org/abs/2502.02920 · github.com/sony/ABA'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.cv1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.8 + i * 0.8, 1.4 + i * 0.8)); });
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.8));
    var k = seg(t, 10, 12);
    S.new2.setAttribute('opacity', k); S.nl2.setAttribute('opacity', k);
    S.p2.setAttribute('opacity', seg(t, 12.4, 13.2));
    S.mu3.setAttribute('opacity', seg(t, 16.6, 17.4));
    S.l3a.setAttribute('opacity', seg(t, 17.4, 18.0));
    S.bm3.setAttribute('opacity', seg(t, 18.2, 18.8));
    S.band3.setAttribute('opacity', seg(t, 19.0, 19.8));
    S.l3b.setAttribute('opacity', seg(t, 19.4, 20.0));
    S.p3.setAttribute('opacity', seg(t, 20.2, 21.0));
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 28.4, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
