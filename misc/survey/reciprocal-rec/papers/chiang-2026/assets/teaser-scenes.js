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
// teaser-scenes.js — E. Chiang, K. Peng, R. Lichtenstein, B. McDaniel, K. O'Neil, D. Thomas, L. Wright,
// J. Kleinberg, E. Tardos, N. Garg, Personalized Recommendations Without Inducing Congestion:
// Mitigating Disparities in the NYC High School Match (arXiv 2610.08275v1). Unofficial explainer.
// Scene 1: recommendation-induced congestion at one program (模式図, seats and applicants set by the explainer).
// Scene 2: naive allocation, number of programs whose High-likelihood acceptance rate falls below 80% (Section 5.2).
// Scene 3: the two-stage method: nudge caps from historical data, then concave allocation (diagram).
// Scene 4: match rates to nudged programs by inventory size, Naive vs Balanced Capacitated (Section 5.2).
// Scene 5: title card with the RCT results (Figure 5 of the paper).
// Colours: orange = naive recommendation and congestion; blue = capacitated recommendation and its results.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '見込みが高いプログラムに<span class="A">多くの生徒を同時に推薦</span>すると、競争が増えて不合格が出る。', en: '' },
    { ja: '素朴な推薦では、推薦に従う生徒が増えるほど合格率が 80% を下回るプログラムが増える。', en: '' },
    { ja: '過去のデータで<span class="B">推薦の上限</span>を決め、その範囲で推薦を広く配る。', en: '' },
    { ja: '上限を置くと、近くに選択肢の少ない生徒の推薦先への合格率がとくに上がる。', en: '' },
    { ja: 'ニューヨーク市の 2025-26 年度の出願で、ランダム化比較試験を行った。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: congestion at a program =====
    var g1 = S.g[0];
    T(g1, 60, 70, 'あるプログラム（定員 6 席）に出願する、見込み High の生徒', { 'font-size': 15, fill: C.muted });
    el('rect', { x: 330, y: 150, width: 230, height: 240, rx: 14, fill: C.panel }, g1);
    T(g1, 445, 140, '定員 6 席', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    S.dots1 = [];
    for (var k = 0; k < 10; k++) {
      var orig = k < 4;
      var x0 = 90 + (k % 2) * 60, y0 = 140 + Math.floor(k / 2) * 56;
      var admitted = k < 6;
      var x1 = admitted ? 380 + (k % 3) * 65 : 640 + (k - 6) * 50, y1 = admitted ? 210 + Math.floor(k / 3) * 110 : 440;
      var c = el('circle', { cx: x0, cy: y0, r: 16, fill: orig ? C.gray : C.a }, g1);
      S.dots1.push({ c: c, x0: x0, y0: y0, x1: x1, y1: y1, orig: orig, admitted: admitted, t0: orig ? 1.0 : 3.0 + (k - 4) * 0.15 });
    }
    S.leg1 = el('g', {}, g1);
    el('circle', { cx: 80, cy: 450, r: 9, fill: C.gray }, S.leg1);
    T(S.leg1, 96, 456, 'もともと出願する生徒', { 'font-size': 14, fill: C.ink });
    el('circle', { cx: 80, cy: 480, r: 9, fill: C.a }, S.leg1);
    T(S.leg1, 96, 486, '推薦で新たに出願する生徒', { 'font-size': 14, fill: C.ink });
    S.rej1 = T(g1, 740, 410, '不合格', { 'font-size': 16, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    TZ.note(g1, '模式図（席と人数は解説者が置いた例）');

    // ===== scene 2: programs below 80% =====
    var g2 = S.g[1];
    T(g2, 60, 70, '見込み High の生徒の合格率が 80% を下回るプログラム（56 中）', { 'font-size': 15, fill: C.muted });
    S.bars2 = TZ.pairs(g2, { x0: 250, x1: 560, v0: 0, v1: 56, y0: 120, rowH: 92, t0: 9.0, dt: 1.0, ticks: [0, 28, 56],
      rows: [{ label: '20% が推薦に従う', a: 7, la: '7' }, { label: '50% が推薦に従う', a: 15, la: '15' }] });
    S.p2 = TZ.panel(g2, PX + 20, 140, '素朴な推薦', C.a, [['条件を満たす組すべてに', 15], ['推薦する', 15], null, ['推薦の上限を置くと、', 15, C.b, 600], ['合格率は 80% 以上に', 15, C.b, 600], ['保たれた', 15, C.b, 600]]);
    TZ.note(g2, '論文 5.2 節のシミュレーション（2024-25 年度のデータ）');

    // ===== scene 3: two-stage method =====
    var g3 = S.g[2];
    function box(x, y, w, h, title, lines, col) {
      var g = el('g', {}, g3);
      el('rect', { x: x, y: y, width: w, height: h, rx: 14, fill: '#fff', stroke: col, 'stroke-width': 2 }, g);
      T(g, x + 20, y + 36, title, { 'font-size': 18, 'font-weight': 650, fill: col });
      lines.forEach(function (l, i) { T(g, x + 20, y + 72 + i * 28, l, { 'font-size': 15, fill: C.ink }); });
      return g;
    }
    S.b3a = box(60, 100, 400, 170, '1. 推薦の上限を計算', ['前年の出願に推薦の効果を加えて', '受入保留でマッチを模擬し、合格率を', '保てる最大の上限を二分探索で探す'], C.b);
    S.b3b = box(60, 310, 400, 170, '2. 推薦を配る', ['今年の出願者に、上限の範囲で', '凹な目的の整数計画で配る', '（1 人に集めず、広く配る）'], C.b);
    S.ar3 = el('g', {}, g3);
    el('line', { x1: 260, y1: 272, x2: 260, y2: 300, stroke: C.ink, 'stroke-width': 2 }, S.ar3);
    el('path', { d: 'M252 296 L260 308 L268 296 Z', fill: C.ink }, S.ar3);
    S.p3 = TZ.panel(g3, 520, 140, '理論の保証', C.b, [['生徒の反応と混雑についての', 15], ['仮定のもとで、望ましいマッチの', 15], ['期待値は、目標の合格率 L を', 15], ['掛けた最適値以上になる', 15]]);
    TZ.note(g3, '論文 3.3 節の方法の模式図');

    // ===== scene 4: match rates by inventory size =====
    var g4 = S.g[3];
    T(g4, 60, 60, '推薦先への合格率（20% が推薦に従う場合）', { 'font-size': 15, fill: C.muted });
    var pct = function (v) { return v + '%'; };
    S.bars4 = TZ.pairs(g4, { x0: 250, x1: 560, v0: 0, v1: 100, y0: 110, rowH: 100, t0: 25.0, dt: 1.0, ticks: [0, 50, 100], fmt: pct,
      rows: [{ label: '近くの対象が 1 つ', a: 51.6, b: 76.2, la: '51.6%', lb: '76.2%' }, { label: '近くの対象が 5 つ以上', a: 91.3, b: 95.8, la: '91.3%', lb: '95.8%' }] });
    S.leg4 = el('g', {}, g4);
    el('rect', { x: PX + 20, y: 120, width: 18, height: 18, fill: C.a }, S.leg4);
    T(S.leg4, PX + 46, 134, '素朴な推薦', { 'font-size': 15, fill: C.ink });
    el('rect', { x: PX + 20, y: 150, width: 18, height: 18, fill: C.b }, S.leg4);
    T(S.leg4, PX + 46, 164, '上限つき（凹な目的）', { 'font-size': 15, fill: C.ink });
    S.p4 = TZ.panel(g4, PX + 20, 240, '', C.b, [['推薦の数は減るが、', 15], ['望ましいマッチは', 15], ['1,989 から 2,153 に', 15, C.b, 600]]);
    TZ.note(g4, '論文 5.2 節と Table 1 の値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['推薦先に出願（対照と処置）', '10.5% と 16.4%'], ['推薦先に合格（対照と処置）', '3.3% と 5.6%']],
      venue: 'arXiv 2026', title: ['Personalized Recommendations', 'Without Inducing Congestion'], tsize: 30,
      sub: 'ニューヨーク市の高校マッチングでの格差の緩和',
      authors: ['E. Chiang, K. Peng, R. Lichtenstein, B. McDaniel, K. O’Neil,', 'D. Thomas, L. Wright, J. Kleinberg, E. Tardos, N. Garg'], url: 'arxiv.org/abs/2610.08275'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.dots1.forEach(function (d) {
      var e = H.ease(seg(t, d.t0, d.t0 + 0.9));
      d.c.setAttribute('cx', d.x0 + (d.x1 - d.x0) * e);
      d.c.setAttribute('cy', d.y0 + (d.y1 - d.y0) * e);
      d.c.setAttribute('opacity', d.admitted ? 1 : 1 - 0.55 * seg(t, 4.8, 5.4));
    });
    S.leg1.setAttribute('opacity', seg(t, 0.6, 1.2));
    S.rej1.setAttribute('opacity', seg(t, 4.8, 5.4));
    TZ.renderBars(S.bars2, t);
    S.p2.setAttribute('opacity', seg(t, 12.0, 12.8));
    S.b3a.setAttribute('opacity', seg(t, 16.6, 17.2));
    S.ar3.setAttribute('opacity', seg(t, 18.0, 18.4));
    S.b3b.setAttribute('opacity', seg(t, 18.4, 19.0));
    S.p3.setAttribute('opacity', seg(t, 20.4, 21.2));
    TZ.renderBars(S.bars4, t);
    S.leg4.setAttribute('opacity', seg(t, 24.8, 25.4));
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
