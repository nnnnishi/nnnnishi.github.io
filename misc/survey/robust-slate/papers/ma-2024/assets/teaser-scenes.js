// ---- shared helpers for the survey explainer teasers (Japanese-only pages) ----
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
  return { T: T, panel: panel, title: title, note: note, fades: fades };
})();
// =====================================================================
// teaser-scenes.js — Ma et al., Modeling User Intent Beyond Trigger (DUIN, CIKM 2024).
// Unofficial explainer. Scenes 1 and 3 are schematics (labelled 模式図). Scene 2 uses the purchase shares given in
// Section 1 of the paper; scene 4 plots AUCs of Tables 2 and 3 (Alibaba.com).
// Colours: orange = existing trigger-induced models (trigger item, single intensity); blue = DUIN.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">直前に触れた商品だけに頼る推薦</span>は、それに似た商品ばかりを並べる。', en: '' },
    { ja: 'キーボードをクリックしたあとに買われた商品は、似た商品だけではなかった。', en: '' },
    { ja: '<span class="B">DUIN</span> は触れた商品への意図の強さを分布で表し、2つの見方を混ぜる重みに使う。', en: '' },
    { ja: '強さは<span class="A">1つの値</span>で表すより、<span class="B">分布で表す</span>ほうが AUC が高かった。', en: '' },
    { ja: '意図の迷いを1件ごとの予測に取り入れた研究で、リストの組合せは最適化しない。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;
  // scene 3: normal curve drawn on x in [100, 580] for z in [0, 1]; mean and sd are for illustration
  var MU = 0.6, SD = 0.13, X0 = 100, XW = 480, BASE = 270;
  function zx(z) { return X0 + XW * z; }
  function dens(z, s) { return Math.exp(-0.5 * Math.pow((z - MU) / s, 2)); }

  function item(g, x, y, w, h, s, col, soft) {
    var q = el('g', {}, g);
    el('rect', { x: x, y: y, width: w, height: h, rx: 10, fill: soft, stroke: col, 'stroke-width': 1.8 }, q);
    T(q, x + w / 2, y + h / 2 + 6, s, { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    return q;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 90, '触れた商品', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    item(g1, 70, 210, 150, 90, 'キーボード', C.a, '#FCEBDF');
    T(g1, 340, 90, '薦める商品', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.s1 = [0, 1, 2, 3, 4, 5].map(function (i) { return item(g1, 340 + (i % 2) * 148, 110 + Math.floor(i / 2) * 108, 134, 84, 'キーボード', C.gray, C.panel); });
    S.a1 = el('path', { d: 'M232 255H322M311 246L323 255L311 264', stroke: C.a, 'stroke-width': 3, fill: 'none' }, g1);
    S.p1 = TZ.panel(g1, PX, 180, '触れた商品に頼る', C.a, [['利用者の意図を', 16], ['きっかけの商品だけで', 16], ['決めている', 16], null, ['ほかの意図に応える', 16], ['商品が出にくい', 16]]);
    TZ.note(g1, '模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 70, 80, 'キーボードをクリックしたあとの購入の内訳', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.b2 = [['同じ商品か似た商品', 46.9, C.a], ['人気の商品', 30.8, C.b], ['一緒に使う商品', 22.3, C.b]].map(function (r, i) {
      var y = 118 + i * 112, o = { w: r[1] * 9.6 };
      T(g2, 70, y + 16, r[0], { 'font-size': 17, fill: C.ink });
      o.b = el('rect', { x: 70, y: y + 28, width: 0, height: 44, rx: 5, fill: r[2] }, g2);
      o.n = el('text', { x: 70 + o.w + 12, y: y + 58, 'font-size': 22, 'font-weight': 650, fill: r[2] }, g2); o.n.textContent = r[1].toFixed(1) + '%';
      return o;
    });
    S.p2 = TZ.panel(g2, PX, 180, '意図には幅がある', C.ink, [['人気の商品と', 16], ['一緒に使う商品を', 16], ['合わせると半分を', 16], ['超える', 16]]);
    TZ.note(g2, '論文の1節の本文の値から作図');

    // ===== scene 3 =====
    var g3 = S.g[2];
    T(g3, 70, 60, '触れた商品への意図の強さ z', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.c3 = el('path', { fill: C.bsoft, stroke: C.b, 'stroke-width': 2.4 }, g3);
    el('line', { x1: X0, y1: BASE, x2: X0 + XW, y2: BASE, stroke: C.muted, 'stroke-width': 1.6 }, g3);
    T(g3, X0, BASE + 24, '弱い', { 'font-size': 15, fill: C.muted }); T(g3, X0 + XW, BASE + 24, '強い', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    S.z3 = el('line', { y1: 84, y2: BASE, stroke: C.ink, 'stroke-width': 2.4 }, g3);
    S.d3 = el('circle', { cy: BASE, r: 8, fill: C.ink }, g3);
    S.w3 = [['触れた商品から見た意図：重み z', C.b], ['候補の商品から見た意図：重み 1 − z', C.muted]].map(function (r, i) {
      var y = 330 + i * 78;
      T(g3, 70, y, r[0], { 'font-size': 16, fill: C.ink });
      el('rect', { x: 70, y: y + 12, width: 460, height: 30, rx: 5, fill: C.panel }, g3);
      return { b: el('rect', { x: 70, y: y + 12, height: 30, rx: 5, fill: r[1] }, g3), n: el('text', { x: 544, y: y + 34, 'font-size': 17, 'font-weight': 650, fill: r[1] }, g3) };
    });
    S.p3 = TZ.panel(g3, PX, 130, '強さは正規分布', C.b, [['平均：予測した強さ', 16], ['分散：その不確かさ', 16], null, ['利用者の属性、閲覧の', 16], ['状況、触れた商品から', 16], ['推定する', 16]]);
    TZ.note(g3, '模式図（分布と z の動きは説明用）');

    // ===== scene 4 =====
    var g4 = S.g[3], vx = function (v) { return 260 + (v - 0.75) / 0.03 * 320; };
    T(g4, 70, 60, 'Alibaba.com のデータでの AUC', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    [0.75, 0.76, 0.77, 0.78].forEach(function (v) {
      el('line', { x1: vx(v), y1: 84, x2: vx(v), y2: 440, stroke: C.hair, 'stroke-width': 1.4 }, g4);
      T(g4, vx(v), 464, v.toFixed(2), { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    });
    S.r4 = [['強さを使わない', 0.7536, C.muted], ['1つの値で表す', 0.7661, C.a], ['DEI2N（既存）', 0.7671, C.a], ['分布で表す（DUIN）', 0.7782, C.b]].map(function (r, i) {
      var y = 126 + i * 90, q = el('g', {}, g4);
      T(g4, 240, y + 6, r[0], { 'font-size': 17, 'font-weight': i === 3 ? 650 : 400, fill: r[2], 'text-anchor': 'end' });
      el('circle', { cx: vx(r[1]), cy: y, r: 11, fill: r[2] }, q);
      var n = el('text', { x: vx(r[1]), y: y - 20, 'font-size': 18, 'font-weight': 650, fill: r[2], 'text-anchor': 'middle', stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke' }, q); n.textContent = r[1].toFixed(4);
      return q;
    });
    S.p4 = TZ.panel(g4, PX, 150, '強さの表し方の比較', C.ink, [['DEI2N のほかは、DUIN の', 16], ['強さの表し方だけを', 16], ['変えたもの', 16], null, ['DEI2N は比較手法の', 16], ['中で最も AUC が高い', 16]]);
    TZ.note(g4, '論文の Table 2 と Table 3 から作図（横軸は 0.75 から）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['意図の強さ', '正規分布で表す'], ['別カテゴリの表示（TIR 1）', '41.09% → 46.81%']],
      venue: 'CIKM 2024', title: ['Modeling User Intent Beyond Trigger:', 'Incorporating Uncertainty for', 'Trigger-Induced Recommendation'], tsize: 28,
      sub: '直前のクリックに続く推薦に、意図の不確実性を取り入れる',
      authors: ['Jianxing Ma, Zhibo Xiao, Luwei Yang, Hansheng Xue,', 'Xuanzhou Liu, Wen Jiang, Wei Ning, Guannan Zhang'], url: 'doi.org/10.1145/3627673.3680065'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.a1.setAttribute('opacity', seg(t, 1.2, 1.8));
    S.s1.forEach(function (q, i) { q.setAttribute('opacity', seg(t, 1.8 + i * 0.3, 2.3 + i * 0.3)); });
    S.p1.setAttribute('opacity', seg(t, 3.8, 4.6));
    S.b2.forEach(function (o, i) {
      var a = 9.2 + i * 0.9;
      o.b.setAttribute('width', o.w * seg(t, a, a + 0.8)); o.n.setAttribute('opacity', seg(t, a + 0.6, a + 0.9));
    });
    S.p2.setAttribute('opacity', seg(t, 12.2, 13));
    // scene 3: the curve widens from a spike, then z moves inside it
    var s = 0.025 + (SD - 0.025) * seg(t, 17, 18.8), d = 'M' + X0 + ' ' + BASE;
    for (var i = 0; i <= 120; i++) d += 'L' + zx(i / 120).toFixed(1) + ' ' + (BASE - 170 * dens(i / 120, s)).toFixed(1);
    S.c3.setAttribute('d', d + 'L' + (X0 + XW) + ' ' + BASE + 'Z');
    var z = MU + 0.2 * Math.sin((t - 19) * 1.5) * seg(t, 19, 19.8);
    S.z3.setAttribute('x1', zx(z)); S.z3.setAttribute('x2', zx(z)); S.d3.setAttribute('cx', zx(z));
    [z, 1 - z].forEach(function (v, k) { S.w3[k].b.setAttribute('width', 460 * v); S.w3[k].n.textContent = v.toFixed(2); });
    S.p3.setAttribute('opacity', seg(t, 17.4, 18.2));
    S.r4.forEach(function (q, i) { q.setAttribute('opacity', seg(t, 25 + i * 0.8, 25.6 + i * 0.8)); });
    S.p4.setAttribute('opacity', seg(t, 27.8, 28.6));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
