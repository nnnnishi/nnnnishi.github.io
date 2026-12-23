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
// teaser-scenes.js — Radlinski, Kleinberg & Joachims, Learning Diverse Rankings with Multi-Armed Bandits (ICML 2008).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図) with ten users chosen by the explainer.
// Scene 4 plots 1-(1-1/k)^i for k = 5, the bound used in the proof of Theorem 1 (Equation 5, regret left out).
// The paper gives its simulation results only as figures, so no performance number is shown.
// Colours: orange = ranking by popularity / abandonment; blue = learning per rank from clicks.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">人気の高い順に並べる</span>と、同じ好みに合う文書が続き、残りの利用者が離脱しうる。', en: '' },
    { ja: '分かるのは、<span class="B">どの文書がクリックされたか</span>、または1件もされなかったことだけである。', en: '' },
    { ja: '<span class="B">位置ごとのバンディット</span>は上の文書で満たされない利用者に合う文書を学ぶ。', en: '' },
    { ja: '学習の損失を除けば、位置を1つ増やすごとに、最良の固定リストとの差の上限が 1 − 1/k 倍に縮む。', en: '' },
    { ja: '意図の分布も反応確率も知らずに、クリックから多様な順位を直接学べる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  // toy population: ten users; documents and who they satisfy
  var DOCS = ['車 A', '車 B', '動物', 'OS'];
  var VAL = [[0.5, 0.4, 0.3, 0.2], [0, 0, 0.3, 0.2], [0, 0, 0, 0.2]], PICK = [0, 2, 3];
  var K = 5, BND = [1, 2, 3, 4, 5].map(function (i) { return 1 - Math.pow(1 - 1 / K, i); });

  function user(g, x, y, col) {
    var u = el('g', {}, g);
    var a = el('circle', { cx: x, cy: y, r: 13, fill: col }, u);
    var b = el('path', { d: 'M' + (x - 22) + ' ' + (y + 44) + ' q0 -26 22 -26 q22 0 22 26 z', fill: col }, u);
    return { a: a, b: b };
  }
  function row(g, x, y, w, n, name, col, soft) {
    el('rect', { x: x, y: y, width: w, height: 62, rx: 10, fill: soft, stroke: col, 'stroke-width': 1.8 }, g);
    T(g, x + 18, y + 38, n + ' 位', { 'font-size': 15, fill: C.muted });
    T(g, x + 74, y + 39, name, { 'font-size': 20, 'font-weight': 650, fill: col });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 64, '人気の高い順', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.s1 = ['車 A', '車 B'].map(function (n, i) { var g = el('g', {}, g1); row(g, 70, 84 + i * 76, 270, i + 1, n, C.a, '#FCEBDF'); return g; });
    T(g1, 70, 286, '10 人の利用者', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.u1 = [];
    for (var i = 0; i < 10; i++) S.u1.push(user(g1, 96 + i * 56, 326, C.gray));
    S.l1 = el('g', {}, g1);
    el('path', { d: 'M74 388 v10 h268 v-10', fill: 'none', stroke: C.b, 'stroke-width': 2 }, S.l1);
    el('path', { d: 'M354 388 v10 h268 v-10', fill: 'none', stroke: C.a, 'stroke-width': 2 }, S.l1);
    T(S.l1, 208, 424, '車を探す5人はクリック', { 'font-size': 16, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    T(S.l1, 488, 424, '残りの5人は離脱', { 'font-size': 16, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 160, '「jaguar」の検索', C.a, [['車の文書が1つ', 16], ['合わなければ、', 16], ['ほかの車の文書も', 16], ['合いにくい', 16], null, ['文書の関連は', 16], ['独立ではない', 16, C.ink, 600]]);
    TZ.note(g1, '模式図（人数は解説者が置いた例）');

    // ===== scene 2 =====
    var g2 = S.g[1];
    S.s2 = [['利用者 1', ['車 A', '動物', 'OS'], 1, '2位をクリック → 利得 1'], ['利用者 2', ['車 A', '車 B', '動物'], -1, 'クリックなし → 利得 0']].map(function (r, j) {
      var g = el('g', {}, g2), x = 70 + j * 300;
      T(g, x, 70, r[0], { 'font-size': 17, 'font-weight': 650, fill: C.ink });
      r[1].forEach(function (n, i) { row(g, x, 90 + i * 80, 260, i + 1, n, C.muted, C.panel); });
      var k = el('g', {}, g);
      if (r[2] >= 0) {
        var y = 90 + r[2] * 80;
        el('rect', { x: x, y: y, width: 260, height: 62, rx: 10, fill: 'none', stroke: C.b, 'stroke-width': 4 }, k);
        T(k, x + 242, y + 39, 'クリック', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'end' });
      }
      T(k, x, 372, r[3], { 'font-size': 18, 'font-weight': 650, fill: r[2] >= 0 ? C.b : C.a });
      return { g: g, k: k };
    });
    S.p2 = TZ.panel(g2, PX, 150, '使う情報', C.b, [['人手の関連判定も', 16], ['文書の類似度も', 16], ['使わない', 16], null, ['目的は、利得の合計を', 16], ['増やすこと', 16], null, ['学習中の表示も', 16], ['合計に入る', 16]]);
    TZ.note(g2, '模式図');

    // ===== scene 3 =====
    var g3 = S.g[2];
    S.s3 = [0, 1, 2].map(function (r) {
      var g = el('g', {}, g3), y = 48 + r * 152, o = { g: g, b: [] };
      T(g, 70, y + 56, '位置 ' + (r + 1), { 'font-size': 18, 'font-weight': 650, fill: C.ink });
      T(g, 70, y + 82, 'MAB' + '₁₂₃'[r], { 'font-size': 15, fill: C.muted });
      DOCS.forEach(function (d, i) {
        var yy = y + i * 32, sel = PICK[r] === i, shown = PICK.indexOf(i) >= 0 && PICK.indexOf(i) < r;
        T(g, 214, yy + 18, d, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
        el('rect', { x: 226, y: yy, width: 340, height: 24, rx: 4, fill: C.panel }, g);
        if (shown) T(g, 238, yy + 17, '上に表示', { 'font-size': 14, fill: C.muted });
        else {
          var b = el('rect', { x: 226, y: yy, width: 0, height: 24, rx: 4, fill: C.gray }, g);
          var n = el('text', { x: 580, y: yy + 18, 'font-size': 15, 'font-weight': 600, fill: sel ? C.b : (VAL[r][i] ? C.muted : C.a) }, g);
          n.textContent = VAL[r][i] ? VAL[r][i].toFixed(1) : '0';
          o.b.push({ b: b, n: n, w: VAL[r][i] / 0.5 * 340, sel: sel });
        }
      });
      return o;
    });
    S.p3 = TZ.panel(g3, PX, 130, '追加の価値', C.b, [['利用者全体のうち、', 16], ['上の文書をクリック', 16], ['せずにこの文書を', 16], ['クリックする割合', 16]]);
    TZ.note(g3, '模式図（上の位置が決まったあとの値）');

    // ===== scene 4 =====
    var g4 = S.g[3], Y0 = 430, HH = 340;
    T(g4, 70, 56, '最良の固定リストに対する割合の下限（k = 5）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    [0, 0.5, 1].forEach(function (v) {
      el('line', { x1: 120, x2: 640, y1: Y0 - v * HH, y2: Y0 - v * HH, stroke: v ? C.hair : C.ink, 'stroke-width': v ? 1 : 1.5 }, g4);
      T(g4, 108, Y0 - v * HH + 5, v.toFixed(1), { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    });
    S.s4 = BND.map(function (v, i) {
      var x = 142 + i * 98, g = el('g', {}, g4), p = i ? BND[i - 1] : 0;
      if (i) el('rect', { x: x, y: Y0 - p * HH, width: 66, height: p * HH, fill: '#9DB5F2' }, g);
      el('rect', { x: x, y: Y0 - v * HH, width: 66, height: (v - p) * HH, fill: C.b }, g);
      T(g, x + 33, Y0 - 14, v.toFixed(2), { 'font-size': 17, 'font-weight': 650, fill: i ? C.ink : '#fff', 'text-anchor': 'middle' });
      T(g, x + 33, Y0 + 26, (i + 1) + ' 位まで', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
      return g;
    });
    S.l4 = el('g', {}, g4);
    var ye = Y0 - (1 - Math.exp(-1)) * HH;
    el('line', { x1: 120, x2: 640, y1: ye, y2: ye, stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '7 5' }, S.l4);
    T(S.l4, 128, ye - 10, '1 − 1/e ≈ 0.63', { 'font-size': 15, 'font-weight': 600, fill: C.a });
    S.p4 = TZ.panel(g4, PX, 140, '定理 1 の保証', C.b, [['表示 T 回の合計の', 16], ['期待値について', 16], null, ['ここから、学習の損失', 16], ['k R(T) を引く', 16], null, ['1回ごとの順位の', 16], ['良さは保証しない', 16]]);
    TZ.note(g4, '証明の式から計算（損失の項は省いた）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['Ranked Bandits の下限', '(1 − 1/e) OPT − k R(T)'], ['使うデータ', 'クリックだけ']],
      venue: 'ICML 2008', title: ['Learning Diverse Rankings', 'with Multi-Armed Bandits'], tsize: 34,
      sub: '多腕バンディットによる多様な順位の学習', authors: ['Filip Radlinski, Robert Kleinberg, Thorsten Joachims'], url: 'doi.org/10.1145/1390156.1390255'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.9 + i * 0.6, 1.4 + i * 0.6)); });
    S.u1.forEach(function (u, i) {
      var c = H.mix(C.gray, i < 5 ? C.b : C.a, seg(t, 2.4 + i * 0.15, 2.8 + i * 0.15));
      u.a.setAttribute('fill', c); u.b.setAttribute('fill', c);
    });
    S.l1.setAttribute('opacity', seg(t, 4.0, 4.6));
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.1));
    S.s2.forEach(function (o, i) { o.g.setAttribute('opacity', seg(t, 8.7 + i * 1.8, 9.3 + i * 1.8)); o.k.setAttribute('opacity', seg(t, 9.8 + i * 1.8, 10.3 + i * 1.8)); });
    S.p2.setAttribute('opacity', seg(t, 12.2, 12.9));
    S.s3.forEach(function (o, r) {
      var a = 16.6 + r * 1.6;
      o.g.setAttribute('opacity', 0.25 + 0.75 * seg(t, a, a + 0.4));
      o.b.forEach(function (d) {
        d.b.setAttribute('width', d.w * seg(t, a + 0.2, a + 1.1));
        d.b.setAttribute('fill', H.mix(C.gray, C.b, d.sel ? seg(t, a + 1.1, a + 1.5) : 0));
        d.n.setAttribute('opacity', seg(t, a + 0.9, a + 1.2));
      });
    });
    S.p3.setAttribute('opacity', seg(t, 17.2, 18.0));
    S.s4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.8 + i * 0.6, 25.3 + i * 0.6)); });
    S.l4.setAttribute('opacity', seg(t, 28.0, 28.6));
    S.p4.setAttribute('opacity', seg(t, 25.4, 26.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
