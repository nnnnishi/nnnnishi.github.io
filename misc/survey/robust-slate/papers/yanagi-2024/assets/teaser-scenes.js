// ---- shared helpers for the robust-slate explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Yanagi, Ikeda & Takano, Robust Portfolio Optimization for Recommender Systems (PRICAI 2024).
// Unofficial explainer. Scenes 1-3 are schematics with made-up numbers (labelled 模式図).
// Scene 4 shows only the directions of change stated in the text; no values are read off the plots.
// Colours: orange = estimates used as they are; blue = robust choice.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '評価値の<span class="A">期待値と共分散の推定値</span>を使い、平均と分散を両立させる推薦リストを選ぶ。', en: '' },
    { ja: '推定値には誤差があるので、そのまま信じると良くないリストを選ぶことがある。', en: '' },
    { ja: '<span class="B">決めた個数 Γ までが悪い方へずれる</span>と想定し、最悪の場合に最も良いリストを選ぶ。', en: '' },
    { ja: '2つのデータで、期待値の誤差を考えると精度が、共分散の誤差を考えると多様性が良くなった。', en: '' },
    { ja: '推定誤差に備える推薦リストの選択を、混合整数線形計画として解けるようにした。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];

  var MU = [4.8, 4.5, 4.3, 4.4, 4.2, 4.1];
  var DE = [0.2, 1.0, 0.9, 0.2, 0.3, 0.1];
  var PX = 690;

  function build(svg) {
    var S = { g: [] };
    for (var i = 0; i < 5; i++) S.g.push(el('g', { opacity: 0 }, svg));

    // expected-rating bars (left) and covariance matrix (right), used in scenes 1 and 2
    function stats(g) {
      var o = { bars: [], whisk: [], cells: [] };
      T(g, 70, 90, '期待値の推定値', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      MU.forEach(function (m, i) {
        var y = 115 + i * 52, w = m * 40;
        o.bars.push(el('rect', { x: 70, y: y, width: w, height: 30, rx: 3, fill: C.gray }, g));
        var wg = el('g', { opacity: 0 }, g), d = DE[i] * 40;
        el('line', { x1: 70 + w - d, x2: 70 + w + d, y1: y + 15, y2: y + 15, stroke: C.a, 'stroke-width': 3 }, wg);
        [-1, 1].forEach(function (k) { el('line', { x1: 70 + w + k * d, x2: 70 + w + k * d, y1: y + 7, y2: y + 23, stroke: C.a, 'stroke-width': 3 }, wg); });
        o.whisk.push(wg);
      });
      T(g, 370, 90, '共分散の推定値', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      var r = H.rng(7), v = [];
      for (var a = 0; a < 6; a++) { v.push([]); for (var b = 0; b < 6; b++) v[a].push(a === b ? 1 : a > b ? v[b][a] : 0.1 + 0.6 * r()); }
      for (a = 0; a < 6; a++) for (b = 0; b < 6; b++)
        o.cells.push({ v: v[a][b], a: Math.min(a, b), b: Math.max(a, b), e: el('rect', { x: 370 + b * 48, y: 115 + a * 48, width: 44, height: 44, rx: 5, fill: H.mix('#FFFFFF', '#8A97A8', v[a][b]), stroke: C.hair }, g) });
      return o;
    }

    // ===== scene 1 =====
    var g1 = S.g[0];
    S.s1 = stats(g1);
    S.p1 = TZ.panel(g1, PX, 130, '平均・分散モデル', C.a, [['N 件を選び、', 15], ['α ×（分散）', 15], ['−（1 − α）×（期待値）', 15], ['を最小にする', 15], null, ['橙：推定値を使って', 15, C.muted], ['選んだアイテム', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    S.s2 = stats(g2);
    S.p2 = TZ.panel(g2, PX, 130, '推定誤差', C.a, [['評価した人が少ない', 15], ['アイテムほど、', 15], ['推定値の誤差は', 15], ['大きくなりやすい', 15], null, ['共分散も同じで、', 15, C.muted], ['値は揺れうる', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3 =====
    var g3 = S.g[2];
    S.l3 = [0, 1].map(function (k) {
      var x = 70 + k * 300, sc = 50, o = { cut: [] };
      T(g3, x, 90, k ? 'リスト B' : 'リスト A', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
      [0, 1, 2].forEach(function (i) {
        var j = k * 3 + i, y = 115 + i * 60, w = MU[j] * sc;
        el('rect', { x: x, y: y, width: w, height: 38, rx: 3, fill: C.gray }, g3);
        o.cut.push(el('rect', { x: x + w - DE[j] * sc, y: y, width: DE[j] * sc, height: 38, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '5 4', opacity: 0 }, g3));
        T(g3, x + 12, y + 25, MU[j].toFixed(1) + ' ± ' + DE[j].toFixed(1), { 'font-size': 16, fill: C.ink });
      });
      o.box = el('rect', { x: x, y: 330, width: 240, height: 90, rx: 12, fill: C.panel }, g3);
      T(g3, x + 120, 358, '合計（最悪の場合）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
      o.sum = el('text', { x: x + 120, y: 402, 'font-size': 32, 'font-weight': 650, 'text-anchor': 'middle', fill: C.ink }, g3);
      return o;
    });
    S.gam = el('text', { x: PX, y: 130, 'font-size': 30, 'font-weight': 650, fill: C.b }, g3);
    S.p3 = TZ.panel(g3, PX, 175, '', C.b, [['ずれる個数の上限', 15, C.muted], null, ['点線：最悪の場合に', 15], ['失われる評価値', 15], null, ['合計が大きい方の', 15], ['リストを選ぶ', 15], null, ['（分散の項は省いた）', 14, C.muted]]);
    TZ.note(g3, '模式図（数値は例）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 70, '不確実性を考える個数を増やしたときの変化（論文の本文の記述）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    T(g4, 460, 125, '精度（F1）', { 'font-size': 17, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    T(g4, 740, 125, '多様性（ジニ係数から）', { 'font-size': 17, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    var rows = [
      ['期待値', 'MovieLens', '向上', C.b, '低下', C.a],
      ['期待値', 'Yahoo! R3', '向上', C.b, '向上', C.b],
      ['共分散', 'MovieLens', '影響は比較的小さい', C.muted, '向上', C.b],
      ['共分散', 'Yahoo! R3', '影響は比較的小さい', C.muted, '向上', C.b]
    ];
    S.r4 = rows.map(function (r, i) {
      var g = el('g', {}, g4), y = 145 + i * 76 + (i > 1 ? 16 : 0);
      if (i % 2 === 0) T(g, 70, y + 74, r[0], { 'font-size': 18, 'font-weight': 650, fill: C.ink });
      T(g, 170, y + 39, r[1], { 'font-size': 16, fill: C.ink });
      [[460, r[2], r[3]], [740, r[4], r[5]]].forEach(function (c) {
        el('rect', { x: c[0] - 120, y: y, width: 240, height: 62, rx: 10, fill: c[2] === C.b ? C.bsoft : c[2] === C.a ? '#FCEBDF' : C.panel }, g);
        T(g, c[0], y + 39, c[1], { 'font-size': 20, 'font-weight': 650, fill: c[2], 'text-anchor': 'middle' });
      });
      return g;
    });
    TZ.note(g4, '論文の本文の記述から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['ずれる成分の数', 'Γ 個まで'], ['解き方', '混合整数線形計画']],
      venue: 'PRICAI 2024', title: ['Robust Portfolio Optimization', 'for Recommender Systems Considering', 'Uncertainty of Estimated Statistics'], tsize: 30,
      sub: '推定した統計量の不確実性を考慮したロバストポートフォリオ最適化', authors: ['Tomoya Yanagi, Shunnosuke Ikeda, Yuichi Takano'], url: 'arxiv.org/abs/2406.10250'
    });
    return S;
  }

  function worst(k, gam) {   // sum of ratings of list k after the gam largest deviations are taken away (gam may be fractional)
    var d = DE.slice(k * 3, k * 3 + 3).sort(function (a, b) { return b - a; }), s = 0;
    for (var i = 0; i < 3; i++) s += MU[k * 3 + i] - d[i] * H.clamp(gam - i);
    return s;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1: the nominal choice lights up
    var on = seg(t, 3.0, 4.0);
    S.s1.bars.forEach(function (b, i) { b.setAttribute('fill', i < 3 ? H.mix('#CBD2DC', '#C2410C', on * 0.75) : '#CBD2DC'); });
    S.s1.cells.forEach(function (c) { c.e.setAttribute('stroke', c.b < 3 ? H.mix('#D9DEE6', '#C2410C', on) : '#D9DEE6'); c.e.setAttribute('stroke-width', c.b < 3 ? 1 + 1.5 * on : 1); });
    S.p1.setAttribute('opacity', seg(t, 1.6, 2.4));
    // scene 2: error bars appear, covariances wobble
    S.s2.whisk.forEach(function (w, i) { w.setAttribute('opacity', seg(t, 9.2 + i * 0.25, 9.8 + i * 0.25)); });
    var wob = seg(t, 10.8, 11.6);
    S.s2.cells.forEach(function (c) {
      var d = 0.28 * wob * Math.sin((t - 10.8) * 2.4 + c.a * 1.9 + c.b * 3.1);
      c.e.setAttribute('fill', H.mix('#FFFFFF', '#8A97A8', H.clamp(c.v + d)));
      c.e.setAttribute('stroke', H.mix('#D9DEE6', '#C2410C', wob * 0.7));
    });
    S.p2.setAttribute('opacity', seg(t, 9.6, 10.4));
    // scene 3: Γ steps 0 -> 1 -> 2
    var gam = seg(t, 18.4, 19.0) + seg(t, 20.2, 20.8);
    S.gam.textContent = 'Γ = ' + (gam < 0.5 ? 0 : gam < 1.5 ? 1 : 2);
    var w = [worst(0, gam), worst(1, gam)], best = w[0] >= w[1] ? 0 : 1;
    S.l3.forEach(function (o, k) {
      var ord = [0, 1, 2].sort(function (a, b) { return DE[k * 3 + b] - DE[k * 3 + a]; });
      ord.forEach(function (i, r) { o.cut[i].setAttribute('opacity', H.clamp(gam - r)); });
      o.sum.textContent = w[k].toFixed(1);
      var col = k === best ? (gam < 0.5 ? C.a : C.b) : C.muted;
      o.sum.setAttribute('fill', col);
      o.box.setAttribute('stroke', k === best ? col : 'none'); o.box.setAttribute('stroke-width', 3);
    });
    S.p3.setAttribute('opacity', seg(t, 16.6, 17.4));
    // scene 4
    S.r4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.8 + i * 1.1, 25.5 + i * 1.1)); });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
