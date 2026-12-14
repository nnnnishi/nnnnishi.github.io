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
// teaser-scenes.js — Zong, Liang, Zhou, Jaques, Learn to Match: Two-Sided Matching with Temporally
// Extended Feedback (arXiv 2606.06744v2). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 2 plots the paper's revelation factor
// 1/(1+exp(-lambda*tenure)) with lambda = 1 and no noise. Scene 4 summarises which method was better on each
// metric as stated in Section 6.4 of the paper (no numbers read from the curves).
// Colours: orange = bandit view / CA-ETC; blue = temporally extended feedback / PPO.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'マッチングのバンディットでは<span class="A">組を作るとすぐ報酬が返る</span>。Learn2Match では<span class="B">面接、マッチ、在職中の学習、継続か解消</span>と時間をかけて進む。', en: '' },
    { ja: 'マッチ後の観測は、在職期間が長くなるほど相手の真の特徴に近づく。', en: '' },
    { ja: '評価は、安定マッチングとの差（後悔）、社会厚生、情報が足りないことによる損失（情報摩擦の損失）の 3 つ。', en: '' },
    { ja: '<span class="B">PPO</span> は後悔と社会厚生で <span class="A">CA-ETC</span> を上回ったが、情報摩擦の損失は大きかった。', en: '' },
    { ja: '強化学習の適応性とバンディットの協調した探索を組み合わせることを促すベンチマーク。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];

  function box(g, x, y, w, h, label, sub, color, soft) {
    var b = el('g', {}, g);
    el('rect', { x: x, y: y, width: w, height: h, rx: 12, fill: soft, stroke: color, 'stroke-width': 1.6 }, b);
    T(b, x + w / 2, y + 34, label, { 'font-size': 17, 'font-weight': 650, fill: color, 'text-anchor': 'middle' });
    if (sub) T(b, x + w / 2, y + 62, sub, { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    return b;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: one-step bandit vs four stages =====
    var g1 = S.g[0];
    T(g1, 80, 110, 'マッチングのバンディット', { 'font-size': 16, 'font-weight': 600, fill: C.a });
    S.b1 = [box(g1, 80, 130, 240, 84, '組を作る', '働き手が企業に申し込む', C.a, '#FCEBDF'),
            box(g1, 400, 130, 240, 84, 'すぐ報酬', '固定された選好 + 雑音', C.a, '#FCEBDF')];
    S.a1 = T(g1, 360, 180, '→', { 'font-size': 24, fill: C.a, 'text-anchor': 'middle' });
    T(g1, 80, 290, 'Learn2Match（時間的に広がったフィードバック）', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    var st = [['面接', '雑音つきで相手を観測'], ['マッチ', '面接した企業にだけ'], ['在職中の学習', '観測が徐々に真の値へ'], ['継続か解消', 'どちらからでも解消']];
    S.s1 = st.map(function (s, k) { return box(g1, 80 + k * 205, 310, 185, 84, s[0], s[1], C.b, C.bsoft); });
    S.n1 = T(g1, 80, 440, '報酬は、各期の解消のあとまで残った組だけが受け取る', { 'font-size': 15, fill: C.ink });
    TZ.note(g1, '模式図（論文 Figure 1、5.1 節をもとに解説者が作図）');

    // ===== scene 2: revelation curve =====
    var g2 = S.g[1];
    var X0 = 120, X1 = 600, Y0 = 440, Y1 = 120;
    function px(t) { return X0 + t / 6 * (X1 - X0); }
    function py(v) { return Y0 - v * (Y0 - Y1); }
    el('line', { x1: X0, y1: Y0, x2: X1, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: X0, y1: Y0, x2: X0, y2: Y1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: X0, y1: py(1), x2: X1, y2: py(1), stroke: C.muted, 'stroke-width': 1.2, 'stroke-dasharray': '6 5' }, g2);
    T(g2, X1 - 4, py(1) - 10, '真の値', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    [0, 2, 4, 6].forEach(function (t) { T(g2, px(t), Y0 + 24, String(t), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }); });
    [0, 0.5, 1].forEach(function (v) { T(g2, X0 - 10, py(v) + 5, String(v), { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }); });
    T(g2, (X0 + X1) / 2, Y0 + 52, '在職期間（期）', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    T(g2, X0, Y1 - 24, '観測の平均 ÷ 真の値', { 'font-size': 15, fill: C.ink });
    var d = '';
    for (var k = 0; k <= 60; k++) { var t = k / 10; d += (k ? 'L' : 'M') + px(t).toFixed(1) + ',' + py(1 / (1 + Math.exp(-t))).toFixed(1); }
    S.curve2 = el('path', { d: d, fill: 'none', stroke: C.b, 'stroke-width': 3 }, g2);
    S.len2 = 0;
    S.p2 = TZ.panel(g2, 660, 150, 'マッチ後の観測', C.b, [['ŷ = y / (1 + e^(−λ·在職期間))', 15], ['　+ 雑音', 15], null, ['λ が大きいほど速く', 15, C.muted], ['真の値に近づく', 15, C.muted], null, ['面接の雑音は', 15, C.muted], ['マッチ後より大きい', 15, C.muted]]);
    TZ.note(g2, '模式図（論文の式で λ = 1、雑音なし）');

    // ===== scene 3: metrics =====
    var g3 = S.g[2];
    var ms = [['後悔', ['潜在的な特徴での', '働き手最適の安定マッチング', 'との報酬の差（両側）']],
              ['社会厚生', ['両側が受け取った', '報酬の合計']],
              ['情報摩擦の損失', ['今の観測での安定マッチングを', '真の特徴で評価したときの', '安定マッチングとの差']]];
    S.m3 = ms.map(function (m, k) {
      var x = 70 + k * 285, b = el('g', {}, g3);
      el('rect', { x: x, y: 130, width: 255, height: 260, rx: 14, fill: k === 2 ? '#FCEBDF' : C.bsoft, stroke: k === 2 ? C.a : C.b, 'stroke-width': 1.6 }, b);
      TZ.panel(b, x + 22, 176, m[0], k === 2 ? C.a : C.b, m[1].map(function (s) { return [s, 15]; }));
      return b;
    });
    S.n3 = T(g3, 480, 440, 'どれも時間について累積して比べる', { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
    TZ.note(g3, '論文 4 節の定義を言葉で書いた模式図');

    // ===== scene 4: who was better =====
    var g4 = S.g[3];
    var cols = ['雑音がほぼない', '時間的（5 対 5）', '時間的（20 対 20）'];
    var rows = ['後悔（働き手）', '後悔（企業）', '社会厚生', '情報摩擦の損失'];
    cols.forEach(function (c, j) { T(g4, 400 + j * 190, 100, c, { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' }); });
    S.c4 = [];
    rows.forEach(function (r, i) {
      var y = 130 + i * 66;
      T(g4, 70, y + 36, r, { 'font-size': 16, fill: C.ink });
      cols.forEach(function (c, j) {
        var ppo = i < 3, cell = el('g', {}, g4);
        el('rect', { x: 320 + j * 190, y: y, width: 160, height: 52, rx: 10, fill: ppo ? C.bsoft : '#FCEBDF', stroke: ppo ? C.b : C.a, 'stroke-width': 1.4 }, cell);
        T(cell, 400 + j * 190, y + 33, ppo ? 'PPO が良い' : 'CA-ETC が良い', { 'font-size': 15, 'font-weight': 650, fill: ppo ? C.b : C.a, 'text-anchor': 'middle' });
        S.c4.push({ g: cell, t0: 24.8 + i * 0.6 + j * 0.15 });
      });
    });
    S.n4 = T(g4, 70, 420, '雑音がほぼない設定の 200 期：PPO の両側の累積後悔は CA-ETC の約半分。', { 'font-size': 15, fill: C.ink });
    S.n4b = T(g4, 70, 448, '情報摩擦の損失は CA-ETC がほぼ 0、PPO は約 400。', { 'font-size': 15, fill: C.ink });
    TZ.note(g4, '論文 6.4 節の記述をまとめた表（数値は本文の記述）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['雑音がほぼない設定の累積後悔', 'PPO は CA-ETC の約半分'], ['情報摩擦の損失', 'CA-ETC ほぼ 0、PPO 約 400']],
      venue: 'ARXIV 2026', title: ['Learn to Match: Two-Sided Matching', 'with Temporally Extended Feedback'], tsize: 28,
      sub: '情報が時間をかけて明らかになる二面マッチングのベンチマーク', authors: ['Haijing Zong, Yancheng Liang, Boyang Zhou, Natasha Jaques'], url: 'arxiv.org/abs/2606.06744'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.b1[0].setAttribute('opacity', seg(t, 0.8, 1.3));
    S.a1.setAttribute('opacity', seg(t, 1.3, 1.7));
    S.b1[1].setAttribute('opacity', seg(t, 1.6, 2.1));
    S.s1.forEach(function (b, k) { b.setAttribute('opacity', seg(t, 2.8 + k * 0.7, 3.3 + k * 0.7)); });
    S.n1.setAttribute('opacity', seg(t, 6.0, 6.6));
    var L = 900;
    S.curve2.setAttribute('stroke-dasharray', L);
    S.curve2.setAttribute('stroke-dashoffset', L * (1 - seg(t, 8.8, 11.6)));
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));
    S.m3.forEach(function (b, k) { b.setAttribute('opacity', seg(t, 16.8 + k * 1.2, 17.4 + k * 1.2)); });
    S.n3.setAttribute('opacity', seg(t, 20.8, 21.4));
    S.c4.forEach(function (c) { c.g.setAttribute('opacity', seg(t, c.t0, c.t0 + 0.4)); });
    S.n4.setAttribute('opacity', seg(t, 28.4, 29.0));
    S.n4b.setAttribute('opacity', seg(t, 29.2, 29.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
