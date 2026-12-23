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
// teaser-scenes.js — Lin et al., TDRO (AAAI 2024).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図); scene 3 computes (1-lambda)*loss + lambda*trend
// for toy values. Scene 4 plots cold-item Recall@20 from Table 1 (CLCRec backbone).
// Colours: orange = training that only looks at current items (ERM / Group-DRO); blue = TDRO.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '新しいアイテムには反応の記録がないので、画像などの<span class="A">特徴だけを手がかりに</span>推薦する。', en: '' },
    { ja: '<span class="A">いま最も成績の悪い群</span>がこれから増える群とは限らない。', en: '' },
    { ja: '<span class="B">TDRO</span> は損失の大きさに、特徴が動く向きを加えて重く見る群を決める。', en: '' },
    { ja: '3つのデータすべてで、新しいアイテムの推薦は <span class="B">TDRO</span> を加えると良くなった。', en: '' },
    { ja: '最悪の群への備えに、分布が動く向きの見込みを加える。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;
  var SH = [[0.62, 0.30, 0.08], [0.48, 0.43, 0.09], [0.33, 0.57, 0.10]];   // toy share of 3 groups in 3 periods
  var LS = [0.3, 0.5, 0.9], TR = [0.4, 1.0, 0.1];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 175, 60, '既存のアイテム', { 'font-size': 17, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g1, 505, 60, '新しいアイテム', { 'font-size': 17, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    function card(g, x, y, l, on) {
      el('rect', { x: x, y: y, width: 230, height: 78, rx: 10, fill: on ? '#FCEBDF' : '#fff', stroke: on ? C.a : C.gray, 'stroke-width': 2, 'stroke-dasharray': on ? '' : '7 6' }, g);
      T(g, x + 115, y + 46, l, { 'font-size': 17, 'font-weight': 600, fill: on ? C.a : C.muted, 'text-anchor': 'middle' });
    }
    S.a1 = [0, 1].map(function (i) { var g = el('g', {}, g1); card(g, 60 + i * 330, 100, i ? '反応の記録がない' : '反応の記録', !i); return g; });
    S.b1 = [0, 1].map(function (i) { var g = el('g', {}, g1); card(g, 60 + i * 330, 210, '特徴（画像、文章）', true); return g; });
    S.c1 = el('g', {}, g1);
    el('rect', { x: 60, y: 350, width: 560, height: 78, rx: 10, fill: C.ink }, S.c1);
    T(S.c1, 340, 397, '特徴から埋め込みを作るモデル', { 'font-size': 18, 'font-weight': 600, fill: '#fff', 'text-anchor': 'middle' });
    el('path', { d: 'M175 290 V336 M505 290 V336', stroke: C.ink, 'stroke-width': 2.5, fill: 'none' }, S.c1);
    [175, 505].forEach(function (x) { el('path', { d: 'M' + x + ' 348 l-7 -13 h14 z', fill: C.ink }, S.c1); });
    S.p1 = TZ.panel(g1, PX, 130, '学習できるのは', C.a, [['記録のある既存の', 16], ['アイテムだけ', 16], null, ['新しいアイテムの', 16], ['特徴がずれていると、', 16], ['うまく推薦できない', 16]]);
    TZ.note(g1, '模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 70, 60, 'アイテムの群の割合', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    el('line', { x1: 70, x2: 640, y1: 440, y2: 440, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    S.s2 = ['時期 1', '時期 2', '新しいアイテム'].map(function (n, e) {
      var x = 90 + e * 190, g = el('g', {}, g2);
      T(g, x + 75, 470, n, { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      SH[e].forEach(function (v, i) {
        el('rect', { x: x + i * 52, y: 440 - v * 540, width: 46, height: v * 540, fill: [C.gray, C.b, C.a][i] }, g);
        T(g, x + i * 52 + 23, 440 - v * 540 - 9, '群' + (i + 1), { 'font-size': 14, fill: [C.muted, C.b, C.a][i], 'text-anchor': 'middle' });
      });
      return g;
    });
    S.p2 = [
      TZ.panel(g2, PX, 150, '群3：少数派', C.a, [['成績が悪いので、群ごとの', 16], ['最悪に備える方法は', 16], ['ここを重く見る', 16]]),
      TZ.panel(g2, PX, 320, '群2：増えている', C.b, [['新しいアイテムでは', 16], ['ここが中心になる', 16]])
    ];
    TZ.note(g2, '模式図（割合は解説者が置いた）');

    // ===== scene 3 =====
    var g3 = S.g[2];
    T(g3, 70, 60, '群の値 = (1 − λ) × 損失 + λ × 向きの近さ', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    el('line', { x1: 70, x2: 640, y1: 410, y2: 410, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    S.b3 = LS.map(function (l, i) {
      var x = 110 + i * 180, lo = el('rect', { x: x, width: 120, fill: C.a, 'fill-opacity': 0.8 }, g3), hi = el('rect', { x: x, width: 120, fill: C.b }, g3);
      var n = el('text', { x: x + 60, 'font-size': 18, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g3);
      T(g3, x + 60, 438, '群' + (i + 1) + ['（減っている）', '（増えている）', '（少数派）'][i], { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      T(g3, x + 60, 464, '損失 ' + LS[i].toFixed(1) + '、近さ ' + TR[i].toFixed(1), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      return { lo: lo, hi: hi, n: n };
    });
    S.v3 = el('text', { x: PX, y: 150, 'font-size': 30, 'font-weight': 650, fill: C.b }, g3);
    S.p3 = TZ.panel(g3, PX, 200, '', C.b, [['■ 損失の大きさ', 16, C.a, 600], ['■ 動く向きへの近さ', 16, C.b, 600], null]);
    S.q3 = el('text', { x: PX, y: 300, 'font-size': 18, 'font-weight': 650, fill: C.ink }, g3);
    S.r3 = TZ.panel(g3, PX, 350, '', C.b, [['λ が大きすぎると、', 15, C.muted], ['最悪の群への備えが', 15, C.muted], ['弱くなる', 15, C.muted]]);
    TZ.note(g3, '模式図（値は解説者が置いた）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 56, '新しいアイテムだけの Recall@20（モデルは CLCRec）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var Y0 = 430, K = 4400;
    [0, 0.02, 0.04, 0.06, 0.08].forEach(function (v) {
      el('line', { x1: 125, x2: 660, y1: Y0 - v * K, y2: Y0 - v * K, stroke: v ? C.hair : C.ink, 'stroke-width': v ? 1 : 1.5 }, g4);
      T(g4, 113, Y0 - v * K + 5, v.toFixed(2), { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    });
    S.s4 = [['Amazon', 0.0135, 0.0144, 0.0166], ['Micro-video', 0.0623, 0.0719, 0.0761], ['Kwai', 0.0160, 0.0172, 0.0186]].map(function (r, i) {
      var x = 134 + i * 176, col = [C.a, C.gray, C.b], tc = [C.a, C.muted, C.b];
      T(g4, x + 82, Y0 + 30, r[0], { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      return r.slice(1).map(function (v, j) {
        var b = el('rect', { x: x + j * 56, y: Y0, width: 52, height: 0, fill: col[j] }, g4), l = el('g', {}, g4);
        T(l, x + j * 56 + 26, Y0 - v * K - 10, v.toFixed(4), { 'font-size': 14, 'font-weight': 650, fill: tc[j], 'text-anchor': 'middle' });
        return { b: b, l: l, h: v * K };
      });
    });
    S.p4 = TZ.panel(g4, PX + 10, 150, '', C.b, [['■ もとの学習', 16, C.a, 600], ['■ S-DRO を加える', 16, C.muted, 600], ['■ TDRO を加える', 16, C.b, 600], null, ['Kwai は無作為に分けた', 15, C.muted], ['データで、時間の変化は', 15, C.muted], ['目立たない可能性がある', 15, C.muted]]);
    TZ.note(g4, '論文の Table 1 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['最悪の場合の項', '損失の大きい群'], ['変化の項', '増えそうな群']],
      venue: 'AAAI 2024', title: ['Temporally and Distributionally Robust', 'Optimization for Cold-Start', 'Recommendation'], tsize: 28,
      sub: '新しいアイテムの推薦のための、時間の変化を考えた分布ロバスト最適化', authors: ['Xinyu Lin, Wenjie Wang, Jujia Zhao, Yongqi Li,', 'Fuli Feng, Tat-Seng Chua'], url: 'doi.org/10.1609/aaai.v38i8.28721'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.a1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.8 + i * 0.8, 1.4 + i * 0.8)); });
    S.b1.forEach(function (g) { g.setAttribute('opacity', seg(t, 2.6, 3.2)); });
    S.c1.setAttribute('opacity', seg(t, 3.6, 4.2));
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.8));
    S.s2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.6 + i * 0.9, 9.3 + i * 0.9)); });
    S.p2[0].setAttribute('opacity', seg(t, 11.0, 11.6));
    S.p2[1].setAttribute('opacity', seg(t, 12.2, 12.8));
    var lam = 0.5 * seg(t, 18.0, 21.0), best = 0, bv = -1;
    S.b3.forEach(function (r, i) {
      var a = (1 - lam) * LS[i], b = lam * TR[i], s = 360, v = a + b;
      r.lo.setAttribute('height', a * s); r.lo.setAttribute('y', 410 - a * s);
      r.hi.setAttribute('height', b * s); r.hi.setAttribute('y', 410 - v * s);
      r.n.setAttribute('y', 410 - v * s - 12); r.n.textContent = v.toFixed(2);
      if (v > bv) { bv = v; best = i; }
    });
    S.v3.textContent = 'λ = ' + lam.toFixed(2);
    S.q3.textContent = '最も重く見る群：群' + (best + 1);
    S.r3.setAttribute('opacity', seg(t, 21.0, 21.7));
    S.s4.forEach(function (g, i) {
      g.forEach(function (r, j) {
        var b = 24.6 + i * 1.2 + j * 0.35, k = seg(t, b, b + 0.8);
        r.b.setAttribute('height', r.h * k); r.b.setAttribute('y', 430 - r.h * k);
        r.l.setAttribute('opacity', seg(t, b + 0.6, b + 1.0));
      });
    });
    S.p4.setAttribute('opacity', seg(t, 25.0, 25.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
