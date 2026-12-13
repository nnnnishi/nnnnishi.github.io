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
// teaser-scenes.js — R. Kishimoto, R. Takehi, K. Tanaka, M. Nomura, R. Togashi, Y. Tomita, Y. Saito,
// Beyond Match Maximization and Fairness: Retention-Optimized Two-Sided Matching (ICLR 2026). Unofficial explainer.
// Scene 1: match maximisation concentrates matches and users with few matches leave (模式図).
// Scene 2: a concave retention curve f(m): the first matches matter most (模式図, curve drawn by the explainer).
// Scene 3: the objective of Eq. (9): receiver gain + recommended user's gain (toy numbers by the explainer).
// Scene 4: FairCo vs MRet histograms of m - b (模式図 of the trend described for Figure 5).
// Scene 5: title card. "about 70% of the matches of Max Match" is stated in Section 4.1 of the paper (arXiv v3).
// Colours: orange = Max Match / FairCo and the users who leave; blue = MRet and retention gains.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">マッチ数の最大化</span>では人気の利用者にマッチが集まり、マッチの少ない利用者がやめていく。', en: '' },
    { ja: '継続確率はマッチ数の凹関数と仮定する。最初の数マッチほど継続を大きく押し上げる。', en: '' },
    { ja: '<span class="B">MRet</span> は推薦を受ける側と推薦される側の継続確率の増分の和で相手を選ぶ。', en: '' },
    { ja: '<span class="A">公平性の方法</span>は満足するマッチ数を見ずに配る。MRet は足りない利用者に配る。', en: '' },
    { ja: 'マッチ数でも公平性でもなく、利用者の継続を推薦の目的にした研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: matches concentrate on popular users =====
    var g1 = S.g[0];
    T(g1, 60, 70, '各利用者の累積マッチ数（Max Match）', { 'font-size': 15, fill: C.muted });
    var ms = [9, 7, 2, 1, 0, 0];
    S.rows1 = ms.map(function (m, k) {
      var y = 100 + k * 58, row = el('g', {}, g1);
      el('circle', { cx: 80, cy: y + 18, r: 16, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, row);
      T(row, 80, y + 23, String.fromCharCode(65 + k), { 'font-size': 14, 'text-anchor': 'middle', fill: C.ink });
      el('rect', { x: 110, y: y + 6, width: 400, height: 24, rx: 4, fill: C.panel }, row);
      var bar = el('rect', { x: 110, y: y + 6, width: 0, height: 24, rx: 4, fill: C.a }, row);
      var lab = el('text', { x: 118 + m * 40, y: y + 24, 'font-size': 14, fill: C.muted }, row);
      lab.textContent = m + ' 件';
      var gone = T(row, 560, y + 24, m <= 1 ? 'やめる' : '', { 'font-size': 15, 'font-weight': 650, fill: C.a });
      return { row: row, bar: bar, lab: lab, w: m * 40, gone: gone, t0: 0.8 + k * 0.4, m: m };
    });
    S.p1 = TZ.panel(g1, PX + 20, 130, 'マッチ数の最大化', C.a, [['マッチ確率の高い順に', 16], ['並べると、人気の利用者に', 16], ['マッチが集まる', 16], null, ['マッチの少ない利用者は', 15, C.muted], ['翌月に来なくなりやすい', 15, C.muted]]);
    TZ.note(g1, '模式図（マッチ数は解説者が置いた例）');

    // ===== scene 2: concave retention curve =====
    var g2 = S.g[1];
    var X0 = 110, X1 = 520, Y0 = 440, Y1 = 110;
    function cx(m) { return X0 + m / 10 * (X1 - X0); }
    function fy(m) { var v = 0.25 + 0.7 * (1 - Math.exp(-0.45 * m)); return Y0 - v * (Y0 - Y1); }
    el('line', { x1: X0, y1: Y0, x2: X1 + 10, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: X0, y1: Y0, x2: X0, y2: Y1 - 20, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, X1 + 10, Y0 + 30, '累積マッチ数 m', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g2, X0 - 10, Y1 - 30, '継続確率 f(x, m)', { 'font-size': 15, fill: C.muted });
    var d = '';
    for (var i = 0; i <= 100; i++) { var m = i / 10; d += (i ? 'L' : 'M') + cx(m).toFixed(1) + ' ' + fy(m).toFixed(1); }
    S.curve = el('path', { d: d, fill: 'none', stroke: C.b, 'stroke-width': 3, 'stroke-linecap': 'round' }, g2);
    S.curveLen = 600;
    S.curve.setAttribute('stroke-dasharray', S.curveLen);
    function step(m0, lab) {
      var g = el('g', {}, g2);
      el('line', { x1: cx(m0), y1: fy(m0), x2: cx(m0 + 1), y2: fy(m0), stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }, g);
      el('line', { x1: cx(m0 + 1), y1: fy(m0), x2: cx(m0 + 1), y2: fy(m0 + 1), stroke: C.a, 'stroke-width': 4 }, g);
      if (m0 === 0) T(g, cx(m0 + 1) + 10, (fy(m0) + fy(m0 + 1)) / 2 + 5, lab, { 'font-size': 14, fill: C.a, 'font-weight': 600 });
      else T(g, cx(m0 + 1), fy(m0 + 1) + 34, lab, { 'font-size': 14, fill: C.a, 'font-weight': 600, 'text-anchor': 'middle' });
      return g;
    }
    S.s2a = step(0, '1 件目の増分');
    S.s2b = step(7, '8 件目の増分');
    S.p2 = TZ.panel(g2, PX + 20, 140, '凹な継続確率', C.b, [['マッチが増えるほど', 16], ['継続確率の伸びは鈍る', 16], null, ['利用者ごとに、属性と履歴から', 15, C.muted], ['回帰（XGBoost）で推定する', 15, C.muted]]);
    TZ.note(g2, '模式図（曲線は解説者が描いた例）');

    // ===== scene 3: receiver gain + candidate gain =====
    var g3 = S.g[2];
    T(g3, 60, 70, '受け手 R に 1 人だけ推薦する場合', { 'font-size': 15, fill: C.muted });
    var cand = [['候補 A', 10, 40], ['候補 B', 45, 5], ['候補 C', 30, 30]];
    var BX = 170, SC = 5.2;
    S.bars3 = [];
    cand.forEach(function (c, k) {
      var y = 110 + k * 92;
      T(g3, 60, y + 30, c[0], { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      var r1 = el('rect', { x: BX, y: y + 8, width: 0, height: 34, fill: C.b, 'fill-opacity': 0.45 }, g3);
      var r2 = el('rect', { x: BX + c[1] * SC, y: y + 8, width: 0, height: 34, fill: C.b }, g3);
      var tot = el('text', { x: BX + (c[1] + c[2]) * SC + 10, y: y + 32, 'font-size': 16, 'font-weight': 650, fill: k === 2 ? C.b : C.ink }, g3);
      tot.textContent = '計 ' + (c[1] + c[2]) + ' 点' + (k === 2 ? '（選ぶ）' : '');
      S.bars3.push({ r1: r1, r2: r2, w1: c[1] * SC, w2: c[2] * SC, tot: tot, t0: 16.8 + k * 0.6 });
    });
    S.leg3 = el('g', {}, g3);
    el('rect', { x: 170, y: 392, width: 18, height: 18, fill: C.b, 'fill-opacity': 0.45 }, S.leg3);
    T(S.leg3, 196, 406, '受け手 R の継続確率の増分', { 'font-size': 14, fill: C.ink });
    el('rect', { x: 170, y: 420, width: 18, height: 18, fill: C.b }, S.leg3);
    T(S.leg3, 196, 434, '推薦される候補の継続確率の増分', { 'font-size': 14, fill: C.ink });
    S.p3 = TZ.panel(g3, PX + 20, 130, '両側の増分の和', C.b, [['A は候補の、B は受け手の', 15], ['増分が大きいが、和では', 15], ['C がいちばん大きい', 15], null, ['凹性を使った下界により、', 15, C.muted], ['候補ごとの得点で', 15, C.muted], ['並べ替えるだけで決まる', 15, C.muted]]);
    TZ.note(g3, '模式図（点数は解説者が置いた例）');

    // ===== scene 4: histogram of m - b =====
    var g4 = S.g[3];
    T(g4, 60, 70, '残った利用者の「実際のマッチ数 − 満足するマッチ数 b」の分布', { 'font-size': 15, fill: C.muted });
    function hist(x0, title, col, hs) {
      var g = el('g', {}, g4), rects = [];
      T(g, x0, 120, title, { 'font-size': 17, 'font-weight': 650, fill: col });
      var zx = x0 + 4 * 32;
      el('line', { x1: x0, y1: 400, x2: x0 + 9 * 32, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g);
      el('line', { x1: zx, y1: 150, x2: zx, y2: 410, stroke: C.ink, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, g);
      T(g, zx, 428, '0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      T(g, x0 + 30, 452, '足りない', { 'font-size': 14, fill: C.a, 'text-anchor': 'middle' });
      T(g, x0 + 9 * 32 - 30, 452, '足りている', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
      hs.forEach(function (h, i) {
        var r = el('rect', { x: x0 + i * 32 + 2, y: 400, width: 28, height: 0, fill: col, 'fill-opacity': i < 4 ? 1 : 0.75 }, g);
        rects.push({ r: r, h: h });
      });
      return { g: g, rects: rects };
    }
    S.h1 = hist(70, 'FairCo', C.a, [20, 60, 120, 190, 210, 160, 100, 45, 15]);
    S.h2 = hist(420, 'MRet', C.b, [0, 5, 10, 30, 230, 200, 130, 60, 20]);
    S.p4 = TZ.panel(g4, 760, 160, '', C.b, [['FairCo は b を', 15], ['見ずに配るので', 15], ['足りない人が', 15], ['多く残る', 15], null, ['MRet はほとんど', 15, C.b, 600], ['0 以上になる', 15, C.b, 600]]);
    TZ.note(g4, '模式図（論文 Figure 5 の傾向を解説者が描いたもの。高さは実測値ではない）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['合成データのマッチ数', 'Max Match の約 70%'], ['継続率', '比べたどの方法より高い']],
      venue: 'ICLR 2026', title: ['Beyond Match Maximization and Fairness:', 'Retention-Optimized Two-Sided Matching'], tsize: 29,
      sub: 'マッチ数の最大化と公平性を超えて：利用者の継続を最適化する双方向マッチング',
      authors: ['R. Kishimoto, R. Takehi, K. Tanaka, M. Nomura,', 'R. Togashi, Y. Tomita, Y. Saito'], url: 'arxiv.org/abs/2602.15752'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.rows1.forEach(function (r) {
      r.bar.setAttribute('width', r.w * seg(t, r.t0, r.t0 + 0.8));
      r.lab.setAttribute('opacity', seg(t, r.t0 + 0.6, r.t0 + 1.0));
      r.gone.setAttribute('opacity', seg(t, 4.6, 5.2));
      r.row.setAttribute('opacity', r.m <= 1 ? 1 - 0.6 * seg(t, 5.4, 6.4) : 1);
    });
    S.p1.setAttribute('opacity', seg(t, 3.4, 4.2));
    S.curve.setAttribute('stroke-dashoffset', S.curveLen * (1 - seg(t, 8.5, 10.5)));
    S.s2a.setAttribute('opacity', seg(t, 11.0, 11.6));
    S.s2b.setAttribute('opacity', seg(t, 12.2, 12.8));
    S.p2.setAttribute('opacity', seg(t, 13.0, 13.8));
    S.bars3.forEach(function (b) {
      b.r1.setAttribute('width', b.w1 * seg(t, b.t0, b.t0 + 0.6));
      b.r2.setAttribute('width', b.w2 * seg(t, b.t0 + 0.5, b.t0 + 1.1));
      b.tot.setAttribute('opacity', seg(t, b.t0 + 1.0, b.t0 + 1.4));
    });
    S.leg3.setAttribute('opacity', seg(t, 16.4, 17.0));
    S.p3.setAttribute('opacity', seg(t, 19.6, 20.4));
    [S.h1, S.h2].forEach(function (h, j) {
      h.rects.forEach(function (o, i) {
        var hh = o.h * seg(t, 24.8 + j * 1.6 + i * 0.08, 25.6 + j * 1.6 + i * 0.08);
        o.r.setAttribute('y', 400 - hh); o.r.setAttribute('height', hh);
      });
    });
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
