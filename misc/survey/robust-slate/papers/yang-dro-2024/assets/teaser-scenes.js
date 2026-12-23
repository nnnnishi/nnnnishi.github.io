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
// teaser-scenes.js — Yang et al., DRO over system exposure (WSDM 2024).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図); scene 3 computes q0 * exp(loss) for toy values.
// Scene 4 plots Recall@20 of SASRec from Table 1.
// Colours: orange = learning from biased interactions only; blue = DRO centred on the exposure distribution.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '利用者は、推薦システムが<span class="A">見せたアイテム</span>にしか反応できない。', en: '' },
    { ja: '<span class="A">反応の記録だけで学んだ好み</span>は、本当の好みとずれる。', en: '' },
    { ja: '<span class="B">よく見せるのに反応のないアイテム</span>ほど重く見て、点数を下げる。', en: '' },
    { ja: 'SASRec では、2つのデータの両方で<span class="B">この方法</span>の Recall@20 が最も高かった。', en: '' },
    { ja: '何を見せたかの記録を、最悪の場合に備える範囲の中心に使う。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;
  var EXPO = { 1: 1, 2: 1, 6: 1, 8: 1, 9: 1, 14: 1, 15: 1 }, CLICK = { 2: 1, 8: 1, 15: 1 }, LIKE = { 2: 1, 4: 1, 8: 1, 11: 1, 15: 1, 17: 1 };
  // scene 2: toy preference
  var PT = [0.30, 0.14, 0.10, 0.24, 0.08, 0.14], PB = [0.40, 0.24, 0.16, 0.02, 0.14, 0.04], EX = [1, 1, 1, 0, 1, 0];
  // scene 3: toy exposure probability, score, reaction
  var Q0 = [0.4, 0.3, 0.2, 0.1], LS = [0.3, 0.8, 0.3, 0.8], RE = ['反応あり', '反応なし', '反応なし', '反応なし'], YS = [0.7, 0.8, 0.3, 0.8];
  var W = Q0.map(function (q, i) { return q * Math.exp(LS[i]); }), WS = W.reduce(function (a, v) { return a + v; }, 0);
  W = W.map(function (v) { return v / WS; });

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 60, 'アイテムの一覧（ある利用者にとって）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.i1 = [];
    for (var i = 0; i < 18; i++) {
      var x = 70 + (i % 6) * 96, y = 90 + Math.floor(i / 6) * 118;
      var o = { i: i };
      el('rect', { x: x, y: y, width: 80, height: 96, rx: 10, fill: C.panel }, g1);
      o.e = el('rect', { x: x, y: y, width: 80, height: 96, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2.5 }, g1);
      o.l = T(g1, x + 40, y + 42, '♥', { 'font-size': 24, fill: C.b, 'text-anchor': 'middle' });
      o.c = T(g1, x + 40, y + 80, '反応', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
      S.i1.push(o);
    }
    S.k1 = [
      TZ.panel(g1, PX, 140, '', C.a, [['□ 見せたアイテム', 17, C.a, 600]]),
      TZ.panel(g1, PX, 190, '', C.a, [['「反応」：記録に残る', 17, C.a, 600]]),
      TZ.panel(g1, PX, 250, '', C.b, [['♥ 本当に好きなアイテム', 17, C.b, 600], null, ['見せていない ♥ は', 16], ['記録には表れない', 16]])
    ];
    TZ.note(g1, '模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 70, 60, '好みの分布', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    el('line', { x1: 70, x2: 640, y1: 420, y2: 420, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    S.b2 = PT.map(function (p, i) {
      var x = 85 + i * 93;
      T(g2, x + 36, 446, 'ABCDEF'[i], { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
      T(g2, x + 36, 472, EX[i] ? '見せた' : '見せず', { 'font-size': 14, fill: EX[i] ? C.a : C.muted, 'text-anchor': 'middle' });
      return [el('rect', { x: x, width: 34, fill: C.b, 'fill-opacity': 0.35 }, g2), el('rect', { x: x + 38, width: 34, fill: C.a }, g2)];
    });
    S.p2 = TZ.panel(g2, PX, 150, '', C.b, [['■ 本当の好み', 17, '#7F9BE6', 600], ['■ 記録から学んだ好み', 17, C.a, 600], null, ['見せていない D と F の', 16], ['好みは低く見積もられ、', 16], ['見せたアイテムの好みは', 16], ['高く見積もられる', 16]]);
    TZ.note(g2, '模式図（値は解説者が置いた）');

    // ===== scene 3 =====
    var g3 = S.g[2];
    T(g3, 70, 60, '露出の分布 q₀（点線）と最悪の分布の重み（青）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    el('line', { x1: 70, x2: 640, y1: 400, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    S.b3 = Q0.map(function (q, i) {
      var x = 95 + i * 138, b = el('rect', { x: x, width: 96, fill: i === 1 ? C.b : '#8FA9EE' }, g3);
      el('rect', { x: x, y: 400 - q * 720, width: 96, height: q * 720, fill: 'none', stroke: C.muted, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, g3);
      var n = el('text', { x: x + 48, 'font-size': 17, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' }, g3);
      T(g3, x + 48, 428, 'ABCD'[i] + '（' + RE[i] + '）', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      T(g3, x + 48, 452, '予測の点数 ' + YS[i].toFixed(1), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      T(g3, x + 48, 474, '損失 ' + LS[i].toFixed(1), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      return { b: b, n: n, q: q };
    });
    S.p3 = TZ.panel(g3, PX, 140, '重み ∝ q₀ × exp(損失)', C.b, [['反応なしの損失は', 16], ['予測の点数そのもの', 16], null, ['B はよく見せるのに', 16, C.b, 600], ['反応がなく、点数が高い', 16, C.b, 600], ['→ 最も強く点数を下げる', 16, C.b, 600]]);
    TZ.note(g3, '模式図（値は解説者が置き、重みは計算した）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 56, 'Recall@20（SASRec）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var Y0 = 430, K = 2200;
    [0, 0.05, 0.1, 0.15].forEach(function (v) {
      el('line', { x1: 125, x2: 655, y1: Y0 - v * K, y2: Y0 - v * K, stroke: v ? C.hair : C.ink, 'stroke-width': v ? 1 : 1.5 }, g4);
      T(g4, 113, Y0 - v * K + 5, v.toFixed(2), { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    });
    S.s4 = [['ZhihuRec', 0.0241, 0.0450, 0.0498], ['Tenrec', 0.1044, 0.1041, 0.1439]].map(function (r, i) {
      var x = 148 + i * 260, col = [C.a, C.gray, C.b], tc = [C.a, C.muted, C.b];
      T(g4, x + 114, Y0 + 30, r[0], { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      return r.slice(1).map(function (v, j) {
        var b = el('rect', { x: x + j * 78, y: Y0, width: 70, height: 0, fill: col[j] }, g4), l = el('g', {}, g4);
        T(l, x + j * 78 + 35, Y0 - v * K - 10, v.toFixed(4), { 'font-size': 16, 'font-weight': 650, fill: tc[j], 'text-anchor': 'middle' });
        return { b: b, l: l, h: v * K };
      });
    });
    S.p4 = TZ.panel(g4, PX + 10, 150, '', C.b, [['■ ふつうの学習', 16, C.a, 600], ['■ IPS（既存の補正）', 16, C.muted, 600], ['■ DRO（論文）', 16, C.b, 600], null, ['GRU4Rec では、既存の', 15, C.muted], ['補正法が勝つ指標もある', 15, C.muted]]);
    TZ.note(g4, '論文の Table 1 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['範囲の中心', '露出の分布'], ['距離', 'KL ダイバージェンス']],
      venue: 'WSDM 2024', title: ['Debiasing Sequential Recommenders through', 'Distributionally Robust Optimization', 'over System Exposure'], tsize: 28,
      sub: '露出にもとづく分布ロバスト最適化による、系列推薦の偏りの補正', authors: ['Jiyuan Yang, Yue Ding, Yidan Wang, Pengjie Ren, Zhumin Chen,', 'Fei Cai, Jun Ma, Rui Zhang, Zhaochun Ren, Xin Xin'], url: 'doi.org/10.1145/3616855.3635848'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.i1.forEach(function (o) {
      o.e.setAttribute('opacity', EXPO[o.i] ? seg(t, 1.0, 1.8) : 0);
      o.c.setAttribute('opacity', CLICK[o.i] ? seg(t, 2.4, 3.0) : 0);
      o.l.setAttribute('opacity', LIKE[o.i] ? seg(t, 3.8, 4.6) : 0);
    });
    S.k1[0].setAttribute('opacity', seg(t, 1.2, 1.8));
    S.k1[1].setAttribute('opacity', seg(t, 2.6, 3.2));
    S.k1[2].setAttribute('opacity', seg(t, 4.0, 4.8));
    S.b2.forEach(function (r, i) {
      var h = PT[i] * 800 * seg(t, 8.8, 9.8), k = PB[i] * 800 * seg(t, 10.6, 11.8);
      r[0].setAttribute('height', h); r[0].setAttribute('y', 420 - h);
      r[1].setAttribute('height', k); r[1].setAttribute('y', 420 - k);
    });
    S.p2.setAttribute('opacity', seg(t, 10.8, 11.8));
    var e = seg(t, 18.0, 20.6);
    S.b3.forEach(function (r, i) {
      var v = Q0[i] + (W[i] - Q0[i]) * e, h = v * 720;
      r.b.setAttribute('height', h); r.b.setAttribute('y', 400 - h);
      r.n.setAttribute('y', 400 - Math.max(h, r.q * 720) - 12);
      r.n.textContent = v.toFixed(2);
    });
    S.p3.setAttribute('opacity', seg(t, 17.6, 18.6));
    S.s4.forEach(function (g, i) {
      g.forEach(function (r, j) {
        var a = 24.8 + i * 1.6 + j * 0.45, k = seg(t, a, a + 0.9);
        r.b.setAttribute('height', r.h * k); r.b.setAttribute('y', 430 - r.h * k);
        r.l.setAttribute('opacity', seg(t, a + 0.7, a + 1.1));
      });
    });
    S.p4.setAttribute('opacity', seg(t, 25.0, 25.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
