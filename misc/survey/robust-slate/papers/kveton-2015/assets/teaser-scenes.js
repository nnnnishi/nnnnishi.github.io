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
// teaser-scenes.js — Kveton, Szepesvari, Wen & Ashkan, Cascading Bandits (ICML 2015).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図). Scene 4 plots Table 1 (L = 16, gap 0.15).
// Colours: orange = ranked bandits, one learner per position; blue = cascading bandits (CascadeKL-UCB).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'カスケードモデルの利用者はリストを上から順に見て、最初に魅力を感じた1件をクリックする。', en: '' },
    { ja: '従来の ranked bandits は<span class="A">位置ごとに別々に学ぶ</span>。得られるのは (1 − 1/e) 近似の解である。', en: '' },
    { ja: '論文の方法は<span class="B">信頼上限の大きい K 件</span>を選び、見られたアイテムの推定値だけを更新する。', en: '' },
    { ja: '薦める件数 K が多いほどリグレットは小さく、<span class="B">CascadeKL-UCB</span> は CascadeUCB1 より小さかった。', en: '' },
    { ja: '魅力度を知らなくても、最適な K 件と比べたリグレットは対数の速さでしか増えない。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  // scene 3 toy numbers (chosen by the explainer): [estimate, half width before, estimate after, half width after]
  var ITEMS = [[0.34, 0.12, 0.40, 0.10], [0.12, 0.10, 0.12, 0.10], [0.26, 0.26, 0.17, 0.19], [0.20, 0.08, 0.20, 0.08], [0.22, 0.20, 0.22, 0.20], [0.10, 0.17, 0.10, 0.17]];
  var RANK = { 2: 1, 0: 2, 4: 3 };        // recommended order by upper bound; the click is at position 2
  // scene 4: Table 1, L = 16, gap = 0.15
  var KS = [2, 4, 8], U1 = [1290.1, 986.8, 574.8], KL = [357.9, 275.1, 149.1];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 130, 56, '薦めたリスト', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.s1 = [0, 1, 2, 3, 4].map(function (i) {
      var y = 76 + i * 82, hit = i === 2, un = i > 2;
      T(g1, 108, y + 41, String(i + 1), { 'font-size': 18, fill: C.muted, 'text-anchor': 'end' });
      el('rect', { x: 130, y: y, width: 270, height: 66, rx: 10, fill: '#fff', stroke: C.gray, 'stroke-width': 1.8, 'stroke-dasharray': un ? '6 5' : 'none' }, g1);
      var g = el('g', {}, g1);
      if (!un) el('rect', { x: 130, y: y, width: 270, height: 66, rx: 10, fill: hit ? C.bsoft : C.panel, stroke: hit ? C.b : C.muted, 'stroke-width': 1.8 }, g);
      T(g, 265, y + 40, hit ? 'クリック' : un ? '見ていない' : '魅力を感じない', { 'font-size': 18, 'font-weight': hit ? 650 : 400, fill: hit ? C.b : un ? C.muted : C.ink, 'text-anchor': 'middle' });
      T(g, 425, y + 40, hit ? 'w = 1' : un ? 'わからない' : 'w = 0', { 'font-size': 18, 'font-weight': hit ? 650 : 400, fill: hit ? C.b : un ? C.muted : C.ink });
      return g;
    });
    S.p1 = TZ.panel(g1, PX, 170, 'クリックからわかること', C.b, [['3番目より上は', 17], ['見られたが魅力がない', 17], null, ['3番目より下は', 17, C.muted], ['何もわからない', 17, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 70, 56, '位置ごとに別々のバンディットを置く', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.s2 = [0, 1, 2].map(function (i) {
      var y = 84 + i * 132, g = el('g', {}, g2);
      el('rect', { x: 70, y: y, width: 150, height: 104, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, g);
      T(g, 145, y + 46, (i + 1) + '番目の位置', { 'font-size': 17, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
      T(g, 145, y + 74, 'バンディット', { 'font-size': 15, fill: C.a, 'text-anchor': 'middle' });
      var bars = [0.5, 0.8, 0.35, 0.6, 0.25, 0.45].map(function (h, k) {
        var x = 262 + k * 62, hh = 20 + 56 * ((h * (k + 2 + i * 2.3)) % 1);
        T(g, x + 20, y + 104, 'abcdef'[k], { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
        return { r: el('rect', { x: x, y: y + 86, width: 40, height: 0, rx: 4, fill: C.a, opacity: 0.75 }, g), h: hh, y0: y + 86 };
      });
      return { g: g, bars: bars };
    });
    S.p2 = TZ.panel(g2, PX, 160, '従来の ranked bandits', C.a, [['a〜f の推定値を', 16], ['位置ごとに持つ', 16], null, ['リグレットは Ω(K)', 17, C.ink, 600], ['件数 K が多いほど', 16], ['下界が大きくなる', 16]]);
    TZ.note(g2, '模式図（棒は推定値の例）');

    // ===== scene 3 =====
    var g3 = S.g[2];
    var X = function (v) { return 130 + v * 750; };
    T(g3, 70, 56, 'アイテムごとの推定値（点）と信頼区間（線）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    el('line', { x1: X(0), x2: X(0), y1: 78, y2: 470, stroke: C.gray, 'stroke-width': 1.5 }, g3);
    S.s3 = ITEMS.map(function (it, i) {
      var y = 106 + i * 66, sel = RANK[i];
      var g = el('g', {}, g3);
      var hi = el('rect', { x: 70, y: y - 27, width: 590, height: 54, rx: 10, fill: C.bsoft, opacity: 0 }, g);
      T(g, 96, y + 6, 'abcdef'[i], { 'font-size': 18, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      var ln = el('line', { y1: y, y2: y, stroke: sel ? C.b : C.gray, 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
      var dot = el('circle', { cy: y, r: 7, fill: sel ? C.b : C.muted }, g);
      var lab = sel ? T(g, 648, y + 6, sel === 1 ? '1番目' : sel === 2 ? '2番目' : '3番目', { 'font-size': 16, 'font-weight': 600, fill: C.b, 'text-anchor': 'end' }) : null;
      return { hi: hi, ln: ln, dot: dot, lab: lab, it: it };
    });
    S.p3a = TZ.panel(g3, PX, 130, '選ぶ', C.b, [['信頼上限（線の右端）が', 16], ['大きい3件を薦める', 16]]);
    S.p3b = TZ.panel(g3, PX, 260, '更新する', C.b, [['2番目がクリックされた', 16], ['ら、見られた c と a だけ', 16], ['推定値を更新する', 16], null, ['e は見られていない', 16, C.muted], ['ので変わらない', 16, C.muted]]);
    TZ.note(g3, '模式図（値は解説者が置いた例）');

    // ===== scene 4 =====
    var g4 = S.g[3], Y0 = 440, HH = 330 / 1400;
    T(g4, 70, 56, '10 万回後のリグレット（候補 16 件、Δ = 0.15）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    [0, 500, 1000].forEach(function (v) {
      el('line', { x1: 120, x2: 640, y1: Y0 - v * HH, y2: Y0 - v * HH, stroke: v ? C.hair : C.ink, 'stroke-width': v ? 1 : 1.5 }, g4);
      T(g4, 108, Y0 - v * HH + 5, v.toLocaleString('en-US'), { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    });
    S.s4 = KS.map(function (k, i) {
      var x = 150 + i * 168, r = {};
      T(g4, x + 66, Y0 + 28, 'K = ' + k, { 'font-size': 17, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      [['u', U1[i], C.gray, C.ink, 0], ['k', KL[i], C.b, C.b, 68]].forEach(function (b) {
        r[b[0]] = { r: el('rect', { x: x + b[4], y: Y0, width: 62, height: 0, fill: b[2] }, g4), h: b[1] * HH,
          n: T(g4, x + b[4] + 31, Y0 - b[1] * HH - 10, b[1].toFixed(1), { 'font-size': 16, 'font-weight': 600, fill: b[3], 'text-anchor': 'middle' }) };
      });
      return r;
    });
    S.p4 = TZ.panel(g4, PX + 10, 170, '', C.b, [['■ CascadeUCB1', 16, C.muted, 600], ['■ CascadeKL-UCB', 16, C.b, 600], null, ['信頼上限の大きい順に', 16], ['並べたときの', 16], ['20 回の実行の平均', 16]]);
    TZ.note(g4, '論文の Table 1 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['リグレットの上界', 'log n の速さで増える'], ['ranked bandits のリグレット', '約 3 倍（DBN の実験）']],
      venue: 'ICML 2015', title: ['Cascading Bandits:', 'Learning to Rank in the Cascade Model'], tsize: 32,
      sub: 'カスケードモデルでのランキング学習', authors: ['Branislav Kveton, Csaba Szepesvári,', 'Zheng Wen, Azin Ashkan'], url: 'proceedings.mlr.press/v37/kveton15.html'
    });
    S.X = X; S.Y0 = Y0;
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1.forEach(function (g, i) { g.setAttribute('opacity', i < 3 ? seg(t, 0.9 + i * 1.1, 1.5 + i * 1.1) : seg(t, 4.2, 4.9)); });
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));
    S.s2.forEach(function (r, i) {
      r.g.setAttribute('opacity', seg(t, 8.6 + i * 0.8, 9.2 + i * 0.8));
      r.bars.forEach(function (b, k) {
        var h = b.h * seg(t, 9.0 + i * 0.8 + k * 0.08, 9.9 + i * 0.8 + k * 0.08);
        b.r.setAttribute('height', h); b.r.setAttribute('y', b.y0 - h);
      });
    });
    S.p2.setAttribute('opacity', seg(t, 9.6, 10.4));
    // scene 3: intervals -> selection -> update
    var kIn = seg(t, 16.3, 17.1), kSel = seg(t, 17.8, 18.5), kUp = seg(t, 20.2, 21.4);
    S.s3.forEach(function (r) {
      var c = r.it[0] + (r.it[2] - r.it[0]) * kUp, h = (r.it[1] + (r.it[3] - r.it[1]) * kUp) * kIn;
      r.ln.setAttribute('x1', S.X(Math.max(0, c - h))); r.ln.setAttribute('x2', S.X(c + h));
      r.dot.setAttribute('cx', S.X(c));
      if (r.lab) { r.lab.setAttribute('opacity', kSel); r.hi.setAttribute('opacity', kSel); }
    });
    S.p3a.setAttribute('opacity', seg(t, 17.6, 18.3));
    S.p3b.setAttribute('opacity', seg(t, 19.6, 20.4));
    S.s4.forEach(function (r, i) {
      ['u', 'k'].forEach(function (key, j) {
        var k = seg(t, 24.8 + i * 1.0 + j * 0.4, 25.7 + i * 1.0 + j * 0.4), b = r[key];
        b.r.setAttribute('height', b.h * k); b.r.setAttribute('y', S.Y0 - b.h * k); b.n.setAttribute('opacity', k);
      });
    });
    S.p4.setAttribute('opacity', seg(t, 25.0, 25.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
