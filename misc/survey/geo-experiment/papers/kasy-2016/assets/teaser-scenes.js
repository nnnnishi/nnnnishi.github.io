// ---- shared helpers for the geo-experiment explainer teasers (Japanese-only pages) ----
window.TZ = (function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  function T(g, x, y, s, attrs) { return H.t2(g, x, y, s, '', attrs || {}); }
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
      el('text', { x: 480, y: 218 + i * 38, 'font-size': o.tsize || 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 218 + o.title.length * 38;
    T(g, 480, y + 6, o.sub, { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 52 + i * 26, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 62 + o.authors.length * 26 + 18, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
    T(g, 480, 512, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
  }
  function note(g, s) { return T(g, 940, 520, s, { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }); }
  function fades(gs, B, t) {
    gs.forEach(function (g, i) {
      var a = B[i], b = B[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
  }
  return { T: T, panel: panel, pairs: pairs, renderBars: renderBars, title: title, note: note, fades: fades };
})();
// =====================================================================
// teaser-scenes.js — Kasy, Why Experimenters Might Not Always Want to Randomize,
// and What They Could Do Instead (Political Analysis, 2016).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図).
// Scene 4 uses exact values from Table 1 (Model 1 MSE: 3.2, 2.7, 1.5, 1.0;
// Model 2 MSE: 20.6, 17.3, 7.5, 5.0).
// Colours: orange = randomized designs averaging over higher-risk allocations;
//          blue   = risk-minimizing deterministic assignment.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '処置前に共変量が見えるとき、<span class="A">ランダム化</span>は不釣り合いな割当にも確率を振る。', en: '' },
    { ja: 'ランダム化のリスクは決定的な割当の加重平均であり、<span class="B">最小の割当</span>に絞るほど下がる。', en: '' },
    { ja: 'ノンパラメトリック事前分布で期待 MSE を計算し、多数の候補から<span class="B">最小の割当</span>を選ぶ。', en: '' },
    { ja: '4単位の例では割当を絞るほど MSE が下がり、最適割当はモデル1で 1.0（設計2は 3.2）になった。', en: '' },
    { ja: '連続な共変量がある実験で、リスク最小の決定的な割当がランダム化を上回る根拠を示した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 665;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: 4 units with covariate X = (0, 1, 2, 3) and imbalanced draws =====
    var g1 = S.g[0];
    T(g1, 60, 84, '共変量 X = (0, 1, 2, 3) をもつ4単位の割当候補', { 'font-size': 15, fill: C.muted });
    var rows1 = [
      { d: [1, 1, 0, 0], lab: '不釣り合い（偏り大）', col: C.a },
      { d: [1, 0, 1, 0], lab: 'やや偏る（ペア内）', col: C.a },
      { d: [0, 1, 1, 0], lab: '釣り合い（MSE 最小）', col: C.b }
    ];
    S.r1 = rows1.map(function (row, ri) {
      var y = 136 + ri * 102;
      var rg = el('g', { opacity: 0 }, g1);
      el('rect', { x: 60, y: y - 14, width: 560, height: 78, rx: 10, fill: ri === 2 ? C.bsoft : '#FAF4F0', stroke: row.col, 'stroke-width': ri === 2 ? 2 : 1.4 }, rg);
      row.d.forEach(function (v, i) {
        var cx = 110 + i * 74;
        el('circle', { cx: cx, cy: y + 25, r: 22, fill: v ? row.col : '#FFFFFF', stroke: row.col, 'stroke-width': 2.2 }, rg);
        el('text', { x: cx, y: y + 31, 'font-size': 16, 'font-weight': 650, 'text-anchor': 'middle', fill: v ? '#FFFFFF' : row.col }, rg).textContent = 'X=' + i;
      });
      T(rg, 400, y + 21, 'd = (' + row.d.join(',') + ')', { 'font-size': 15, 'font-weight': 600, fill: C.ink });
      T(rg, 400, y + 46, row.lab, { 'font-size': 14, fill: row.col, 'font-weight': 600 });
      return rg;
    });
    S.p1 = TZ.panel(g1, PX, 148, 'ランダム化の無駄', C.a, [
      ['16通りの候補のうち', 15],
      ['不釣り合いな割当にも', 15],
      ['確率を振ってしまう', 15],
      null,
      ['余分なノイズは', 15, C.a, 600],
      ['MSE を増やすだけ', 15, C.a, 600]
    ]);
    TZ.note(g1, '模式図');

    // ===== scene 2: decision theory — risk is weighted average =====
    var g2 = S.g[1];
    T(g2, 64, 84, '各決定的な割当のリスク R*(δᵘ) を小さい順に並べる', { 'font-size': 15, fill: C.muted });
    el('line', { x1: 80, x2: 472, y1: 410, y2: 410, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: 80, x2: 80, y1: 410, y2: 118, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, 74, 114, 'リスク', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var hs2 = [80, 115, 152, 190, 232, 272];
    S.bars2 = hs2.map(function (h, i) {
      var x = 96 + i * 62;
      return el('rect', { x: x, y: 410 - h, width: 42, height: h, rx: 4, fill: i === 0 ? C.b : C.gray }, g2);
    });
    T(g2, 117, 434, 'δ*（最小）', { 'font-size': 14, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    T(g2, 310, 434, '他の割当候補', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.avg2 = el('line', { x1: 80, x2: 472, y1: 236, y2: 236, stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '8 6', opacity: 0 }, g2);
    S.avgl2 = el('g', { opacity: 0 }, g2);
    T(S.avgl2, 480, 232, 'ランダム化', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(S.avgl2, 480, 252, '（加重平均）', { 'font-size': 14, fill: C.a });
    S.min2 = el('line', { x1: 80, x2: 472, y1: 330, y2: 330, stroke: C.b, 'stroke-width': 2.5, 'stroke-dasharray': '5 5', opacity: 0 }, g2);
    S.minl2 = el('g', { opacity: 0 }, g2);
    T(S.minl2, 480, 326, '最適割当', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(S.minl2, 480, 346, 'R*(δ*)', { 'font-size': 14, 'font-weight': 600, fill: C.b });
    S.p2 = TZ.panel(g2, PX, 148, '命題 1（決定理論）', C.b, [
      ['R*(δ) = Σ R*(δᵘ) P(u)', 15, C.ink, 600],
      null,
      ['連続な共変量があると', 15],
      ['最小の割当 δ* は', 15],
      ['一般に一意になる', 15],
      null,
      ['ランダム化は厳密に劣る', 15, C.b, 600]
    ]);
    TZ.note(g2, '模式図');

    // ===== scene 3: proposed procedure (prior -> EMSE -> search) =====
    var g3 = S.g[2];
    T(g3, 64, 84, '提案手順：事前分布から期待 MSE を計算し、最良の割当を選ぶ', { 'font-size': 15, fill: C.muted });
    var steps3 = [
      { y: 124, h: 72, t: '1. ノンパラメトリック事前分布を置く', s: '条件つき期待値 f(x, d) に共分散関数 C を設定', fill: '#F7F9FC', st: C.ink },
      { y: 222, h: 80, t: '2. 候補の割当ごとに期待 MSE を計算', s: '事後 BLP（命題2）や平均の差（命題3）の閉じた式で評価', fill: C.bsoft, st: C.b },
      { y: 328, h: 80, t: '3. k 回生成して最小の割当を採用', s: 'k = 500 で全割当の上位 1% に入る確率は 99% 超', fill: C.bsoft, st: C.b }
    ];
    S.st3 = steps3.map(function (st) {
      var sg = el('g', { opacity: 0 }, g3);
      el('rect', { x: 64, y: st.y, width: 556, height: st.h, rx: 12, fill: st.fill, stroke: st.st, 'stroke-width': 1.8 }, sg);
      T(sg, 88, st.y + 30, st.t, { 'font-size': 16, 'font-weight': 650, fill: st.st === C.b ? C.b : C.ink });
      T(sg, 88, st.y + 56, st.s, { 'font-size': 14, fill: C.muted });
      return sg;
    });
    S.ar3 = [196, 302].map(function (y) {
      var ag = el('g', { opacity: 0 }, g3);
      el('line', { x1: 342, x2: 342, y1: y + 2, y2: y + 22, stroke: C.b, 'stroke-width': 2.4 }, ag);
      el('polygon', { points: '335,' + (y + 18) + ' 349,' + (y + 18) + ' 342,' + (y + 26), fill: C.b }, ag);
      return ag;
    });
    S.p3 = TZ.panel(g3, PX, 148, '条件つき独立は成立', C.b, [
      ['命題 4（条件つき独立）', 15, C.b, 600],
      ['Dᵢ = dᵢ(X₁,…,Xₙ) でも', 15],
      ['(Y⁰, Y¹) ⊥ Dᵢ | Xᵢ', 15, C.ink, 600],
      null,
      ['分析時は設計の事前分布に', 15, C.muted],
      ['頼らずに推定できる', 15, C.muted]
    ]);
    TZ.note(g3, '模式図');

    // ===== scene 4: Table 1 exact MSE comparison =====
    var g4 = S.g[3];
    T(g4, 60, 82, '4単位の例における設計別の平均 MSE（モデル1：線形）', { 'font-size': 15, fill: C.muted });
    S.b4 = TZ.pairs(g4, {
      x0: 250, x1: 585, v0: 0, v1: 3.6, y0: 120, rowH: 76, t0: 24.8, dt: 0.6, ticks: [0, 1, 2, 3],
      fmt: function (v) { return String(v); },
      rows: [
        { label: '設計2（全0・1除外）', a: 3.2, la: '3.2' },
        { label: '設計3（同数固定）', a: 2.7, la: '2.7' },
        { label: '設計4（ペア化）', a: 1.5, la: '1.5' },
        { label: '設計5（最適割当）', b: 1.0, lb: '1.0' }
      ]
    });
    S.p4 = TZ.panel(g4, PX, 140, '非線形モデル2でも同順位', C.ink, [
      ['設計2：MSE 20.6', 15, C.a],
      ['設計3：MSE 17.3', 15, C.a],
      ['設計4：MSE 7.5', 15, C.a],
      ['設計5：MSE 5.0', 15, C.b, 650],
      null,
      ['モデルを変えても', 15, C.muted],
      ['最適割当が最小', 15, C.muted]
    ]);
    TZ.note(g4, '論文 表 1 の値（モデル1・モデル2）');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['決定理論の結論', '連続共変量で決定論が優位'], ['4 単位の例（モデル1）', 'MSE 3.2 → 1.0']],
      venue: 'POLITICAL ANALYSIS 2016',
      title: ['Why Experimenters Might Not Always Want', 'to Randomize, and What They Could Do Instead'],
      tsize: 28,
      sub: '実験者が常にランダム化を望むとは限らない理由と、それに代わる設計',
      authors: ['Maximilian Kasy'],
      url: 'doi.org/10.1093/pan/mpw012'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1
    S.r1.forEach(function (rg, i) { rg.setAttribute('opacity', seg(t, 0.8 + i * 1.4, 1.5 + i * 1.4)); });
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    // scene 2
    S.bars2.forEach(function (b, i) { b.setAttribute('opacity', seg(t, 8.6 + i * 0.22, 9.1 + i * 0.22)); });
    var kAvg = seg(t, 10.6, 11.4);
    S.avg2.setAttribute('opacity', kAvg);
    S.avgl2.setAttribute('opacity', kAvg);
    var kMin = seg(t, 12.0, 12.8);
    S.min2.setAttribute('opacity', kMin);
    S.minl2.setAttribute('opacity', kMin);
    S.p2.setAttribute('opacity', seg(t, 12.8, 13.6));
    // scene 3
    S.st3.forEach(function (sg, i) { sg.setAttribute('opacity', seg(t, 16.6 + i * 1.5, 17.3 + i * 1.5)); });
    S.ar3.forEach(function (ag, i) { ag.setAttribute('opacity', seg(t, 17.8 + i * 1.5, 18.3 + i * 1.5)); });
    S.p3.setAttribute('opacity', seg(t, 20.6, 21.4));
    // scene 4
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
