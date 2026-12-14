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
    var n = o.cards.length, w = 310, gap = 50, x = 480 - (n * w + (n - 1) * gap) / 2;
    o.cards.forEach(function (c, i) {
      var cx = x + i * (w + gap);
      el('rect', { x: cx, y: 38, width: w, height: 72, rx: 12, fill: C.bsoft }, g);
      T(g, cx + w / 2, 66, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g, cx + w / 2, 96, c[1], { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 162, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g).textContent = o.venue;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 210 + i * 36, 'font-size': o.tsize || 28, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 210 + o.title.length * 36;
    T(g, 480, y + 6, o.sub, { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 52 + i * 26, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 60 + o.authors.length * 26 + 18, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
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
// teaser-scenes.js — Tuchman, Advertising and Demand for Addictive Goods:
// The Effects of E-Cigarette Advertising (Marketing Science, 2019).
// Unofficial explainer. Scenes 1-2 are schematics (模式図). Scenes 3-4 use numbers from the
// July 2016 working-paper version (introduction, Tables 6-7); the published version was not read.
// Colours: orange = cigarettes (demand falls) ; blue = e-cigarettes / DMA border identification.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '紙巻きたばこの TV 広告は1971年から禁止。電子たばこの広告は<span class="B">代替</span>を促すのか、<span class="A">喫煙の入り口</span>になるのか。', en: '' },
    { ja: '<span class="B">DMA の境界をはさむ郡</span>は需要ショックを共有し、TV 広告の量だけが境界で変わる。', en: '' },
    { ja: '広告ストックが1標準偏差増えると、<span class="B">電子たばこは約 4.9% 増</span>、<span class="A">紙巻きたばこは約 0.9% 減</span>。', en: '' },
    { ja: '中毒を入れた需要モデルでは、電子たばこの TV 広告を禁止すると<span class="A">紙巻きたばこが約3%増える</span>。', en: '' },
    { ja: 'DMA 境界による識別と需要モデルで、電子たばこ広告の規制が喫煙に与える影響を評価した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 665;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: the question =====
    var g1 = S.g[0];
    T(g1, 60, 86, '2つの可能性（模式図）', { 'font-size': 16, fill: C.muted, 'font-weight': 600 });
    el('rect', { x: 60, y: 230, width: 170, height: 70, rx: 12, fill: C.ink }, g1);
    T(g1, 145, 260, '電子たばこの', { 'font-size': 15, fill: '#fff', 'text-anchor': 'middle' });
    T(g1, 145, 285, 'TV 広告', { 'font-size': 17, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle' });
    S.o1a = el('g', { opacity: 0 }, g1);
    el('line', { x1: 230, y1: 250, x2: 330, y2: 175, stroke: C.b, 'stroke-width': 4 }, S.o1a);
    el('rect', { x: 330, y: 130, width: 270, height: 90, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, S.o1a);
    T(S.o1a, 465, 166, '代替：紙巻きたばこから乗り換え', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(S.o1a, 465, 196, 'その結果、喫煙は減る', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    S.o1b = el('g', { opacity: 0 }, g1);
    el('line', { x1: 230, y1: 280, x2: 330, y2: 355, stroke: C.a, 'stroke-width': 4 }, S.o1b);
    el('rect', { x: 330, y: 310, width: 270, height: 90, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, S.o1b);
    T(S.o1b, 465, 346, '入り口：ニコチンへの入門', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(S.o1b, 465, 376, 'その結果、喫煙は増える', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 165, '規制の問い', C.ink, [
      ['紙巻きたばこの TV 広告は', 15], ['1971年から禁止', 15, C.ink, 600], null,
      ['電子たばこの TV 広告も', 15], ['禁止すべきか', 15, C.ink, 600], null,
      ['答えは代替か入り口かで', 15, C.muted], ['逆になる', 15, C.muted]
    ]);
    TZ.note(g1, '模式図');

    // ===== scene 2: DMA border =====
    var g2 = S.g[1];
    T(g2, 60, 86, '上位100 DMA の間の150本の境界（ワーキングペーパー版）', { 'font-size': 16, fill: C.muted, 'font-weight': 600 });
    el('rect', { x: 60, y: 120, width: 255, height: 280, rx: 12, fill: C.panel, stroke: C.hair, 'stroke-width': 1.5 }, g2);
    el('rect', { x: 335, y: 120, width: 255, height: 280, rx: 12, fill: C.panel, stroke: C.hair, 'stroke-width': 1.5 }, g2);
    T(g2, 135, 158, 'DMA A', { 'font-size': 17, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g2, 515, 158, 'DMA B', { 'font-size': 17, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    S.bL = el('rect', { x: 235, y: 138, width: 72, height: 244, rx: 8, fill: C.bsoft, stroke: C.b, 'stroke-width': 2.5, opacity: 0 }, g2);
    S.bR = el('rect', { x: 343, y: 138, width: 72, height: 244, rx: 8, fill: '#fff', stroke: C.muted, 'stroke-width': 2.5, opacity: 0 }, g2);
    S.bLine = el('line', { x1: 325, y1: 112, x2: 325, y2: 112, stroke: C.ink, 'stroke-width': 3, 'stroke-dasharray': '8 6' }, g2);
    S.bLab = el('g', { opacity: 0 }, g2);
    T(S.bLab, 271, 248, '境界郡', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(S.bLab, 271, 272, '広告：多', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
    T(S.bLab, 379, 248, '境界郡', { 'font-size': 15, 'font-weight': 650, fill: C.muted, 'text-anchor': 'middle' });
    T(S.bLab, 379, 272, '広告：少', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(S.bLab, 325, 434, '同じ需要ショック・違う TV 広告', { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, PX, 165, '境界戦略', C.b, [
      ['市場の固定効果と', 15], ['境界×週の固定効果', 15, C.b, 650], null,
      ['企業が需要の大きい市場に', 15], ['広告を配る内生性を抑える', 15], null,
      ['Shapiro の方法にならう', 14, C.muted]
    ]);
    TZ.note(g2, '模式図');

    // ===== scene 3: aggregate effects =====
    var g3 = S.g[2];
    T(g3, 60, 96, '電子たばこの広告ストック +1標準偏差（92 GRP）の効果', { 'font-size': 16, fill: C.ink, 'font-weight': 650 });
    var y0 = 300, k = 26;
    el('line', { x1: 110, x2: 590, y1: y0, y2: y0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    S.bar3a = el('rect', { x: 170, y: y0, width: 130, height: 0, fill: C.b }, g3);
    S.bar3b = el('rect', { x: 400, y: y0, width: 130, height: 0, fill: C.a }, g3);
    S.lab3a = T(g3, 235, y0 - 4.86 * k - 14, '+4.86%', { 'font-size': 20, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.lab3b = T(g3, 465, y0 + 0.9 * k + 30, '−0.90%', { 'font-size': 20, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(g3, 235, y0 + 64, '電子たばこの販売', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    T(g3, 465, y0 - 20, '紙巻きたばこの販売', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    S.p3 = TZ.panel(g3, PX, 165, '集計データの結果', C.b, [
      ['表6の係数（標準誤差）', 15, C.muted], ['電子たばこ 0.191 (0.035)', 15, C.b, 600], ['紙巻き −2.811 (0.806)', 15, C.a, 600], null,
      ['DMA 単位でも向きは同じ', 15], ['だが標準誤差が大きい', 15]
    ]);
    TZ.note(g3, 'ワーキングペーパー版の値');

    // ===== scene 4: addiction & counterfactual =====
    var g4 = S.g[3];
    T(g4, 60, 96, '中毒を入れた世帯の需要モデルと反実仮想', { 'font-size': 16, fill: C.ink, 'font-weight': 650 });
    var wk = ['前週', '今週', '来週'];
    wk.forEach(function (w, i) {
      el('rect', { x: 70 + i * 170, y: 140, width: 130, height: 60, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, g4);
      T(g4, 135 + i * 170, 176, w + 'の喫煙', { 'font-size': 15, fill: C.a, 'text-anchor': 'middle', 'font-weight': 600 });
      if (i < 2) el('line', { x1: 200 + i * 170, x2: 240 + i * 170, y1: 170, y2: 170, stroke: C.a, 'stroke-width': 3 }, g4);
    });
    T(g4, 305, 232, '前週の購入が今週の購入を押し上げる（係数 0.136）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    var sx = function (v) { return 110 + v * 4.2; };
    T(g4, 70, 290, '紙巻きたばこの需要（現状 = 100）', { 'font-size': 15, fill: C.ink, 'font-weight': 600 });
    T(g4, 70, 335, '現状', { 'font-size': 14, fill: C.ink });
    T(g4, 70, 390, '広告禁止', { 'font-size': 14, fill: C.a, 'font-weight': 600 });
    S.c4a = el('rect', { x: 140, y: 314, width: 0, height: 30, fill: C.muted }, g4);
    S.c4b = el('rect', { x: 140, y: 369, width: 0, height: 30, fill: C.a }, g4);
    S.l4a = T(g4, 140 + 420 + 8, 336, '100', { 'font-size': 15, fill: C.ink, 'font-weight': 600 });
    S.l4b = T(g4, 140 + 433 + 8, 391, '約 103', { 'font-size': 15, fill: C.a, 'font-weight': 650 });
    S.p4 = TZ.panel(g4, PX, 160, '反実仮想', C.a, [
      ['電子たばこの TV 広告を', 15], ['禁止すると', 15], ['紙巻きたばこ需要が約 3% 増', 15, C.a, 650], null,
      ['禁止案には意図しない', 15], ['結果がありうる', 15], null,
      ['棒の長さは模式', 14, C.muted]
    ]);
    TZ.note(g4, 'ワーキングペーパー版の値（表7・序論）');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['識別', 'DMA 境界・境界×週の固定効果'], ['反実仮想（WP 版）', 'TV 広告禁止で紙巻き 約 +3%']],
      venue: 'MARKETING SCIENCE · 2019',
      title: ['Advertising and Demand for Addictive Goods:', 'The Effects of E-Cigarette Advertising'],
      tsize: 28,
      sub: '中毒性のある財の広告と需要：電子たばこ広告の効果',
      authors: ['Anna E. Tuchman（Northwestern University）'],
      url: 'doi.org/10.1287/mksc.2019.1195'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1
    S.o1a.setAttribute('opacity', seg(t, 1.0, 1.8));
    S.o1b.setAttribute('opacity', seg(t, 2.4, 3.2));
    S.p1.setAttribute('opacity', seg(t, 3.8, 4.6));
    // scene 2
    var k2 = seg(t, 8.8, 10.2);
    S.bLine.setAttribute('y2', 112 + (408 - 112) * k2);
    S.bL.setAttribute('opacity', seg(t, 10.2, 11.0));
    S.bR.setAttribute('opacity', seg(t, 10.6, 11.4));
    S.bLab.setAttribute('opacity', seg(t, 11.2, 12.0));
    S.p2.setAttribute('opacity', seg(t, 12.2, 13.0));
    // scene 3
    var ka = seg(t, 16.8, 18.0), kb = seg(t, 18.4, 19.6), k = 26;
    S.bar3a.setAttribute('y', 300 - 4.86 * k * ka);
    S.bar3a.setAttribute('height', 4.86 * k * ka);
    S.bar3b.setAttribute('height', 0.9 * k * kb);
    S.lab3a.setAttribute('opacity', seg(t, 17.8, 18.4));
    S.lab3b.setAttribute('opacity', seg(t, 19.4, 20.0));
    S.p3.setAttribute('opacity', seg(t, 20.2, 21.0));
    // scene 4
    var c1 = seg(t, 25.4, 26.6), c2 = seg(t, 26.8, 28.0);
    S.c4a.setAttribute('width', 420 * c1);
    S.c4b.setAttribute('width', 433 * c2);
    S.l4a.setAttribute('opacity', seg(t, 26.4, 26.9));
    S.l4b.setAttribute('opacity', seg(t, 27.8, 28.3));
    S.p4.setAttribute('opacity', seg(t, 28.2, 29.0));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
