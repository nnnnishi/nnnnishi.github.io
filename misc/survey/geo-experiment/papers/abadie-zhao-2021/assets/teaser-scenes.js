// ---- shared helpers for the geo-experiment explainer teasers (Japanese-only pages) ----
window.TZ = (function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  function T(g, x, y, s, attrs) { return H.t2(g, x, y, s, '', attrs || {}); }
  // explanation column: title + lines [[text, size?, fill?, weight?], ...]; null = spacer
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
  // single horizontal bars on a linear axis
  // o: {x0, x1, vmax, y0, rowH, rows:[{label, v, color, lab}], t0, dt, ticks:[..], fmt}
  function bars(g, o) {
    var sc = function (v) { return o.x0 + v / o.vmax * (o.x1 - o.x0); };
    var yEnd = o.y0 + o.rows.length * o.rowH;
    (o.ticks || []).forEach(function (v) {
      el('line', { x1: sc(v), x2: sc(v), y1: o.y0 - 8, y2: yEnd, stroke: C.hair, 'stroke-width': 1 }, g);
      el('text', { x: sc(v), y: yEnd + 22, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.fmt ? o.fmt(v) : String(v);
    });
    el('line', { x1: o.x0, x2: o.x0, y1: o.y0 - 8, y2: yEnd, stroke: C.ink, 'stroke-width': 1.5 }, g);
    var items = [];
    o.rows.forEach(function (r, i) {
      var y = o.y0 + i * o.rowH, bh = o.rowH - 16;
      T(g, o.x0 - 12, y + bh / 2 + 6, r.label, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: o.x0, y: y, width: 0, height: bh, rx: 3, fill: r.color }, g);
      var lab = el('text', { x: sc(r.v) + 8, y: y + bh / 2 + 6, 'font-size': 15, 'font-weight': 600, fill: r.color === C.gray ? C.muted : r.color }, g);
      lab.textContent = r.lab || String(r.v);
      items.push({ rect: rect, lab: lab, w: sc(r.v) - o.x0, t0: o.t0 + i * (o.dt || 0.5) });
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
    var n = o.cards.length, w = 280, gap = 40, x = 480 - (n * w + (n - 1) * gap) / 2;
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
  // polyline path string from points [[x,y],...]
  function path(pts) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(''); }
  return { T: T, panel: panel, bars: bars, renderBars: renderBars, title: title, note: note, fades: fades, path: path };
})();
// =====================================================================
// teaser-scenes.js — Abadie & Zhao, Synthetic Controls for Experimental Design (arXiv 2108.02196;
// read as the December 2022 version). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses Table 4 of the paper (1000 simulations, MSE).
// Colours: orange = a treated unit chosen at random / too few treated units; blue = synthetic treated unit
// (design), ink dashed = synthetic control.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '市場単位の実験で処置できるのは少数で、<span class="A">ランダムに選んだ市場は全体を代表しない</span>ことがある。', en: '' },
    { ja: '<span class="B">合成処置</span>と合成コントロールが、どちらも全体の平均に合うように処置単位と重みを選ぶ。', en: '' },
    { ja: '当てはめに使わなかった処置前の「ブランク期間」と処置後を並べ替えて、効果がないかを検定する。', en: '' },
    { ja: '15単位のシミュレーションでは、<span class="A">処置単位を1つに限る</span>と MSE が大きく悪化する。', en: '' },
    { ja: '合成コントロールでランダム化の代わりをする、ジオ実験設計の中心的な論文である。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 650;
  var STAR = [330, 290];
  var TR = [[250, 220], [420, 250], [320, 400]];
  var CO = [[195, 335], [465, 335], [330, 200]];
  var OTHER = [[560, 140], [130, 180], [520, 430], [150, 440], [400, 140], [590, 300], [240, 470], [470, 470], [110, 320]];

  function scatter(g) {
    el('rect', { x: 80, y: 100, width: 540, height: 400, rx: 10, fill: '#fff', stroke: C.hair }, g);
    T(g, 90, 92, '処置前の予測変数（模式的に2次元）', { 'font-size': 15, fill: C.muted });
  }
  function dot(g, p, fill, stroke) { return el('circle', { cx: p[0], cy: p[1], r: 10, fill: fill || '#fff', stroke: stroke || C.ink, 'stroke-width': 1.6 }, g); }
  function star(g) {
    var pts = [];
    for (var k = 0; k < 10; k++) { var r = k % 2 ? 7 : 16, a = -Math.PI / 2 + k * Math.PI / 5; pts.push([STAR[0] + r * Math.cos(a), STAR[1] + r * Math.sin(a)]); }
    el('path', { d: TZ.path(pts) + 'Z', fill: C.ink }, g);
    T(g, STAR[0] + 22, STAR[1] + 6, '全体の平均 X̄', { 'font-size': 15, 'font-weight': 650, fill: C.ink, stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke' });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: random pick =====
    var g1 = S.g[0];
    scatter(g1);
    TR.concat(CO, OTHER).forEach(function (p) { dot(g1, p); });
    star(g1);
    S.pick1 = el('g', {}, g1);
    el('circle', { cx: OTHER[0][0], cy: OTHER[0][1], r: 16, fill: 'none', stroke: C.a, 'stroke-width': 3 }, S.pick1);
    dot(S.pick1, OTHER[0], C.a, C.a);
    T(S.pick1, OTHER[0][0] - 20, OTHER[0][1] + 40, 'ランダムに選んだ処置市場', { 'font-size': 15, 'font-weight': 600, fill: C.a, 'text-anchor': 'end' });
    S.p1 = TZ.panel(g1, PX + 20, 170, '処置は1つか少数', C.a, [['例：運転手の報酬体系を', 15], ['1つの市場で試す', 15], null, ['選んだ市場が全体と違えば', 15, C.muted], ['効果の推定が偏る', 15, C.muted]]);
    TZ.note(g1, '模式図（論文の導入の例）');

    // ===== scene 2: synthetic treated + synthetic control =====
    var g2 = S.g[1];
    scatter(g2);
    OTHER.forEach(function (p) { dot(g2, p, '#fff', C.gray); });
    S.trl = el('g', {}, g2); S.col = el('g', {}, g2);
    TR.forEach(function (p) { el('line', { x1: p[0], y1: p[1], x2: STAR[0], y2: STAR[1], stroke: C.b, 'stroke-width': 3 }, S.trl); });
    CO.forEach(function (p) { el('line', { x1: p[0], y1: p[1], x2: STAR[0], y2: STAR[1], stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '7 5' }, S.col); });
    TR.forEach(function (p) { dot(S.trl, p, C.b, C.b); });
    CO.forEach(function (p) { dot(S.col, p, '#fff', C.ink); });
    star(g2);
    S.p2a = TZ.panel(g2, PX + 20, 170, '合成処置（重み w）', C.b, [['処置する単位の加重平均', 15], ['が X̄ に合う', 15]]);
    S.p2b = TZ.panel(g2, PX + 20, 320, '合成コントロール（重み v）', C.ink, [['処置しない単位の加重平均', 15], ['も X̄ に合う', 15]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: fitting / blank / experimental periods =====
    var g3 = S.g[2];
    var x0 = 90, cw = 26, y0 = 170;
    S.cells = [];
    for (var t = 0; t < 30; t++) {
      var f = t < 20 ? C.bsoft : t < 25 ? C.panel : '#FCEBDF';
      var st = t < 20 ? C.b : t < 25 ? C.muted : C.a;
      S.cells.push(el('rect', { x: x0 + t * cw, y: y0, width: cw - 3, height: 40, rx: 4, fill: f, stroke: st, 'stroke-width': 1.2 }, g3));
    }
    T(g3, x0 + 10 * cw, y0 - 14, '当てはめ期間（20期）：w と v を選ぶ', { 'font-size': 15, fill: C.b, 'font-weight': 600, 'text-anchor': 'middle' });
    T(g3, x0 + 22.5 * cw, y0 + 68, 'ブランク（5期）', { 'font-size': 15, fill: C.muted, 'font-weight': 600, 'text-anchor': 'middle' });
    T(g3, x0 + 27.5 * cw, y0 - 14, '実験（5期）', { 'font-size': 15, fill: C.a, 'font-weight': 600, 'text-anchor': 'middle' });
    // placebo effects as dots
    var rnd = H.rng(3);
    S.eff = el('g', {}, g3);
    var base = 380;
    el('line', { x1: x0 + 20 * cw, x2: x0 + 30 * cw, y1: base, y2: base, stroke: C.ink, 'stroke-width': 1.2 }, S.eff);
    T(S.eff, x0 + 20 * cw - 10, base + 5, '差 = 0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    for (var k = 20; k < 30; k++) {
      var v = k < 25 ? (rnd() - 0.5) * 50 : -40 - rnd() * 40;
      el('line', { x1: x0 + k * cw + 11, x2: x0 + k * cw + 11, y1: base, y2: base + v, stroke: k < 25 ? C.muted : C.a, 'stroke-width': 2 }, S.eff);
      el('circle', { cx: x0 + k * cw + 11, cy: base + v, r: 6, fill: k < 25 ? C.muted : C.a }, S.eff);
    }
    T(S.eff, x0 + 20 * cw, 470, '合成処置 − 合成コントロール', { 'font-size': 15, fill: C.ink });
    S.p3 = TZ.panel(g3, 90, 310, '並べ替え検定', C.ink, [['10期から5期を選ぶ並べ替え', 15], ['ごとに |差| の平均を計算し、', 15], ['実験期間の値の順位で p 値', 15]]);
    TZ.note(g3, '模式図（期間の数はシミュレーションの設定）');

    // ===== scene 4: Table 4 =====
    var g4 = S.g[3];
    T(g4, 330, 92, '1000 回の平均 MSE（小さいほど良い）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.bars = TZ.bars(g4, {
      x0: 330, x1: 780, vmax: 15, y0: 130, rowH: 60, t0: 24.8, dt: 0.6, ticks: [0, 5, 10, 15],
      rows: [
        { label: '制約なし', v: 1.45, color: C.b },
        { label: '処置 7 単位まで', v: 1.41, color: C.b },
        { label: '弱い目標（β = 1）', v: 1.64, color: C.b },
        { label: '単位ごと（ξ = 0.1）', v: 1.85, color: C.b },
        { label: '処置 1 単位だけ', v: 13.29, color: C.a }
      ]
    });
    TZ.note(g4, '論文の表4（J = 15 の線形因子モデル）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['選ぶもの', '処置単位と対照の重み'], ['検定', 'ブランク期間との並べ替え']],
      venue: 'ARXIV 2021', title: ['Synthetic Controls for', 'Experimental Design'], tsize: 34,
      sub: '合成コントロールで実験の処置単位と対照を選ぶ',
      authors: ['Alberto Abadie, Jinglong Zhao'], url: 'arxiv.org/abs/2108.02196'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.pick1.setAttribute('opacity', seg(t, 1.8, 2.6));
    S.p1.setAttribute('opacity', seg(t, 3.6, 4.4));
    S.trl.setAttribute('opacity', seg(t, 8.8, 9.8));
    S.p2a.setAttribute('opacity', seg(t, 9.6, 10.4));
    S.col.setAttribute('opacity', seg(t, 11.6, 12.6));
    S.p2b.setAttribute('opacity', seg(t, 12.4, 13.2));
    S.cells.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 16.4 + i * 0.06, 16.8 + i * 0.06)); });
    S.eff.setAttribute('opacity', seg(t, 19.0, 19.8));
    S.p3.setAttribute('opacity', seg(t, 20.6, 21.4));
    TZ.renderBars(S.bars, t);
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
